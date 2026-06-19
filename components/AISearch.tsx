import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { askInventoryAgent } from '../services/geminiService';
import { InventoryItem } from '../types';

interface AISearchProps {
  inventory: InventoryItem[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export const AISearch: React.FC<AISearchProps> = ({ inventory }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      text: "Hello! I'm your StockMaster AI. I can check stock levels, find parts by model, or analyze your inventory for shortages. What can I help you with?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const responseText = await askInventoryAgent(userMsg.text, inventory);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-indigo-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Inventory Intelligence</h2>
            <p className="text-xs text-slate-500">Powered by Gemini 3 Flash</p>
          </div>
        </div>
        <div className="text-xs text-slate-400 bg-white px-2 py-1 rounded border border-slate-100">
          Live Context: {inventory.length} items
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/30">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'assistant' ? 'bg-indigo-600' : 'bg-slate-300'
            }`}>
              {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white" />}
            </div>
            
            <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed ${
              msg.role === 'assistant' 
                ? 'bg-white text-slate-700 border border-slate-100' 
                : 'bg-indigo-600 text-white'
            }`}>
              {/* Simple markdown parser for bold and newlines */}
              {msg.text.split('\n').map((line, i) => (
                <p key={i} className={`min-h-[1em] ${line.trim().startsWith('-') ? 'ml-4' : ''}`}>
                  {line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/<strong>/g, '<span class="font-bold">')
                      .replace(/<\/strong>/g, '</span>')
                      .replace(/^-\s/, '• ')
                      // Hacky React HTML parsing for safe demo
                      .split(/<span class="font-bold">|<\/span>/)
                      .map((part, index) => 
                        index % 2 === 1 ? <strong key={index}>{part}</strong> : part
                      )
                  }
                </p>
              ))}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
               <Bot className="w-4 h-4 text-white" />
             </div>
             <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 flex items-center gap-2">
               <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
               <span className="text-xs text-slate-500 font-medium">Analyzing inventory...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about stock levels, locations, or compatibility..."
            className="flex-1 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 font-medium"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
};