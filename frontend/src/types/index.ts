export interface CryptoAsset {
  symbol: string;
  category: "stablecoin" | "bluechip" | "defi" | "staking" | "governance" | "gaming" | "other";
  allocation_pct: number;
  chain: string;
}

export type RiskProfile = "conservative" | "moderate" | "aggressive";
export type TimeHorizon = "short_term" | "medium_term" | "long_term";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export interface UserPortfolio {
  id: string;
  name: string;
  email: string;
  risk_profile: RiskProfile;
  time_horizon: TimeHorizon;
  experience_level: ExperienceLevel;
  portfolio: CryptoAsset[];
}

export interface Thread {
  thread_id: string;
  created_at: string;
  metadata?: {
    title?: string;
    lastMessage?: string;
    user_id?: string;
  };
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
