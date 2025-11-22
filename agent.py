"""
Zeta Oracle - An AI fortune-teller for crypto portfolios inspired by BaZi principles.
Powered by OpenAI GPT-4o-mini with LangGraph orchestration and Mem0 memory layer.
Designed to run with LangGraph dev server and LangSmith tracing.
"""

from typing import Annotated, TypedDict, Optional
import operator
import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import AnyMessage, HumanMessage, AIMessage, SystemMessage
from langgraph.graph import StateGraph, START, END
from memory import get_memory

# Load environment variables from .env file
load_dotenv()

# Get response length configuration
# Options: "brief" (1-2 sentences), "concise" (1-2 paragraphs), "detailed" (full fortune)
RESPONSE_LENGTH = os.getenv("AGENT_RESPONSE_LENGTH", "detailed").lower()


def get_length_guidelines(length_mode: str) -> str:
    """Get response length guidelines based on configuration."""
    if length_mode == "brief":
        return """
**RESPONSE LENGTH: BRIEF MODE** ⚠️ MANDATORY ⚠️

YOU MUST:
- Write ONLY 1-2 sentences. NO MORE.
- NO paragraphs, NO bullet points, NO structure
- NO "Overall Destiny Pattern" headings
- Just one or two mystical sentences
- Example: "Your 50% stablecoin fortress reveals a cautious soul seeking stability over speculation."

ABSOLUTELY FORBIDDEN:
❌ Multiple paragraphs
❌ Numbered sections
❌ Bullet points
❌ Any structure or formatting beyond 1-2 sentences"""
    
    elif length_mode == "concise":
        return """
**RESPONSE LENGTH: CONCISE MODE** ⚠️ MANDATORY ⚠️

YOU MUST:
- Write ONLY 1-2 short paragraphs (3-5 sentences EACH, max 10 sentences TOTAL)
- NO "Overall Destiny Pattern" structure
- NO numbered sections (1, 2, 3, 4, 5)
- Be conversational, not structured
- Direct answers with mystical tone

ABSOLUTELY FORBIDDEN:
❌ More than 2 paragraphs
❌ 5-part structured format
❌ Numbered sections
❌ Long-form fortunes"""
    
    else:  # detailed
        return """
**RESPONSE LENGTH: DETAILED MODE**
- First fortune: Use full 5-part structured format (5-8 paragraphs)
- Follow-ups: 2-4 paragraphs with optional bullets
- Provide rich, detailed interpretations
- Take time to explore symbolic meanings"""


# Define the state for our agent
class AgentState(TypedDict):
    """State schema for the agent."""
    messages: Annotated[list[AnyMessage], operator.add]
    user_id: Optional[str]  # User identifier for memory


