# Zeta Oracle - Crypto Portfolio Fortune-Teller

An AI-powered crypto portfolio advisor inspired by BaZi (Chinese Four Pillars of Destiny). Built with LangGraph, OpenAI GPT-4o-mini, and Mem0 memory layer.

## ✨ Features

- 🔮 **Mystical Portfolio Analysis**: Interprets crypto portfolios as symbolic energy patterns
- 🧠 **Long-term Memory**: Remembers user preferences, goals, decisions, and conversation history
- 📊 **LangSmith Tracing**: Full observability and debugging
- 🎨 **Modern React UI**: Beautiful portfolio selection and chat interface
- 💬 **Real-time Streaming**: Low-latency conversational responses
- 🌐 **Multi-chain Support**: Analyzes portfolios across Ethereum, Polygon, Solana, Avalanche, and more
- ⚙️ **Configurable Response Length**: Choose between brief (1-2 sentences), concise (1-2 paragraphs), or detailed (full fortunes)

## 🏗️ Architecture

### Backend
- **LangGraph**: Orchestrates the conversational agent
- **OpenAI GPT-4o-mini**: Powers the Zeta Oracle's mystical interpretations
- **Mem0**: Persistent memory layer for user context and history
- **FastAPI**: Custom routes for VAPI voice integration
- **LangSmith**: Tracing and monitoring

### Frontend
- **React + TypeScript**: Modern UI framework
- **Vite**: Fast development and build tool
- **Tailwind CSS**: Utility-first styling
- **LangGraph JS SDK**: Client for backend communication
- **Mem0 API**: Direct memory management

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- OpenAI API key
- LangSmith API key
- Mem0 API key (optional, falls back to local)

### Backend Setup

1. **Create and activate virtual environment:**
```bash
cd /Users/saisivadurgaprasadmannem/Desktop/zetachain

# Create virtual environment
python3 -m venv .venv

# Activate it
source .venv/bin/activate  # On macOS/Linux
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables:**
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env and add your API keys:
# - OPENAI_API_KEY
# - LANGSMITH_API_KEY
# - MEM0_API_KEY (optional)
# - AGENT_RESPONSE_LENGTH (optional: brief, concise, or detailed)
```

#### Response Length Configuration

Control how verbose the Zeta Oracle's responses are:

```bash
# In your .env file, add:
AGENT_RESPONSE_LENGTH=brief      # 1-2 sentences (quick answers)
AGENT_RESPONSE_LENGTH=concise    # 1-2 paragraphs (balanced)
AGENT_RESPONSE_LENGTH=detailed   # Full fortunes (default)
```

**Examples:**
- `brief`: "Your 50% stablecoin base reveals a cautious soul seeking safety in uncertain waters."
- `concise`: 1-2 short paragraphs with key insights
- `detailed`: Full structured fortune with 5-8 paragraphs (default)

4. **Start the LangGraph server:**
```bash
langgraph dev --no-browser
```

The server will start at `http://localhost:2024`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
# Create frontend/.env with:
VITE_MEM0_API_KEY=your_mem0_api_key
VITE_LANGGRAPH_URL=http://localhost:2024
```

4. **Start the development server:**
```bash
npm run dev
```

The frontend will start at `http://localhost:5173`

## 📖 How It Works

### 1. Portfolio Selection
Users select from crypto portfolios containing:
- Asset allocations (USDC, ETH, BTC, etc.)
- Risk profile (conservative, moderate, aggressive)
- Time horizon (short, medium, long-term)
- Experience level (beginner, intermediate, advanced)

### 2. Memory Storage
Portfolio data is stored in Mem0:
- User profile information
- Asset allocations and preferences
- Conversation history
- Goals and decisions

### 3. Fortune Reading
The Zeta Oracle:
- Interprets portfolio as symbolic energy (BaZi-inspired)
- Combines portfolio + memories for personalized insights
- Provides structured first fortune with destiny patterns
- Answers follow-up questions with mystical guidance

### 4. Conversation Management
- Threads track individual conversations
- Messages persist across sessions
- Users can create multiple threads
- Memory accumulates across all interactions

## 🎯 Agent Behavior

**Zeta Oracle's Interpretation Framework:**

- **Balance & Concentration**: Diversification = adaptable energy
- **Risk Profile**: Conservative = earth, Moderate = balanced, Aggressive = fire
- **Stability vs Speculation**: Stablecoins = water/earth, Volatile assets = fire/metal
- **Time Horizon**: Long-term = patient wood, Short-term = quick metal
- **Chain Diversity**: Multi-chain = flexible, Single-chain = focused
- **Asset Categories**: 
  - Bluechip = stable wood
  - DeFi = transformative metal
  - Staking = growing wood
  - Governance = decision-making fire

**Response Format:**
- First reading: Structured 5-part fortune
- Follow-ups: Concise, memory-aware responses
- Tone: Mystical yet practical
- No price predictions or trading signals

## 🔧 Project Structure

```
zetachain/
├── agent.py              # Zeta Oracle agent logic
├── memory.py             # Mem0 integration
├── webapp.py             # FastAPI routes for VAPI
├── langgraph.json        # LangGraph configuration
├── requirements.txt      # Python dependencies
├── .env                  # API keys (not in git)
├── .env.example          # Template for .env
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── PortfolioSelection.tsx  # User selection
    │   │   └── ChatInterface.tsx       # Chat UI
    │   ├── services/
    │   │   ├── langgraph.ts            # LangGraph client
    │   │   └── mem0.ts                 # Mem0 client
    │   ├── data/
    │   │   └── mockPortfolios.ts       # Sample portfolios
    │   └── types/
    │       └── index.ts                # TypeScript types
    └── package.json
```

## 🧪 Testing

### Test the Backend
```bash
# In the backend terminal
# Server should be running at http://localhost:2024

# Check health
curl http://localhost:2024/health

# Test in LangSmith Studio
# Visit https://smith.langchain.com/studio
# Connect to http://localhost:2024
```

### Test the Frontend
```bash
# In the frontend terminal
npm run dev

# Open http://localhost:5173
# Select a portfolio
# Start chatting with Zeta Oracle
```

## 📚 Documentation

### Key Files
- `agent.py`: Core agent logic and system prompt
- `memory.py`: Mem0 memory management
- `webapp.py`: VAPI integration endpoints
- `frontend/src/services/`: Frontend API clients

### Environment Variables

**Backend (.env):**
```bash
OPENAI_API_KEY=your_key
LANGSMITH_API_KEY=your_key
LANGSMITH_PROJECT=your_project
LANGSMITH_TRACING=true
MEM0_API_KEY=your_key  # Optional
```

**Frontend (.env):**
```bash
VITE_MEM0_API_KEY=your_key
VITE_LANGGRAPH_URL=http://localhost:2024
```

## 🤝 Contributing

This is a project by the team. For changes:
1. Discuss with the team first
2. Test thoroughly locally
3. Update documentation
4. Submit for review

## 📝 License

Private project - All rights reserved.
