import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { conversationApi } from '../lib/api';
import ReactMarkdown from 'react-markdown';

export function Chat() {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const {
    messages,
    addMessage,
    currentSessionId,
    currentTopicName,
    levelCategory,
    updateKnowledgeLevel,
    clearSession,
  } = useStore();

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !currentSessionId || isSending) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: input.trim(),
      timestamp: new Date(),
    };

    addMessage(userMessage);
    setInput('');
    setIsSending(true);

    try {
      const response = await conversationApi.sendMessage(currentSessionId, userMessage.content);
      const { message, currentLevel, assessmentTriggered } = response.data.data;

      if (assessmentTriggered && currentLevel) {
        updateKnowledgeLevel(
          currentLevel === 'beginner' ? 25 : currentLevel === 'intermediate' ? 50 : 75,
          currentLevel
        );
      }

      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: message,
        timestamp: new Date(),
      });
    } catch (error: any) {
      console.error('Failed to send message:', error);
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: `⚠️ ${error.response?.data?.message || 'Failed to send message. Please try again.'}`,
        timestamp: new Date(),
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const getLevelConfig = () => {
    switch (levelCategory) {
      case 'beginner':
        return {
          gradient: 'from-emerald-400 to-teal-500',
          icon: '🌱',
          label: 'Beginner',
          glow: 'shadow-emerald-500/50'
        };
      case 'intermediate':
        return {
          gradient: 'from-blue-400 to-cyan-500',
          icon: '🚀',
          label: 'Intermediate',
          glow: 'shadow-blue-500/50'
        };
      case 'advanced':
        return {
          gradient: 'from-purple-400 to-pink-500',
          icon: '⭐',
          label: 'Advanced',
          glow: 'shadow-purple-500/50'
        };
      default:
        return {
          gradient: 'from-gray-400 to-gray-500',
          icon: '📚',
          label: 'Learning',
          glow: 'shadow-gray-500/50'
        };
    }
  };

  const levelConfig = getLevelConfig();

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-float-delayed"></div>
      </div>

      {/* Enhanced Header */}
      <div className="relative bg-black/30 backdrop-blur-2xl border-b border-white/10 shadow-2xl z-20">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-blue-500/5"></div>
        <div className="relative max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={clearSession}
              className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all duration-300 hover:scale-105 border border-white/10 hover:border-white/20"
            >
              <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="font-semibold text-sm">Back</span>
            </button>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <span className="text-xl">📚</span>
              </div>
              <div>
                <h2 className="font-bold text-white text-base leading-tight">{currentTopicName}</h2>
                <p className="text-xs text-white/50">AI Adaptive Tutor</p>
              </div>
            </div>
          </div>
          <div className={`relative group px-4 py-2.5 rounded-xl bg-gradient-to-r ${levelConfig.gradient} text-white font-bold text-sm shadow-lg ${levelConfig.glow} transition-all duration-300 hover:scale-105 flex items-center gap-2`}>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r ${levelConfig.gradient} blur-md opacity-50"></div>
            <span className="relative text-base">{levelConfig.icon}</span>
            <span className="relative">{levelConfig.label}</span>
          </div>
        </div>
      </div>

      {/* Enhanced Messages Area */}
      <div className="relative flex-1 overflow-y-auto px-4 py-8 space-y-6 max-w-5xl mx-auto w-full">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div
              className={`max-w-[85%] md:max-w-[75%] rounded-2xl shadow-2xl overflow-hidden ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 text-white'
                  : message.role === 'system'
                  ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 backdrop-blur-xl text-amber-100 border-2 border-amber-500/30'
                  : 'bg-white/8 backdrop-blur-2xl text-white border border-white/10'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-white/10">
                  <div className="relative flex-shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-md opacity-75"></div>
                    <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">AdaptiLearn AI</p>
                    <p className="text-xs text-white/50">Adaptive Assistant</p>
                  </div>
                </div>
              )}
              
              <div className="px-5 py-4">
                {message.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none prose-headings:text-white prose-p:text-white/90 prose-p:leading-relaxed prose-strong:text-purple-300 prose-code:text-pink-300 prose-li:text-white/85">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.content}</p>
                )}
              </div>

              <div className="px-5 py-3 flex items-center justify-between bg-black/10 border-t border-white/10">
                <p className={`text-xs ${message.role === 'user' ? 'text-white/60' : 'text-white/40'} font-medium`}>
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                {message.role === 'assistant' && (
                  <div className="flex items-center gap-2">
                    <button className="group flex items-center gap-1 text-xs text-white/40 hover:text-emerald-400 transition-colors px-2 py-1 rounded hover:bg-white/5">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                      </svg>
                      <span className="group-hover:underline">Helpful</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isSending && (
          <div className="flex justify-start animate-slide-up">
            <div className="bg-white/8 backdrop-blur-2xl rounded-2xl px-6 py-5 shadow-2xl border border-white/10">
              <div className="flex items-center gap-4">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-sm text-white/60 font-medium">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Input Area */}
      <div className="relative bg-black/30 backdrop-blur-2xl border-t border-white/10 shadow-2xl z-20">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-blue-500/5"></div>
        <div className="relative max-w-5xl mx-auto p-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me anything about this topic..."
                className="w-full resize-none bg-white/5 backdrop-blur-xl border-2 border-white/10 focus:border-purple-400/50 rounded-2xl px-5 py-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all shadow-lg"
                rows={1}
                disabled={isSending}
                style={{ minHeight: '56px', maxHeight: '150px' }}
              />
              <div className="absolute bottom-3 right-3 text-xs text-white/20 font-mono">
                {input.length}/5000
              </div>
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isSending}
              className="relative group px-6 py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 text-white rounded-2xl font-bold hover:from-purple-600 hover:via-pink-600 hover:to-purple-700 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-purple-500/50 hover:scale-105 disabled:hover:scale-100 disabled:opacity-40"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 blur-lg opacity-0 group-hover:opacity-50 transition-opacity"></div>
              <span className="relative z-10 flex items-center gap-2">
                {isSending ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </>
                ) : (
                  <>
                    <span>Send</span>
                    <svg className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </span>
            </button>
          </div>
          <div className="flex items-center justify-between mt-3 px-2">
            <p className="text-xs text-white/30 flex items-center gap-2">
              <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 text-white/40 font-mono text-xs">Enter</kbd>
              <span>to send</span>
              <span className="text-white/10">•</span>
              <kbd className="px-2 py-1 bg-white/5 rounded border border-white/10 text-white/40 font-mono text-xs">Shift + Enter</kbd>
              <span>for new line</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
