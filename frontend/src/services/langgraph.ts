import { Client } from "@langchain/langgraph-sdk";
import type { Thread } from "../types";

class LangGraphService {
  private client: Client;
  private assistantId = "agent";

  constructor() {
    // Connect to local LangGraph server
    this.client = new Client({
      apiUrl: "http://localhost:2024",
    });
    console.log("✅ LangGraph client initialized");
  }

  /**
   * Create a new thread/conversation for a specific user
   */
  async createThread(userId: string): Promise<string> {
    try {
      const thread = await this.client.threads.create({
        metadata: {
          user_id: userId,
          created_at: new Date().toISOString(),
        },
      });
      console.log("✅ Thread created for user:", userId, "->", thread.thread_id);
      return thread.thread_id;
    } catch (error) {
      console.error("❌ Failed to create thread:", error);
      throw error;
    }
  }

  /**
   * Get all threads for a specific user
   */
  async getThreads(userId: string): Promise<Thread[]> {
    try {
      const allThreads = await this.client.threads.search({
        limit: 100,
      });
      
      // Filter threads by user_id in metadata
      const userThreads = allThreads.filter(
        (thread: any) => thread.metadata?.user_id === userId
      );
      
      console.log(`✅ Found ${userThreads.length} threads for user ${userId} (out of ${allThreads.length} total)`);
      return userThreads as Thread[];
    } catch (error) {
      console.error("❌ Failed to get threads:", error);
      // Return empty array if no threads exist yet
      return [];
    }
  }

  /**
   * Get messages from a specific thread
   * Reference: https://docs.langchain.com/langsmith/rollback-concurrent
   */
  async getMessages(threadId: string) {
    try {
      console.log("📥 Fetching messages for thread:", threadId);
      
      // Use getState() with only threadId (no assistantId parameter!)
      const state = await this.client.threads.getState(threadId);
      console.log("📦 Thread state response:", state);
      
      const messages = (state.values as any)?.messages || [];
      console.log(`✅ Got ${messages.length} messages from thread:`, threadId);
      console.log("📨 Messages:", messages);
      
      return messages;
    } catch (error) {
      console.error("❌ Failed to get messages:", error);
      return [];
    }
  }

  /**
   * Delete a thread
   */
  async deleteThread(threadId: string): Promise<void> {
    try {
      await this.client.threads.delete(threadId);
      console.log("✅ Thread deleted:", threadId);
    } catch (error) {
      console.error("❌ Failed to delete thread:", error);
      throw error;
    }
  }

  /**
   * Send a message and get streaming response
   */
  async *sendMessage(
    threadId: string,
    message: string,
    userId: string
  ): AsyncGenerator<string, void, unknown> {
    try {
      const input = {
        messages: [
          {
            role: "user",
            content: message,
          },
        ],
        user_id: userId,
      };

      console.log("📤 Sending message to LangGraph:", message.substring(0, 50) + "...");

      const streamResponse = this.client.runs.stream(
        threadId,
        this.assistantId,
        {
          input,
          streamMode: "messages",
        }
      );

      let fullResponse = "";
      for await (const chunk of streamResponse) {
        // Handle different chunk events
        if (chunk.event === "messages/partial" || chunk.event === "messages/complete") {
          const messages = chunk.data as any[];
          if (messages && messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            // Check if it's an AI message
            if (lastMessage.type === "ai" || (lastMessage as any).role === "assistant") {
              fullResponse = typeof lastMessage.content === "string" 
                ? lastMessage.content 
                : JSON.stringify(lastMessage.content);
              yield fullResponse;
            }
          }
        }
      }
      
      console.log("✅ Message sent successfully");
    } catch (error) {
      console.error("❌ Failed to send message:", error);
      throw error;
    }
  }
}

export const langgraphService = new LangGraphService();

