# Memory Integration Guide - Mem0

SamosaBot now includes **long-term memory** powered by Mem0, allowing it to remember customer preferences, past orders, and delivery information across multiple conversations.

## 🧠 Memory Architecture

### Two Types of Memory

1. **Short-term Memory** (Already Working)
   - Handled by LangGraph's `AgentState`
   - Stores conversation history within a single session
   - Automatically maintained by LangGraph
   - Resets when conversation ends

2. **Long-term Memory** (New - Mem0)
   - Handled by Mem0 memory layer
   - Stores persistent facts across sessions
   - Remembers customer preferences, dietary restrictions, addresses
   - Persists between different phone calls/conversations

## 🏗️ How It Works

```
Voice Call → VAPI → LangGraph Server → Agent Node
                                           ↓
                                    Retrieve Memories (Mem0)
                                           ↓
                                    Generate Response (GPT-4o-mini)
                                           ↓
                                    Extract & Store Facts (Mem0)
                                           ↓
                                    Return to VAPI
```

### Memory Flow

1. **Before Response**: Agent retrieves relevant memories for the current user
2. **Context Enhancement**: Memories are added to the system prompt
3. **Response Generation**: GPT-4o-mini generates a response with memory context
4. **After Response**: New facts are extracted and stored for future use

## ⚙️ Configuration

### Option 1: Local In-Memory Storage (Default)

No configuration needed! Works out of the box with in-memory storage.

**Pros:**
- ✅ No setup required
- ✅ No external dependencies
- ✅ Perfect for development and testing

**Cons:**
- ❌ Memory resets when server restarts
- ❌ Not suitable for production

### Option 2: Mem0 Cloud (Recommended for Production)

Sign up at https://mem0.ai and get your API key.

Add to `.env`:
```bash
MEM0_API_KEY=your_mem0_api_key_here
```

**Pros:**
- ✅ Persistent memory (survives restarts)
- ✅ Managed service (no infrastructure)
- ✅ Scalable

**Cons:**
- Requires API key
- May have usage limits/costs

### Option 3: Self-Hosted Qdrant

For full control, run your own Qdrant vector database.

1. Install Qdrant:
```bash
docker run -p 6333:6333 qdrant/qdrant
```

2. Update `memory.py` configuration:
```python
config = {
    "vector_store": {
        "provider": "qdrant",
        "config": {
            "collection_name": "samosabot_memory",
            "embedding_model_dims": 1536,
            "host": "localhost",
            "port": 6333,
        }
    },
}
```

## 🎯 What Gets Remembered

The agent automatically extracts and stores:

### 1. **Customer Preferences**
- Favorite samosa types
- Preferred sizes (regular, party pack, catering)
- Order frequency patterns

Example:
```
User: "I love the paneer samosas!"
Stored: "User mentioned: I love the paneer samosas!"
```

### 2. **Dietary Restrictions**
- Vegetarian/Vegan preferences
- Allergies
- Halal requirements

Example:
```
User: "I'm vegetarian"
Stored: "Dietary info: I'm vegetarian"
```

### 3. **Delivery Information**
- Addresses
- Delivery preferences
- Contact information

Example:
```
User: "Deliver to 123 Main Street"
Stored: "Delivery info: Deliver to 123 Main Street"
```

## 🧪 Testing Memory

### Test 1: Basic Memory Storage

**First Call:**
```
You: "Hi, I'm vegetarian"
Bot: "Great! I'll remember that. Let me show you our vegetarian options..."
```

**Second Call (Same User):**
```
You: "I'd like to order"
Bot: "Welcome back! Since you're vegetarian, would you like to try our Classic Potato or Paneer samosas?"
```

### Test 2: Preference Learning

**First Call:**
```
You: "I love paneer samosas!"
Bot: "Excellent choice! Paneer samosas are $3.50 each..."
```

**Second Call:**
```
You: "What do you recommend?"
Bot: "Based on what I remember, you love paneer samosas! Would you like to order those again?"
```