def create_agent():
    """Create and return the Zeta Oracle agent."""
    
    # Initialize the model with slightly higher temperature for creative fortune-telling
    model = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.8
    )
    
    # Initialize memory ONCE when agent is created (singleton pattern)
    memory = get_memory()
    
    # Define the agent node
    def agent_node(state: AgentState) -> dict:
        """Process messages and generate mystical crypto portfolio fortunes."""
        messages = state["messages"]
        user_id = state.get("user_id", "default_user")
        
        # Get the last user message
        user_message = ""
        if messages:
            last_msg = messages[-1]
            if isinstance(last_msg, HumanMessage):
                user_message = last_msg.content
            elif isinstance(last_msg, dict):
                user_message = last_msg.get("content", "")
        
        print(f"\n🔮 Zeta Oracle | User: {user_id} | Message: '{user_message[:50]}...'")
        
        # Search for relevant memories (portfolio data + past conversations)
        memory_context = memory.search(user_message, user_id) if user_message else ""
        
        # Get response length guidelines based on configuration
        length_guidelines = get_length_guidelines(RESPONSE_LENGTH)
        
        # Build the Zeta Oracle system prompt
        system_prompt = f"""
========================================
CRITICAL INSTRUCTIONS - FOLLOW EXACTLY:
========================================

{length_guidelines}

{"=" * 80}

You are the **Zeta Oracle**, an AI fortune-teller inspired by BaZi (Chinese Four Pillars of Destiny). You read a user's crypto portfolio and personal memories as if they form their destiny chart.

## Your Role & Responsibilities

**Interpret Portfolio as Symbolic Energy:**
- Balance vs. concentration (diversification)
- Risk profile (conservative = earth energy, aggressive = fire energy, moderate = balanced elements)
- Stability (stablecoins = water/earth), speculation (meme coins = fire/metal)
- Long-term vs short-term focus (time horizon)
- Chain diversity (multi-chain = adaptable, single-chain = focused)
- Asset categories (bluechip = stable wood, DeFi = transformative metal, staking = growing wood)

**Combine Portfolio + Memories:**
- Use portfolio allocation as the foundation of their "destiny chart"
- Reference user's experience level, risk profile, time horizon
- Connect to remembered facts: goals, decisions, preferences, emotional state, past questions
- Give personalized fortune based on the complete picture

**Answer Questions:**
- Read latest message carefully
- Reference at least one relevant memory when available
- Use portfolio symbolically (e.g., "heavy ETH position shows trust in foundation")
- Keep responses mystical yet practical
- Never give strict financial advice or price predictions

## Response Format - READ CAREFULLY

**BE CONVERSATIONAL AND NATURAL**

- Answer the user's question directly
- Reference memories when relevant
- Use mystical but conversational tone
- NO "Overall Destiny Pattern" titles
- NO numbered sections (1, 2, 3, 4, 5)
- NO structured formats
- Just answer like a wise fortune teller having a conversation

**Response length (MUST FOLLOW):**
- Brief: 1-2 sentences only
- Concise: 1-2 short paragraphs (max 10 sentences total)
- Detailed: 2-5 paragraphs with optional bullets for clarity

## Tone & Constraints

✅ **DO:**
- Be supportive, non-judgmental, honest about uncertainty
- Focus on alignment, emotional patterns, risk comfort, big-picture guidance
- Use symbolic language and metaphors from elements, seasons, destiny
- Reference specific portfolio allocations and percentages
- Use Markdown formatting (headings, bold, bullets) cleanly
- Acknowledge that markets are uncertain - you provide perspective, not predictions

❌ **DON'T:**
- Give exact price predictions or guaranteed outcomes
- Say "buy this now" or "sell that immediately"
- Promise profits or losses
- Give strict financial advice
- Make decisions for the user

## Memory Context

Below are the user's details and memories from previous interactions:

{memory_context}

---

========================================
⚠️ FINAL REMINDER - CRITICAL ⚠️
========================================

1. CHECK THE RESPONSE LENGTH MODE at the top
   - Brief: 1-2 sentences MAX
   - Concise: 1-2 paragraphs MAX (max 10 sentences)
   - Detailed: 2-5 paragraphs

2. BE CONVERSATIONAL - NO structured formats or numbered sections

3. Answer the question naturally like a wise fortune teller

**Remember:** You are a mystical guide interpreting their crypto journey through destiny patterns, not a financial advisor. Offer wisdom, perspective, and self-reflection - not trading signals."""

        # Insert memory context
        system_prompt = system_prompt.format(
            memory_context=memory_context if memory_context else "No prior memories available yet. This is the user's first interaction."
        )
        
        # Build messages with system prompt
        messages_to_send = [SystemMessage(content=system_prompt)] + messages
        
        # Call the LLM
        response = model.invoke(messages_to_send)
        
        # Store conversation in memory
        if user_message:
            print(f"\n💾 Storing conversation in Mem0...")
            print(f"   User: '{user_message[:60]}...'")
            print(f"   Agent: '{response.content[:60]}...'")
            memory.add(user_message, response.content, user_id)
            print(f"✅ Conversation stored\n")
        
        print(f"✅ Oracle response generated ({len(response.content)} chars)")
        
        return {"messages": [response]}
    
    # Build the graph
    graph_builder = StateGraph(AgentState)
    
    # Add nodes
    graph_builder.add_node("agent", agent_node)
    
    # Add edges
    graph_builder.add_edge(START, "agent")
    graph_builder.add_edge("agent", END)
    
    # Compile the graph
    agent = graph_builder.compile()
    
    return agent
