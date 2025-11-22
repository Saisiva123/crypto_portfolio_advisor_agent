# Portfolio Advisor AI - Frontend

A modern, classy React application for AI-powered portfolio consulting with memory capabilities.

## 🎨 Features

- **Screen 1: Portfolio Selection** - Browse and select client portfolios
- **Screen 2: Chat Interface** - ChatGPT-style interface for portfolio advice
- **Memory Integration** - Stores client context in Mem0
- **LangGraph Integration** - Connects to your AI agent backend
- **Modern UI** - Clean, minimalist design with Tailwind CSS

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Running LangGraph server (on port 2024)
- Mem0 API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
VITE_MEM0_API_KEY=your_mem0_api_key_here
VITE_LANGGRAPH_URL=http://localhost:2024
```

3. Start the development server:
```bash
npm run dev
```

The app will open at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── pages/
│   ├── PortfolioSelection.tsx  # Screen 1: User selection
│   └── ChatInterface.tsx       # Screen 2: Chat interface
├── services/
│   ├── langgraph.ts           # LangGraph SDK integration
│   └── mem0.ts                # Mem0 API integration
├── data/
│   └── mockPortfolios.ts      # Sample portfolio data
├── types/
│   └── index.ts               # TypeScript types
└── App.tsx                    # Main app with routing
```

## 🔧 Configuration

### Environment Variables

- `VITE_MEM0_API_KEY` - Your Mem0 Platform API key
- `VITE_LANGGRAPH_URL` - LangGraph server URL (default: http://localhost:2024)

### Backend Requirements

Ensure your LangGraph server is running:
```bash
cd ..
source .venv/bin/activate
langgraph dev --no-browser
```

## 💡 Usage

1. **Select a Portfolio**: Choose a client from the portfolio selection screen
2. **Start Chatting**: Ask questions about the portfolio, get AI-powered advice
3. **View Conversations**: Access past conversations from the sidebar
4. **New Thread**: Create new conversation threads as needed

## 🎯 Key Technologies

- React + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (navigation)
- LangGraph JS SDK (agent communication)
- Mem0 REST API (memory storage)
- Lucide React (icons)

## 🎨 Design Philosophy

The app follows a minimalist, modern design inspired by ChatGPT:
- Clean white/black/gray color palette
- Spacious layout with ample padding
- Smooth transitions and hover effects
- Clear visual hierarchy
- Responsive design

## 📝 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features

1. Create new components in `src/components/`
2. Add new pages in `src/pages/`
3. Update routes in `src/App.tsx`
4. Add types in `src/types/index.ts`

## 🐛 Troubleshooting

**LangGraph connection issues:**
- Ensure the backend server is running on port 2024
- Check CORS settings in your LangGraph server

**Mem0 API errors:**
- Verify your API key is correct
- Check API quotas and limits

**Port conflicts:**
- The app runs on port 5173 by default
- Change port in `vite.config.ts` if needed

## 📚 Documentation

- [LangGraph SDK](https://github.com/langchain-ai/langgraph)
- [Mem0 Platform](https://docs.mem0.ai/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)

## 🙏 Credits

Built with ❤️ using modern web technologies.
