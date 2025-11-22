import type { UserPortfolio } from "../types";

/**
 * Mem0 Service - Direct API calls to Mem0 Platform
 * Uses fetch with Authorization: Token header as per official docs
 * Reference: https://docs.mem0.ai/api-reference/memory/get-memory
 */
class Mem0Service {
  private apiKey: string;
  private baseUrl = "https://api.mem0.ai/v1";

  constructor() {
    // Get API key from environment
    this.apiKey = import.meta.env.VITE_MEM0_API_KEY || "";
    
    if (!this.apiKey) {
      console.error("❌ VITE_MEM0_API_KEY not found in environment variables!");
      throw new Error("Mem0 API key is required");
    }
    
    console.log("✅ Mem0 Platform initialized with API key:", this.apiKey.substring(0, 10) + "...");
  }

  /**
   * Check if user already has any memories
   */
  async hasAnyMemory(userId: string): Promise<boolean> {
    try {
      console.log(`🔍 Checking memories for user: ${userId}`);
      
      const response = await fetch(`${this.baseUrl}/memories/?user_id=${userId}`, {
        method: "GET",
        headers: {
          "Authorization": `Token ${this.apiKey}`,
          "Content-Type": "application/json",
        },
      });

      console.log(`📡 Memory check response status: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Failed to get memories: ${response.status} - ${errorText}`);
        throw new Error(`Failed to get memories: ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`📦 Memory API response:`, data);
      console.log(`📦 Response type:`, Array.isArray(data) ? 'Array' : 'Object');
      console.log(`📦 Response keys:`, Object.keys(data));
      
      const memories = Array.isArray(data) ? data : (data.results || []);
      const hasMemories = memories.length > 0;
      
      console.log(`📊 Total memories found: ${memories.length}`);
      
      if (hasMemories) {
        console.log(`ℹ️ User ${userId} already has ${memories.length} memories - SKIPPING portfolio addition`);
      } else {
        console.log(`ℹ️ User ${userId} has NO memories - will add portfolio`);
      }
      
      return hasMemories;
    } catch (error) {
      console.error("❌ Error checking user memories:", error);
      // On error, assume memories exist to be safe (prevents duplicates)
      console.warn("⚠️ Returning TRUE (assuming memories exist) to prevent duplicate creation");
      return true;
    }
  }

  /**
   * Add user portfolio to Mem0 memory (only if user has no existing memories)
   */
  async addUserPortfolio(userId: string, portfolio: UserPortfolio): Promise<void> {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📋 ADD PORTFOLIO REQUEST for ${portfolio.name} (${userId})`);
    console.log(`${'='.repeat(60)}`);
    
    // Check if user already has ANY memories
    const hasMemory = await this.hasAnyMemory(userId);
    
    console.log(`🔍 Memory check result: ${hasMemory ? 'HAS MEMORIES' : 'NO MEMORIES'}`);
    
    if (hasMemory) {
      console.log("✅ User already has existing memories, SKIPPING portfolio addition");
      console.log(`${'='.repeat(60)}\n`);
      return;
    }
    
    const portfolioSummary = this.formatPortfolioForMemory(portfolio);
    
    console.log("📝 Proceeding to ADD portfolio to Mem0...");
    console.log("Portfolio summary:", portfolioSummary.substring(0, 100) + "...");
    
    const payload = {
      messages: [
        {
          role: "user",
          content: portfolioSummary,
        },
      ],
      user_id: userId,
      metadata: { category: "portfolio", userName: portfolio.name },
    };
    
    console.log("📤 Sending to Mem0:", JSON.stringify(payload, null, 2));
    
    const response = await fetch(`${this.baseUrl}/memories/`, {
      method: "POST",
      headers: {
        "Authorization": `Token ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    console.log(`📡 Add memory response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Mem0 API Error:", response.status, errorText);
      throw new Error(`Failed to add memory: ${response.statusText}`);
    }
    
    const result = await response.json();
    console.log("✅ Portfolio added to Mem0 successfully! Response:", result);
    console.log(`${'='.repeat(60)}\n`);
  }

  /**
   * Delete ALL memories for a specific user (portfolio, conversations, everything)
   */
  async deleteAllMemories(userId: string): Promise<void> {
    try {
      // Step 1: Get all memories for this user
      const response = await fetch(`${this.baseUrl}/memories/?user_id=${userId}`, {
        method: "GET",
        headers: {
          "Authorization": `Token ${this.apiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get memories: ${response.statusText}`);
      }

      const data = await response.json();
      // Handle both response formats: direct array or wrapped in results
      const memories = Array.isArray(data) ? data : (data.results || []);
      
      if (memories.length === 0) {
        console.log("ℹ️ No memories found for user:", userId);
        return;
      }

      console.log(`🗑️ Deleting ALL ${memories.length} memories for user:`, userId);
      console.log("   This includes: portfolio data, conversation history, and all stored facts");

      // Step 2: Delete each memory by its ID
      const deletePromises = memories.map(async (memory: any) => {
        const memoryId = memory.id;
        
        const deleteResponse = await fetch(`${this.baseUrl}/memories/${memoryId}/`, {
          method: "DELETE",
          headers: {
            "Authorization": `Token ${this.apiKey}`,
          },
        });

        if (!deleteResponse.ok) {
          console.error(`Failed to delete memory ${memoryId}:`, deleteResponse.statusText);
        } else {
          console.log(`✅ Deleted memory: ${memoryId}`);
        }
      });

      // Wait for all deletions to complete
      await Promise.all(deletePromises);
      
      console.log(`✅ Successfully deleted all ${memories.length} memories for user:`, userId);
    } catch (error) {
      console.error("Failed to delete memories:", error);
      throw error;
    }
  }

  /**
   * Format crypto portfolio data for memory storage
   */
  private formatPortfolioForMemory(portfolio: UserPortfolio): string {
    const assets = portfolio.portfolio
      .map((asset) => `${asset.allocation_pct}% ${asset.symbol} (${asset.category}) on ${asset.chain}`)
      .join(", ");

    return `User ${portfolio.name} (${portfolio.email}) is a ${portfolio.experience_level} investor with a ${portfolio.risk_profile} risk profile and ${portfolio.time_horizon.replace('_', ' ')} time horizon. Crypto portfolio allocation: ${assets}.`;
  }
}

// Initialize Mem0 service
export const mem0Service = new Mem0Service();
