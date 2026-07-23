import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User, 
  Cpu, 
  Search, 
  Gauge, 
  Lightbulb, 
  AlertTriangle,
  Zap,
  RotateCcw,
  MessageSquare,
  HelpCircle
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const MobileAIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Model Toggles
  const [modelType, setModelType] = useState<'lite' | 'standard'>('standard');
  const [enableSearch, setEnableSearch] = useState(false);
  const [enableThinking, setEnableThinking] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('flowrepair_ai_chat');
    if (stored) {
      setMessages(JSON.parse(stored));
    } else {
      // Default greeting
      const welcome: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        text: "👋 Hello! I'm **FlowRepair Bench AI**. I'm optimized for your mobile screen to help with fast, on-the-bench TV repairs. \n\nSelect a quick shortcut below or ask any diagnostic question!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
    }
  }, []);

  // Save chat history to localStorage
  const saveMessages = (newMsgs: ChatMessage[]) => {
    setMessages(newMsgs);
    localStorage.setItem('flowrepair_ai_chat', JSON.stringify(newMsgs));
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Handle Quick Prompts
  const handleQuickPrompt = (promptText: string, label: string) => {
    handleSendMessage(promptText, label);
  };

  // Handle Send
  const handleSendMessage = async (textToSend?: string, displayLabel?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    if (!textToSend) {
      setInputText('');
    }

    const userMsgText = displayLabel || query;

    const userMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMessage];
    saveMessages(updatedMessages);
    setLoading(true);

    try {
      // Map current state to the correct model and parameters on the backend
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: updatedMessages.slice(-8).map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text
          })),
          modelType,
          enableSearch,
          enableThinking
        })
      });

      if (!response.ok) {
        throw new Error('API server returned error status.');
      }

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      saveMessages([...updatedMessages, assistantMessage]);
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'assistant',
        text: "⚠️ **System Offline / Error**: Could not connect to Bench AI. Ensure you are running with a valid `GEMINI_API_KEY` configured.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      saveMessages([...updatedMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Clear active bench diagnostic log?')) {
      const welcome: ChatMessage = {
        id: 'welcome_reset',
        role: 'assistant',
        text: "Reset complete. Ready for new bench diagnostics. What symptom are we analyzing?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      saveMessages([welcome]);
    }
  };

  // Preset diagnostic prompts for fast screen typing on mobile
  const quickBypasses = [
    {
      label: "Bootloop Fix",
      icon: RotateCcw,
      prompt: "My Samsung UHD TV is in a bootloop. Standby light blinks 2 times. PS_ON jumps then drops. Give me step-by-step diagnostic points and pin-out bypass methods (tape block check)."
    },
    {
      label: "Resistor Mod",
      icon: Gauge,
      prompt: "How do I calculate or perform a Current Limit Resistor mod on a PSU board to reduce backlight wear? Show formula and examples."
    },
    {
      label: "Flicker/Double Image",
      icon: AlertTriangle,
      prompt: "TV screen has vertical lines jittering and double images. How do I bypass the CKV1, CKV2 lines on Samsung T-Con?"
    },
    {
      label: "Faint Screen",
      icon: Lightbulb,
      prompt: "TV has sound, but completely black screen. Flashlight shows faint menu. Explain the exact voltage testing procedure for PSU backlighting outputs."
    }
  ];

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-xl hover:scale-105 transition-all duration-200 border border-indigo-400 flex items-center gap-2"
        id="floating_ai_assistant_btn"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        <span className="text-sm font-semibold pr-1 hidden sm:inline">Bench AI</span>
      </button>

      {/* Slide-out/up Drawer Container */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-24 sm:right-6 z-50 w-full sm:w-[420px] h-full sm:h-[600px] bg-slate-900 shadow-2xl border-0 sm:border border-slate-800 flex flex-col overflow-hidden sm:rounded-2xl transition-all duration-300">
          
          {/* Header */}
          <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  FlowRepair Bench AI
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </h4>
                <p className="text-[10px] text-slate-400">TV Diagnostic Expert • Mobile Portable</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={clearChat}
                className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                title="Reset active chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Model Customizer Panel */}
          <div className="bg-slate-900 border-b border-slate-800 p-2 px-3 flex items-center justify-between gap-1 overflow-x-auto select-none">
            
            {/* Thinking Mode Toggle */}
            <button
              onClick={() => {
                setEnableThinking(!enableThinking);
                if (!enableThinking) setEnableSearch(false); // mutually exclusive
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold border transition-all shrink-0 ${
                enableThinking 
                  ? 'bg-purple-600/30 text-purple-300 border-purple-500/50' 
                  : 'bg-slate-950/40 text-slate-400 border-slate-850'
              }`}
              title="Activate High Thinking reasoning (uses Pro model)"
            >
              <Cpu className="w-3 h-3" />
              🧠 High Thinking
            </button>

            {/* Google Search grounding */}
            <button
              onClick={() => {
                setEnableSearch(!enableSearch);
                if (!enableSearch) setEnableThinking(false); // mutually exclusive
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold border transition-all shrink-0 ${
                enableSearch 
                  ? 'bg-blue-600/30 text-blue-300 border-blue-500/50' 
                  : 'bg-slate-950/40 text-slate-400 border-slate-850'
              }`}
              title="Enhance responses with real-time web grounding"
            >
              <Search className="w-3 h-3" />
              🔍 Search Grounding
            </button>

            {/* Low-latency response */}
            <button
              onClick={() => {
                setModelType(modelType === 'lite' ? 'standard' : 'lite');
              }}
              disabled={enableThinking}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold border transition-all shrink-0 ${
                modelType === 'lite'
                  ? 'bg-amber-600/30 text-amber-300 border-amber-500/50' 
                  : 'bg-slate-950/40 text-slate-400 border-slate-850'
              } ${enableThinking ? 'opacity-30 cursor-not-allowed' : ''}`}
              title="Use lightweight model for ultra-fast replies"
            >
              <Zap className="w-3 h-3" />
              ⚡ Low-Latency
            </button>
          </div>

          {/* Quick Shortcuts Grid (Shows when chat is short) */}
          <div className="bg-slate-950/40 p-2 border-b border-slate-800/60 overflow-x-auto whitespace-nowrap flex gap-2">
            {quickBypasses.map((qb, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickPrompt(qb.prompt, qb.label)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-300 rounded-full font-medium transition-colors"
              >
                <qb.icon className="w-3 h-3 text-indigo-400" />
                {qb.label}
              </button>
            ))}
          </div>

          {/* Chat Bubble Thread */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/10">
            {messages.map((m) => (
              <div 
                key={m.id}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {/* Avatar Left */}
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 self-end">
                    <Bot className="w-4 h-4 text-indigo-400" />
                  </div>
                )}

                {/* Message Box */}
                <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-slate-800/85 text-slate-100 rounded-bl-none border border-slate-800/50'
                }`}>
                  <div className="whitespace-pre-wrap font-medium">
                    {/* Render markdown bolding/bullets manually or via raw text for mobile speed */}
                    {m.text.split('\n').map((line, lIdx) => {
                      // Basic scannable bullet points
                      if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
                        return (
                          <div key={lIdx} className="pl-3 py-0.5 flex items-start gap-1">
                            <span className="text-indigo-400 select-none">•</span>
                            <span>{line.replace(/^[-*]\s*/, '')}</span>
                          </div>
                        );
                      }
                      
                      // Highlight sections
                      return (
                        <p key={lIdx} className={line.trim() ? "mb-1.5" : "h-2"}>
                          {line}
                        </p>
                      );
                    })}
                  </div>
                  <span className={`block text-[8px] text-right mt-1 font-mono ${m.role === 'user' ? 'text-indigo-200' : 'text-slate-500'}`}>
                    {m.timestamp}
                  </span>
                </div>

                {/* Avatar Right */}
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 self-end">
                    <User className="w-4 h-4 text-indigo-300" />
                  </div>
                )}
              </div>
            ))}

            {/* Active Loading Pulsing Status */}
            {loading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-indigo-400 animate-bounce" />
                </div>
                <div className="bg-slate-800/85 text-slate-300 rounded-2xl rounded-bl-none p-3 border border-slate-800/50 flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
                  </span>
                  <span className="text-[10px] font-mono text-indigo-300">
                    {enableThinking ? "Thinking (HIGH mode)..." : enableSearch ? "Searching Google..." : "Generating response..."}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form input field */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
            className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={enableThinking ? "Ask complex reasoning TV problems..." : "Ask model: symptom, model, mod..."}
              className="flex-1 bg-slate-900 border border-slate-800 text-xs text-white rounded-lg px-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white p-2.5 rounded-lg transition-colors flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
