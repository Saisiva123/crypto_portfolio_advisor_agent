"""
VAPI Integration - Custom Routes for LangGraph
Provides OpenAI-compatible /chat/completions endpoint for VAPI.
"""

from fastapi import FastAPI, HTTPException, Request, Header
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Literal
from dotenv import load_dotenv
import json
import time
import asyncio
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

from agent import create_agent

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(
    title="LangGraph Agent - VAPI Integration",
    description="OpenAI-compatible API for VAPI voice agent integration",
    version="1.0.0"
)

# Initialize the agent
agent = create_agent()


# Request/Response Models (OpenAI-compatible)
class ChatMessage(BaseModel):
    """Chat message in OpenAI format."""
    role: Literal["system", "user", "assistant"]
    content: str


class ChatCompletionRequest(BaseModel):
    """OpenAI chat completion request format."""
    model: Optional[str] = Field(default="gpt-4o-mini", description="Model name")
    messages: List[ChatMessage] = Field(..., description="List of messages")
    temperature: Optional[float] = Field(default=0.7, ge=0, le=2)
    stream: Optional[bool] = Field(default=False, description="Enable streaming")
    max_tokens: Optional[int] = Field(default=None, description="Max tokens to generate")


class ChatCompletionChoice(BaseModel):
    """Choice in chat completion response."""
    index: int
    message: ChatMessage
    finish_reason: str


class ChatCompletionUsage(BaseModel):
    """Token usage information."""
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class ChatCompletionResponse(BaseModel):
    """OpenAI chat completion response format."""
    id: str
    object: str = "chat.completion"
    created: int
    model: str
    choices: List[ChatCompletionChoice]
    usage: ChatCompletionUsage


def convert_to_langgraph_messages(messages: List[ChatMessage]) -> List[Any]:
    """
    Convert OpenAI format messages to LangGraph format.
    
    Note: System messages from VAPI are filtered out because our LangGraph agent
    has its own system prompt (SamosaBot) that it always uses.
    """
    langgraph_messages = []
    for msg in messages:
        if msg.role == "system":
            # Skip system messages from VAPI - our agent defines its own
            continue
        elif msg.role == "user":
            langgraph_messages.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            langgraph_messages.append(AIMessage(content=msg.content))
    return langgraph_messages


def estimate_tokens(text: str) -> int:
    """Rough token estimation (1 token ≈ 4 characters)."""
    return len(text) // 4


