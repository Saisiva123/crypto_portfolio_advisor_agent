import type { UserPortfolio } from "../types";

export const mockPortfolios: UserPortfolio[] = [
  {
    id: "user_1",
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    risk_profile: "conservative",
    time_horizon: "long_term",
    experience_level: "beginner",
    portfolio: [
      { symbol: "USDC", category: "stablecoin", allocation_pct: 50, chain: "Ethereum" },
      { symbol: "ETH", category: "bluechip", allocation_pct: 30, chain: "Ethereum" },
      { symbol: "WBTC", category: "bluechip", allocation_pct: 10, chain: "Ethereum" },
      { symbol: "stETH", category: "staking", allocation_pct: 10, chain: "Ethereum" }
    ]
  },
  {
    id: "user_2",
    name: "Michael Chen",
    email: "michael.c@email.com",
    risk_profile: "moderate",
    time_horizon: "medium_term",
    experience_level: "intermediate",
    portfolio: [
      { symbol: "USDC", category: "stablecoin", allocation_pct: 30, chain: "Ethereum" },
      { symbol: "ETH", category: "bluechip", allocation_pct: 40, chain: "Ethereum" },
      { symbol: "MATIC", category: "bluechip", allocation_pct: 15, chain: "Polygon" },
      { symbol: "AAVE", category: "defi", allocation_pct: 10, chain: "Ethereum" },
      { symbol: "UNI", category: "governance", allocation_pct: 5, chain: "Ethereum" }
    ]
  },
  {
    id: "user_3",
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    risk_profile: "aggressive",
    time_horizon: "short_term",
    experience_level: "advanced",
    portfolio: [
      { symbol: "USDC", category: "stablecoin", allocation_pct: 20, chain: "Ethereum" },
      { symbol: "ETH", category: "bluechip", allocation_pct: 25, chain: "Ethereum" },
      { symbol: "SOL", category: "bluechip", allocation_pct: 20, chain: "Solana" },
      { symbol: "LINK", category: "defi", allocation_pct: 15, chain: "Ethereum" },
      { symbol: "AVAX", category: "bluechip", allocation_pct: 10, chain: "Avalanche" },
      { symbol: "CRV", category: "defi", allocation_pct: 10, chain: "Ethereum" }
    ]
  },
  {
    id: "user_4",
    name: "David Kim",
    email: "david.k@email.com",
    risk_profile: "moderate",
    time_horizon: "long_term",
    experience_level: "intermediate",
    portfolio: [
      { symbol: "USDC", category: "stablecoin", allocation_pct: 35, chain: "Ethereum" },
      { symbol: "ETH", category: "bluechip", allocation_pct: 30, chain: "Ethereum" },
      { symbol: "BTC", category: "bluechip", allocation_pct: 20, chain: "Bitcoin" },
      { symbol: "stETH", category: "staking", allocation_pct: 10, chain: "Ethereum" },
      { symbol: "MKR", category: "governance", allocation_pct: 5, chain: "Ethereum" }
    ]
  },
  {
    id: "user_5",
    name: "John Doe",
    email: "john.doe@email.com",
    risk_profile: "moderate",
    time_horizon: "long_term",
    experience_level: "intermediate",
    portfolio: [
      { symbol: "USDC", category: "stablecoin", allocation_pct: 15, chain: "Ethereum" },
      { symbol: "ETH", category: "bluechip", allocation_pct: 20, chain: "Ethereum" },
      { symbol: "BTC", category: "bluechip", allocation_pct: 20, chain: "Bitcoin" },
      { symbol: "stETH", category: "staking", allocation_pct: 40, chain: "Ethereum" },
      { symbol: "MKR", category: "governance", allocation_pct: 15, chain: "Ethereum" }
    ]
  }
];
