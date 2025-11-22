# VAPI Integration Setup Guide

This guide explains how to connect your LangGraph agent to VAPI for voice interactions.

## 🎯 Overview

The agent exposes an OpenAI-compatible `/chat/completions` endpoint that VAPI can use as a "Custom LLM". This allows VAPI to route voice conversations through your LangGraph agent while maintaining full tracing and debugging capabilities.

## 🏗️ Architecture

```
VAPI Voice Platform → /chat/completions → LangGraph Agent → OpenAI GPT-4o-mini
                                              ↓
                                         LangSmith Tracing
```

## ✅ Prerequisites

1. **LangGraph Agent Running**
   ```bash
   langgraph dev
   ```

2. **Environment Variables Set** (in `.env`)
   - `OPENAI_API_KEY` - Your OpenAI API key
   - `LANGSMITH_API_KEY` - For tracing (optional but recommended)

3. **VAPI Account**
   - Sign up at https://dashboard.vapi.ai

## 🚀 Setup Steps

### Step 1: Start Your Agent

```bash
cd /Users/saisivadurgaprasadmannem/Desktop/zetachain
source .venv/bin/activate
langgraph dev
```

Your agent will start on `http://localhost:2024`

### Step 2: Make Your Agent Publicly Accessible

VAPI needs to reach your agent from the internet. For development, use **ngrok**:

#### Install ngrok
```bash
# macOS
brew install ngrok

# Or download from https://ngrok.com/download
```

#### Start ngrok tunnel
```bash
ngrok http 2024
```

You'll get a public URL like:
```
Forwarding: https://abc123def.ngrok.io → http://localhost:2024
```

**📝 Copy this URL - you'll need it for VAPI!**

### Step 3: Configure VAPI

1. **Go to VAPI Dashboard**
   - Visit https://dashboard.vapi.ai
   - Log in to your account

2. **Create or Edit an Assistant**
   - Navigate to "Assistants"
   - Click "Create New Assistant" or select an existing one

3. **Configure the Model**
   - In the Model section, select **"Custom LLM"**
   - Set the **Base URL** to your ngrok URL:
     ```
     https://abc123def.ngrok.io
     ```
   - VAPI will automatically append `/chat/completions`
   - The final endpoint will be: `https://abc123def.ngrok.io/chat/completions`

4. **Configure Other Settings**
   - **Transcriber**: Choose your preferred speech-to-text provider (e.g., Deepgram)
   - **Voice**: Choose your preferred text-to-speech provider (e.g., ElevenLabs, PlayHT)
   - **System Prompt**: Set instructions for your assistant (optional - your agent has its own system message)

5. **Save the Assistant**

### Step 4: Test Your Integration

1. **Test via VAPI Dashboard**
   - Click "Test" in the VAPI dashboard
   - Have a conversation with your assistant
   - Voice → VAPI → Your Agent → Response

2. **Check LangSmith Traces**
   - Go to https://smith.langchain.com
   - Navigate to your project
   - See traces of VAPI conversations in real-time

3. **Debug in LangGraph Studio**
   - Open https://smith.langchain.com/studio
   - Connect to `http://localhost:2024`
   - Visualize the graph execution

## 🧪 Testing Without VAPI

You can test the `/chat/completions` endpoint directly:

### Non-Streaming Request
```bash
curl -X POST http://localhost:2024/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o-mini",
    "messages": [
      {"role": "user", "content": "Hello! How are you?"}
    ],
    "stream": false
  }'
```

### Streaming Request (what VAPI uses)
```bash
curl -X POST http://localhost:2024/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o-mini",
    "messages": [
      {"role": "user", "content": "Tell me a short story."}
    ],
    "stream": true
  }'
```

## 📋 Available Endpoints

When running `langgraph dev`, you have access to:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API information |
| `/health` | GET | Health check |
| `/chat/completions` | POST | OpenAI-compatible chat endpoint |
| `/docs` | GET | Interactive API documentation (Swagger) |

## 🔍 Monitoring & Debugging

### LangSmith Tracing
Every VAPI conversation is automatically traced:
- Input messages from VAPI
- Agent processing steps
- OpenAI API calls
- Response generation
- Token usage

**View traces at**: https://smith.langchain.com

### LangGraph Studio
Visualize your agent's execution:
- Graph structure
- State transitions
- Message flow
- Step-by-step debugging

**Access at**: https://smith.langchain.com/studio

## 🚨 Troubleshooting

### Issue: VAPI can't reach my endpoint

**Solutions:**
1. ✅ Ensure `langgraph dev` is running
2. ✅ Verify ngrok tunnel is active: `curl https://your-ngrok-url.ngrok.io/health`
3. ✅ Check firewall settings
4. ✅ Ensure no VPN is interfering

### Issue: Getting 404 errors

**Solutions:**
1. ✅ Verify `webapp.py` exists
2. ✅ Check `langgraph.json` has: `"app": "./webapp.py:app"`
3. ✅ Test with direct uvicorn: `uvicorn webapp:app --port 8888`

### Issue: Responses are slow

**Solutions:**
1. ✅ Check OpenAI API status
2. ✅ Verify network connectivity
3. ✅ Review LangSmith traces for bottlenecks
4. ✅ Consider adjusting `temperature` or `max_tokens`

### Issue: Not seeing traces in LangSmith

**Solutions:**
1. ✅ Verify `.env` has `LANGSMITH_TRACING=true`
2. ✅ Check `LANGSMITH_API_KEY` is valid
3. ✅ Ensure `LANGSMITH_PROJECT` is set
4. ✅ Restart `langgraph dev` after changing `.env`

## 🌐 Production Deployment

For production, replace ngrok with a proper deployment:

### Option 1: Deploy to LangSmith Cloud
```bash
# Follow LangSmith deployment documentation
langsmith deploy
```

### Option 2: Deploy to Cloud Platform
- AWS Lambda / EC2
- Google Cloud Run
- Heroku
- Render
- Railway

Make sure to:
- ✅ Set environment variables
- ✅ Use HTTPS
- ✅ Implement authentication (if needed)
- ✅ Monitor logs and traces
- ✅ Set up health checks

## 💡 Tips & Best Practices

1. **Keep ngrok running** - If the tunnel disconnects, you'll need to update VAPI with the new URL

2. **Monitor traces** - LangSmith helps you understand how VAPI users interact with your agent

3. **Test locally first** - Use curl commands before connecting VAPI

4. **Adjust streaming chunk size** - In `webapp.py`, modify `chunk_size` for different voice synthesis needs

5. **System prompts** - You can override the agent's system message via VAPI or in `agent.py`

6. **Rate limiting** - Consider adding rate limiting for production deployments

## 📚 Resources

- **VAPI Documentation**: https://docs.vapi.ai
- **LangGraph Docs**: https://docs.langchain.com/oss/python/langgraph
- **LangSmith**: https://smith.langchain.com
- **ngrok Documentation**: https://ngrok.com/docs

## ✨ Next Steps

After successful VAPI integration:
1. ✅ Add Mem0 for long-term memory (Step 2)
2. ✅ Implement custom tools for the agent
3. ✅ Add conversation context management
4. ✅ Deploy to production
5. ✅ Integrate with your application

---

**Need help?** Check the troubleshooting section or consult the LangGraph and VAPI documentation.

