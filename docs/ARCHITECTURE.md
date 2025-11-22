# Architecture Documentation

## System Overview

This document explains the architecture of the LangGraph AI Agent powered by OpenAI.

## Step 1: Basic Agent Architecture

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                      User Input                             │
│                   "Hello! Who are you?"                     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   LangGraph StateGraph                       │
│                                                              │
│  ┌────────┐      ┌──────────────┐      ┌────────┐            │
│  │ START  │─────▶│  Agent Node  │─────▶│  END   │            │
│  └────────┘      └──────────────┘      └────────┘            │
│                          │                                   │
│                          ▼                                   │
│                  ┌──────────────┐                           │
│                  │ GPT-4o-mini  │                           │
│                  │   (OpenAI)   │                           │
│                  └──────────────┘                           │
│                          │                                   │
│                          ▼                                   │
│                  ┌──────────────┐                           │
│                  │    State     │                           │
│                  │  (Messages)  │                           │
│                  └──────────────┘                           │
└─────────────────────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                     AI Response                              │
│  "Hello! I'm an AI assistant powered by OpenAI. I'm here    │
│   to help answer questions and have conversations."          │
└─────────────────────────────────────────────────────────────┘
```

### State Schema

The agent uses a simple state structure:

```python
class AgentState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
```

- **messages**: A list of conversation messages (Human and AI)
- **Annotated with operator.add**: New messages are appended to the list

### Flow Diagram

```
1. User enters message
   ↓
2. Message added to state as HumanMessage
   ↓
3. Agent node invoked with current state
   ↓
4. System message added (if first interaction)
   ↓
5. Messages sent to OpenAI GPT-4o-mini model
   ↓
6. Model generates response
   ↓
7. Response added to state as AIMessage
   ↓
8. State returned with updated messages
   ↓
9. AI response displayed to user
   ↓
10. Loop continues for next message
```

### Key Features

1. **Stateful Conversations**: The agent maintains conversation history throughout the session
2. **Simple Linear Flow**: Easy to understand START → agent → END pattern
3. **Modular Design**: Easy to extend with additional nodes and edges
4. **Type Safety**: Uses TypedDict for state management

## VAPI Integration (Voice AI)

### Architecture Overview

The agent exposes OpenAI-compatible endpoints through custom FastAPI routes, enabling VAPI to use it as a custom LLM for voice interactions.

```
┌──────────────────────────────────────────────────────────────────┐
│                        VAPI Platform                              │
│                    (Voice Interface)                              │
└───────────────────────────┬──────────────────────────────────────┘
                            │ POST /chat/completions
                            │ (OpenAI format)
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│              LangGraph Server (port 2024)                         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐          │
│  │            Custom FastAPI Routes                    │          │
│  │          (webapp.py)                                │          │
│  │                                                     │          │
│  │  • /chat/completions (POST)                         │          │
│  │  • /health (GET)                                    │          │
│  │  • / (GET)                                          │          │
│  └──────────────────┬──────────────────────────────────┘          │
│                     │                                             │
│                     ▼                                             │
│  ┌────────────────────────────────────────────────────┐          │
│  │         LangGraph Agent (agent.py)                 │          │
│  │                                                     │          │
│  │  ┌────────┐  ┌──────────┐  ┌────────┐             │          │
│  │  │ START  │─▶│  Agent   │─▶│  END   │             │          │
│  │  └────────┘  │   Node   │  └────────┘             │          │
│  │              └─────┬────┘                          │          │
│  │                    │                               │          │
│  │                    ▼                               │          │
│  │            ┌──────────────┐                        │          │
│  │            │ GPT-4o-mini  │                        │          │
│  │            │   (OpenAI)   │                        │          │
│  │            └──────────────┘                        │          │
│  └────────────────────────────────────────────────────┘          │
│                     │                                             │
│                     ▼                                             │
│  ┌────────────────────────────────────────────────────┐          │
│  │           LangSmith Tracing                         │          │
│  │     (All requests automatically traced)             │          │
│  └────────────────────────────────────────────────────┘          │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
                    OpenAI-compatible
                    JSON Response
                    (Streaming SSE)
```

### Custom Routes Implementation

The `webapp.py` file defines a FastAPI app with custom routes:

```python
# Key components:
1. FastAPI app instance
2. /chat/completions endpoint
3. OpenAI-compatible request/response models
4. Streaming support (SSE format)
5. Agent invocation logic
```

### Request Flow

```
1. VAPI sends voice-to-text as messages
   ↓