async def generate_stream(messages: List[ChatMessage], model: str, user_id: str = "user_1"):
    """Generate streaming response in OpenAI SSE format."""
    try:
        # Convert messages to LangGraph format
        langgraph_messages = convert_to_langgraph_messages(messages)
        
        # Create initial state with user_id for memory
        state = {
            "messages": langgraph_messages,
            "user_id": user_id
        }
        
        # Invoke the agent (run in thread to avoid blocking event loop)
        result = await asyncio.to_thread(agent.invoke, state)
        
        # Extract the response
        response_message = result["messages"][-1]
        response_text = response_message.content
        
        # Generate unique ID for this completion
        completion_id = f"chatcmpl-{int(time.time())}"
        created_time = int(time.time())
        
        # Split response into chunks for streaming effect
        # VAPI expects streaming for real-time voice synthesis
        words = response_text.split()
        
        # Send chunks word by word (or in small groups)
        chunk_size = 3  # Send 3 words at a time
        for i in range(0, len(words), chunk_size):
            chunk_words = words[i:i+chunk_size]
            chunk_text = " " + " ".join(chunk_words) if i > 0 else " ".join(chunk_words)
            
            # Add space after chunk if not the last one
            if i + chunk_size < len(words):
                chunk_text += " "
            
            # Create streaming chunk in OpenAI format
            chunk = {
                "id": completion_id,
                "object": "chat.completion.chunk",
                "created": created_time,
                "model": model,
                "choices": [{
                    "index": 0,
                    "delta": {
                        "content": chunk_text
                    },
                    "finish_reason": None
                }]
            }
            
            # Yield in SSE format
            yield f"data: {json.dumps(chunk)}\n\n"
        
        # Send final chunk with finish_reason
        final_chunk = {
            "id": completion_id,
            "object": "chat.completion.chunk",
            "created": created_time,
            "model": model,
            "choices": [{
                "index": 0,
                "delta": {},
                "finish_reason": "stop"
            }]
        }
        yield f"data: {json.dumps(final_chunk)}\n\n"
        
        # Send [DONE] to signal completion
        yield "data: [DONE]\n\n"
        
    except Exception as e:
        error_chunk = {
            "error": {
                "message": str(e),
                "type": "server_error"
            }
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


@app.post("/chat/completions")
async def chat_completions(
    http_request: Request,
    request: ChatCompletionRequest, 
    x_vapi_call_id: Optional[str] = Header(None, alias="x-vapi-call-id")
):
    """
    OpenAI-compatible chat completions endpoint for VAPI integration with memory.
    
    This endpoint accepts chat messages in OpenAI format and returns
    responses from the LangGraph agent. Supports both streaming and
    non-streaming modes. 
    
    User ID priority:
    1. Query parameter: ?user_id=user_1
    2. VAPI call ID header (X-Vapi-Call-Id)
    3. Fallback: user_1 (Sarah Johnson's portfolio)
    """
    try:
        # Extract user_id with priority: query param > VAPI header > fallback to user_1
        user_id = (
            http_request.query_params.get("user_id") or 
            x_vapi_call_id or 
            "user_1"  # Default to Sarah Johnson's portfolio
        )
        
        print(f"\n{'='*60}")
        print(f"📞 VAPI Request | User ID: {user_id}")
        print(f"   Stream: {request.stream} | Messages: {len(request.messages)}")
        print(f"   Source: {'query_param' if http_request.query_params.get('user_id') else 'vapi_header' if x_vapi_call_id else 'default (user_1)'}")
        print(f"{'='*60}")
        
        # Handle streaming response
        if request.stream:
            return StreamingResponse(
                generate_stream(request.messages, request.model, user_id),
                media_type="text/event-stream",
                headers={
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive",
                    "X-Accel-Buffering": "no"  # Disable buffering for nginx
                }
            )
        
        # Handle non-streaming response
        # Convert messages to LangGraph format
        langgraph_messages = convert_to_langgraph_messages(request.messages)
        
        # Create initial state with user_id for memory
        state = {
            "messages": langgraph_messages,
            "user_id": user_id
        }
        
        # Invoke the agent (run in thread to avoid blocking event loop)
        result = await asyncio.to_thread(agent.invoke, state)
        
        # Extract the response
        response_message = result["messages"][-1]
        
        # Estimate token usage
        prompt_text = " ".join([m.content for m in request.messages])
        completion_text = response_message.content
        prompt_tokens = estimate_tokens(prompt_text)
        completion_tokens = estimate_tokens(completion_text)
        
        # Create OpenAI-compatible response
        response = ChatCompletionResponse(
            id=f"chatcmpl-{int(time.time())}",
            created=int(time.time()),
            model=request.model,
            choices=[
                ChatCompletionChoice(
                    index=0,
                    message=ChatMessage(
                        role="assistant",
                        content=response_message.content
                    ),
                    finish_reason="stop"
                )
            ],
            usage=ChatCompletionUsage(
                prompt_tokens=prompt_tokens,
                completion_tokens=completion_tokens,
                total_tokens=prompt_tokens + completion_tokens
            )
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "langgraph-vapi-integration",
        "agent": "initialized"
    }


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "service": "LangGraph Agent - VAPI Integration",
        "version": "1.0.0",
        "endpoints": {
            "/chat/completions": "OpenAI-compatible chat endpoint (POST)",
            "/health": "Health check (GET)",
            "/docs": "Interactive API documentation (GET)"
        },
        "vapi_integration": "ready"
    }

