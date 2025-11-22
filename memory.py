"""
Memory Layer using Mem0 - SIMPLIFIED
Two methods: add() and search()
"""

from mem0 import MemoryClient
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Global memory instance (singleton)
_memory_instance = None


class Mem0Memory:
    """Simple memory manager with add() and search() methods."""
    
    def __init__(self):
        """Initialize Mem0 Platform client."""
        mem0_api_key = os.getenv("MEM0_API_KEY")
        if not mem0_api_key:
            raise ValueError("MEM0_API_KEY not found in environment")
        
        self.client = MemoryClient(api_key=mem0_api_key)
        print(f"✅ Mem0 connected (API key: ...{mem0_api_key[-8:]})")
    
    def add(self, user_message: str, assistant_message: str, user_id: str):
        """
        Store a conversation turn in memory.
        
        Args:
            user_message: What the user said
            assistant_message: What the assistant responded
            user_id: User identifier (VAPI call ID, session ID, etc.)
        """
        try:
            messages = [
                {"role": "user", "content": user_message},
                {"role": "assistant", "content": assistant_message}
            ]
            result = self.client.add(messages=messages, user_id=user_id)
            print(f"💾 Stored: User: '{user_message[:40]}...' | User ID: {user_id}")
            print(f"📊 Mem0 add() response: {result}")
        except Exception as e:
            print(f"❌ Memory add failed: {e}")
    
    def search(self, query: str, user_id: str, limit: int = 5) -> str:
        """
        Search for relevant memories.
        
        Args:
            query: The current user message
            user_id: User identifier
            limit: Max number of memories to return (default: 5)
            
        Returns:
            Formatted string with relevant memories (empty if none found)
        """
        try:
            print(f"🔍 Searching memories | Query: '{query[:50]}...' | User: {user_id} | Limit: {limit}")
            
            response = self.client.search(
                query=query,
                filters={"user_id": user_id},
                limit=limit
            )
            
            print(f"📦 Raw Mem0 search response: {response}")
            
            # Mem0 Platform returns a dict with 'results' key
            # Format: {"results": [{"memory": "...", ...}, ...]}
            if isinstance(response, dict):
                results = response.get("results", [])
            else:
                results = response
            
            if not results:
                print(f"⚠️  No memories found for user {user_id}")
                return ""
            
            # Format memories
            context = "Based on what I remember:\n"
            for i, item in enumerate(results, 1):
                memory_text = item.get("memory", "") if isinstance(item, dict) else str(item)
                if memory_text:
                    context += f"- {memory_text}\n"
                    print(f"  {i}. {memory_text[:80]}...")
            
            print(f"🔎 Found {len(results)} memories for user {user_id}")
            return context
        
        except Exception as e:
            print(f"❌ Memory search failed: {e}")
            return ""


def get_memory() -> Mem0Memory:
    """Get or create the global memory instance (singleton pattern)."""
    global _memory_instance
    if _memory_instance is None:
        print("🔧 Initializing Mem0 memory (first time only)...")
        _memory_instance = Mem0Memory()
    return _memory_instance