2. POST /chat/completions with OpenAI format
   {
     "model": "gpt-4o-mini",
     "messages": [...],
     "stream": true
   }
   ↓
3. webapp.py receives request
   ↓
4. Convert OpenAI messages → LangGraph format
   ↓
5. Invoke agent with state
   ↓
6. Agent processes via LangGraph
   ↓
7. LLM generates response
   ↓
8. Convert response → OpenAI format
   ↓
9. Stream back to VAPI (SSE)
   ↓
10. VAPI converts to speech
```

### Streaming Implementation

For real-time voice synthesis, responses are streamed in SSE format:

```
data: {"id": "chatcmpl-123", "object": "chat.completion.chunk", ...}

data: {"id": "chatcmpl-123", "object": "chat.completion.chunk", ...}

data: [DONE]
```

This allows VAPI to:
- Start text-to-speech as words arrive
- Provide low-latency voice responses
- Handle interruptions gracefully

### LangGraph Custom Routes

Routes are integrated via `langgraph.json`:

```json
{
  "graphs": {
    "agent": "./agent.py:create_agent"
  },
  "app": "./webapp.py:app",
  "env": "./.env"
}
```

The LangGraph server automatically:
- Loads the FastAPI app
- Merges custom routes with system routes
- Maintains all tracing capabilities
- Provides unified API documentation

## Step 2: Future Enhancement - Mem0 Integration

### Planned Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   LangGraph StateGraph                       │
│                                                              │
│  ┌────────┐      ┌──────────────┐      ┌────────┐            │
│  │ START  │─────▶│  Agent Node  │─────▶│  END   │            │
│  └────────┘      └──────────────┘      └────────┘            │
│                          │                                   │
│                          ▼                                   │
│         ┌────────────────┴────────────────┐                  │
│         ▼                                  ▼                 │
│  ┌──────────────┐                 ┌──────────────┐           │
│  │ GPT-4o-mini  │                 │  Mem0 Memory │           │
│  │   (OpenAI)   │◀────────────────│    Layer     │           │
│  └──────────────┘                 └──────────────┘           │
│                                            │                 │
│                                            ▼                 │
│                                    ┌──────────────┐          │
│                                    │  Persistent  │          │
│                                    │   Storage    │          │
│                                    └──────────────┘          │
└─────────────────────────────────────────────────────────────-┘
```

### Mem0 Features to Implement

1. **Short-term Memory**: Store conversation context within a session
2. **Long-term Memory**: Persist user preferences and facts across sessions
3. **Memory Retrieval**: Fetch relevant memories based on current context
4. **Memory Updates**: Update and refine memories based on new information

## Technical Stack

### Current Implementation
- **LangGraph**: Graph-based orchestration framework
- **LangChain**: LLM integration and message handling
- **OpenAI GPT-4o-mini**: Language model for responses
- **LangSmith**: Tracing, monitoring, and debugging platform
- **LangGraph CLI**: Local development server for testing and Studio integration
- **FastAPI**: Web framework for custom routes and VAPI integration
- **Pydantic**: Data validation and OpenAI-compatible models
- **Python-dotenv**: Environment variable management
- **VAPI**: Voice AI platform integration (via custom LLM endpoint)

### Future (Step 2)
- **Mem0**: Memory layer for persistent context
- Additional dependencies as needed

## LangSmith Integration

### Automatic Tracing

All agent interactions are automatically traced to LangSmith when the following environment variables are set:

```bash
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your_api_key
LANGSMITH_PROJECT=your_project_name
```

### What Gets Traced

Every execution captures:
- Input messages and context
- Each node execution in the graph
- LLM calls with prompts and completions
- Timing and latency metrics
- Token usage and costs
- Errors and exceptions

### Local Development Server

The `langgraph.json` configuration file enables:

1. **LangGraph Dev Server**: Run locally with `langgraph dev`
2. **Studio Integration**: Connect visual debugger to `http://localhost:2024`
3. **Hot Reload**: Automatic restart on code changes
4. **API Access**: REST API for programmatic testing

## Design Principles

1. **Modularity**: Each component has a single responsibility
2. **Extensibility**: Easy to add new nodes and capabilities
3. **State Management**: Clear state schema and updates
4. **Type Safety**: Use of type hints and TypedDict
5. **Documentation**: Clear docstrings and comments

## References

- [LangGraph Documentation](https://docs.langchain.com/oss/python/langgraph/overview)
- [LangGraph Quickstart](https://docs.langchain.com/oss/python/langgraph/quickstart)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Mem0 Documentation](https://docs.mem0.ai/)