### Test 3: Delivery Address Memory

**First Call:**
```
You: "Deliver to 123 Main St"
Bot: "Got it! Delivering to 123 Main St..."
```

**Second Call:**
```
You: "I'd like delivery"
Bot: "Should I deliver to your usual address at 123 Main St?"
```

## 📊 Memory Status Check

### Check if Memory is Working

Look for this in your server logs when starting:
```
✅ Mem0 initialized with local in-memory storage
```

OR (if using cloud):
```
✅ Mem0 initialized with cloud API
```

### Memory Disabled (Fallback Mode)

If you see:
```
⚠️  Warning: Could not initialize Mem0: [error]
   Memory features will be disabled. Agent will still work.
```

The agent will continue to work but won't remember anything between conversations.

## 🔍 Debugging Memory

### View Stored Memories

You can query memories programmatically:

```python
from memory import get_memory

memory = get_memory()
user_memories = memory.get_all_memories(user_id="test_user")
print(user_memories)
```

### LangSmith Traces

All memory operations are traced in LangSmith:
1. Go to https://smith.langchain.com
2. Find your conversation trace
3. Look for memory retrieval in the agent node execution

You'll see:
- Which memories were retrieved
- How they influenced the response
- What new facts were stored

## 🎨 Customizing Memory

### Add Custom Fact Extraction

Edit `memory.py` → `extract_and_store_facts()`:

```python
# Detect order quantities
if any(word in conversation.lower() for word in ["dozen", "12", "party"]):
    facts_to_store.append(f"Order preference: {conversation}")

# Detect special occasions
if "birthday" in conversation.lower() or "party" in conversation.lower():
    facts_to_store.append(f"Special occasion: {conversation}")
```

### Adjust Memory Retrieval

Change how many memories are retrieved:

```python
# In memory.py → get_relevant_context()
memories = self.search_memories(current_message, user_id, limit=5)  # Change limit
```

## 📈 Production Considerations

### 1. User Identification

Currently using VAPI call ID. For better tracking:

```python
# In webapp.py
user_id = request.headers.get("X-Customer-Phone") or x_vapi_call_id
```

### 2. Memory Privacy

Add memory deletion:

```python
def delete_user_memories(user_id: str):
    """Delete all memories for a user (GDPR compliance)."""
    if self.memory:
        self.memory.delete_all(user_id=user_id)
```

### 3. Memory Management

Implement memory cleanup for old/irrelevant memories:

```python
# Remove memories older than 90 days
# Remove low-relevance memories
# Archive completed orders
```

## 🚨 Troubleshooting

### Issue: Memory not persisting

**Solution:**
- Check if using in-memory mode (resets on restart)
- Upgrade to Mem0 cloud or self-hosted Qdrant

### Issue: Protobuf warnings

**This is normal!** There's a dependency conflict between mem0ai and langgraph-api regarding protobuf versions. The functionality works fine despite the warning.

### Issue: Memory retrieval slow

**Solutions:**
- Reduce `limit` in memory search
- Use Mem0 cloud for faster queries
- Optimize memory search queries

### Issue: Wrong memories retrieved

**Solutions:**
- Improve fact extraction patterns
- Add metadata for better filtering
- Use more specific user IDs

## 📚 Learn More

- **Mem0 Documentation**: https://docs.mem0.ai/
- **Qdrant Documentation**: https://qdrant.tech/documentation/
- **LangGraph Memory**: https://docs.langchain.com/oss/python/langgraph/checkpointing

## ✨ Next Steps

With memory integrated, you can now:

1. **Add Tools**: Create functions for order placement, payment processing
2. **Enhance Extraction**: Improve fact extraction patterns
3. **Add Analytics**: Track most ordered items, customer preferences
4. **Implement CRM**: Build customer profiles from memories
5. **Multi-Language**: Store language preferences

---

**Memory Status**: ✅ Integrated and Ready!  
**Last Updated**: November 21, 2025

