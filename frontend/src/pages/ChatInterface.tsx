import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  MessageSquare,
  Plus,
  Send,
  ArrowLeft,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Sparkles,
} from "lucide-react";
import { langgraphService } from "../services/langgraph";
import { mem0Service } from "../services/mem0";
import type { Thread, Message } from "../types";

export function ChatInterface() {
  const { userId } = useParams<{ userId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const userName = location.state?.userName || "User";

  const [threads, setThreads] = useState<Thread[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load threads on mount and when userId changes
  useEffect(() => {
    if (userId) {
      loadThreads();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadThreads = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const fetchedThreads = await langgraphService.getThreads(userId);
      setThreads(fetchedThreads);

      // Load the first thread if exists
      if (fetchedThreads.length > 0) {
        selectThread(fetchedThreads[0].thread_id);
      }
    } catch (error) {
      console.error("Failed to load threads:", error);
    } finally {
      setLoading(false);
    }
  };

  const createNewThread = async () => {
    if (!userId) return;
    
    try {
      const newThreadId = await langgraphService.createThread(userId);
      const newThread: Thread = {
        thread_id: newThreadId,
        created_at: new Date().toISOString(),
        metadata: {
          title: "New Conversation",
          user_id: userId,
        },
      };
      setThreads([newThread, ...threads]);
      setCurrentThreadId(newThreadId);
      setMessages([]);
    } catch (error) {
      console.error("Failed to create thread:", error);
    }
  };

  const selectThread = async (threadId: string) => {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🔄 SELECTING THREAD: ${threadId}`);
    console.log(`${'='.repeat(60)}`);
    
    setCurrentThreadId(threadId);
    setLoading(true);
    try {
      const threadMessages = await langgraphService.getMessages(threadId);
      console.log(`📨 Raw thread messages received:`, threadMessages);
      
      const formattedMessages = threadMessages.map((msg: any, idx: number) => ({
        id: idx.toString(),
        role: msg.role || (msg.type === "human" ? "user" : "assistant"),
        content: msg.content,
        timestamp: new Date().toISOString(),
      }));
      
      console.log(`📨 Formatted messages (${formattedMessages.length}):`, formattedMessages);
      
      setMessages(formattedMessages);
      console.log(`✅ Messages set in state`);
      console.log(`${'='.repeat(60)}\n`);
    } catch (error) {
      console.error("❌ Failed to load messages:", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentThreadId || !userId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages([...messages, userMessage]);
    setInputMessage("");
    setSending(true);

    try {
      let assistantMessageContent = "";
      let isFirstChunk = true;
      const assistantMessageId = (Date.now() + 1).toString();

      // Stream the response
      for await (const chunk of langgraphService.sendMessage(
        currentThreadId,
        inputMessage,
        userId
      )) {
        assistantMessageContent = chunk;
        
        // On first chunk: hide typing indicator and add assistant message
        if (isFirstChunk) {
          setSending(false);
          const assistantMessage: Message = {
            id: assistantMessageId,
            role: "assistant",
            content: assistantMessageContent,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          isFirstChunk = false;
        } else {
          // Update existing assistant message with new content
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage.role === "assistant") {
              lastMessage.content = assistantMessageContent;
            }
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const deleteThread = async (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.confirm("Are you sure you want to delete this conversation?")) {
      return;
    }

    try {
      await langgraphService.deleteThread(threadId);
      
      // Remove from state
      const updatedThreads = threads.filter((t) => t.thread_id !== threadId);
      setThreads(updatedThreads);
      
      // If deleted thread was current, clear or load another
      if (currentThreadId === threadId) {
        if (updatedThreads.length > 0) {
          selectThread(updatedThreads[0].thread_id);
        } else {
          // Just clear, don't auto-create
          setCurrentThreadId(null);
          setMessages([]);
        }
      }
      
      console.log("✅ Thread deleted:", threadId);
    } catch (error) {
      console.error("Failed to delete thread:", error);
      alert("Failed to delete conversation. Please try again.");
    }
  };

  const deleteAllMemories = async () => {
    if (!userId) return;
    
    if (!window.confirm("⚠️ Are you sure you want to delete ALL memories?\n\nThis will permanently delete:\n• Portfolio data\n• Conversation history\n• All stored preferences and facts\n\nThis action cannot be undone.")) {
      return;
    }

    setLoading(true);
    try {
      await mem0Service.deleteAllMemories(userId);
      alert("✅ All memories deleted successfully!\n\nAll portfolio data, conversations, and stored facts have been removed.");
      console.log("✅ All memories deleted for user:", userId);
    } catch (error) {
      console.error("Failed to delete memories:", error);
      alert("❌ Failed to delete memories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar - Thread List */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} bg-gray-50 border-r border-gray-200 flex flex-col transition-all duration-300 overflow-hidden`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4 transition-colors hover:cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portfolios
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Conversations</h2>
              <p className="text-xs text-gray-600 mt-1">{userName}</p>
            </div>
            <button
              onClick={createNewThread}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              title="New conversation"
            >
              <Plus className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto">
          {threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-4 py-8 text-center">
              <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm text-gray-600 mb-4">
                No conversations yet
              </p>
              <button
                onClick={createNewThread}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors cursor-pointer text-sm"
              >
                <Plus className="w-4 h-4" />
                Start New Chat
              </button>
            </div>
          ) : (
            threads.map((thread) => (
            <div
              key={thread.thread_id}
              className={`
                relative group
                ${
                  currentThreadId === thread.thread_id
                    ? "bg-gray-100 border-l-4 border-l-gray-900"
                    : ""
                }
              `}
            >
              <button
                onClick={() => selectThread(thread.thread_id)}
                className="w-full text-left p-4 border-b border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3 pr-8">
                  <MessageSquare className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate" title={thread.thread_id}>
                      {thread.thread_id}
                    </p>
                    <p className="text-xs text-gray-600 truncate mt-1">
                      {new Date(thread.created_at).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })} {new Date(thread.created_at).toLocaleTimeString('en-US', { 
                        hour: 'numeric', 
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: true 
                      })}
                    </p>
                  </div>
                </div>
              </button>
              
              {/* Delete Button */}
              <button
                onClick={(e) => deleteThread(thread.thread_id, e)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                title="Delete conversation"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
            ))
          )}
        </div>

      </div>

      {/* Toggle Button - Floating at Sidebar Border */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className={`
          fixed bottom-6 bg-white border-2 border-gray-200 rounded-full p-1.5 
          hover:bg-gray-50 hover:border-gray-900 transition-all shadow-lg cursor-pointer z-50
          ${sidebarOpen ? 'left-[308px]' : 'left-2'}
        `}
        title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
      >
        {sidebarOpen ? (
          <ChevronLeft className="w-4 h-4 text-gray-700" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-700" />
        )}
      </button>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Portfolio Advisor AI</h1>
            <p className="text-sm text-gray-600 mt-1">
              Ask me anything about your portfolio and investments
            </p>
          </div>
          <button
            onClick={deleteAllMemories}
            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border border-red-200 hover:border-red-300"
            title="Delete ALL memories (portfolio, conversations, everything)"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Memory
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Start a conversation
              </h3>
              <p className="text-gray-600 max-w-md">
                Ask questions about your portfolio, investment strategies, or
                get personalized advice.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "user" ? (
                    // User Message - Simple and Clean
                    <div className="max-w-[80%] rounded-2xl px-4 py-3 bg-gray-900 text-white">
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">
                        {message.content}
                      </p>
                    </div>
                  ) : (
                    // AI Message - Classy and Elegant
                    <div className="max-w-[80%]">
                      <div className="relative rounded-2xl px-5 py-4 bg-gradient-to-br from-slate-50 via-white to-slate-50 border border-slate-200 shadow-sm">
                        {/* Subtle gradient border effect */}
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-200/50 via-transparent to-slate-200/50 pointer-events-none"></div>
                        
                        {/* AI Icon */}
                        <div className="flex items-start gap-3 relative">
                          <div className="flex-shrink-0 mt-0.5">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                              <Sparkles className="w-3.5 h-3.5 text-white" />
                            </div>
                          </div>
                          
                          {/* Message Content */}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                              {message.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Typing Indicator */}
              {sending && (
                <div className="flex justify-start">
                  <div className="max-w-[80%]">
                    <div className="relative rounded-2xl px-5 py-4 bg-gradient-to-br from-slate-50 via-white to-slate-50 border border-slate-200 shadow-sm">
                      {/* Subtle gradient border effect */}
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-200/50 via-transparent to-slate-200/50 pointer-events-none"></div>
                      
                      <div className="flex items-center gap-3 relative">
                        <div className="flex-shrink-0">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                            <Sparkles className="w-3.5 h-3.5 text-white" />
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

          {/* Input Area */}
          <div className="bg-white px-6 py-4">
            <div className="max-w-3xl mx-auto">
              <div className="relative">
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask about your portfolio..."
                  rows={1}
                  disabled={sending || !currentThreadId}
                  className="w-full px-4 py-3 pr-14 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none disabled:bg-gray-50 disabled:cursor-not-allowed"
                  style={{ minHeight: "52px", maxHeight: "200px" }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || sending || !currentThreadId}
                  className="absolute right-2 top-[10px] p-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}

