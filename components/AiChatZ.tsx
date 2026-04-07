import React, { useState, useEffect, useRef } from 'react';
import { Theme, Message, MessageRole } from '../types';
import { X, Send, ChevronRight, Bot, User, Loader2 } from 'lucide-react';
import { streamResponse } from '../services/geminiService';

interface AiChatZProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
}

const AiChatZ: React.FC<AiChatZProps> = ({ isOpen, onClose, theme }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: MessageRole.AI,
        content: "Bonjour. Je suis l'interface AI_CHAT_Z. Comment puis-je vous aider dans vos opérations aujourd'hui ?",
        timestamp: new Date()
      }]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (!isOpen) return null;

  const isLight = theme === 'light';

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    const aiMsgId = (Date.now() + 1).toString();
    const aiPlaceholder: Message = {
      id: aiMsgId,
      role: MessageRole.AI,
      content: '',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, aiPlaceholder]);

    try {
      await streamResponse(messages, userMsg.content, undefined, (chunkText) => {
        setMessages(prev => prev.map(msg => 
          msg.id === aiMsgId ? { ...msg, content: chunkText } : msg
        ));
      });
    } catch (error) {
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId ? { ...msg, content: "Erreur de communication avec le noyau IA.", isError: true } : msg
      ));
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className={`relative w-full max-w-4xl h-[80vh] flex flex-col rounded-lg shadow-2xl overflow-hidden border ${
        isLight ? 'bg-white border-gray-200' : 'bg-gray-900 border-green-900/50 shadow-green-500/20'
      }`}>
        <div className={`p-4 border-b flex items-center justify-between ${
          isLight ? 'bg-gray-50 border-gray-200' : 'bg-black border-green-900/50'
        }`}>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full animate-pulse ${isLight ? 'bg-blue-500' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]'}`} />
            <h2 className={`font-mono font-bold tracking-tighter ${isLight ? 'text-gray-800' : 'text-green-500'}`}>
              MILYES_IA // AI_CHAT_Z
            </h2>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`text-[10px] font-mono hidden md:block ${isLight ? 'text-gray-400' : 'text-green-800'}`}>
              SECURE_UPLINK: ACTIVE
            </span>
            <button 
              onClick={onClose}
              className={`p-1 rounded-full transition-colors ${
                isLight ? 'hover:bg-gray-200 text-gray-500' : 'hover:bg-green-900/30 text-green-500'
              }`}
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden relative flex flex-col">
          {/* Matrix Background for AiChatZ in Dark Mode */}
          {!isLight && (
            <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden font-mono text-[8px] leading-none text-green-500 whitespace-pre">
              {Array.from({ length: 50 }).map((_, i) => (
                <div key={i} className="animate-matrix-fall" style={{ animationDelay: `${Math.random() * 5}s`, left: `${i * 2}%`, position: 'absolute', top: '-100%' }}>
                  {Array.from({ length: 40 }).map((_, j) => (
                    <div key={j}>{Math.random() > 0.5 ? '1' : '0'}</div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* CRT Overlay for AiChatZ */}
          {!isLight && (
            <>
              <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] opacity-10" />
            </>
          )}
          
          {/* Chat Messages */}
          <div 
            ref={scrollRef}
            className={`flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin ${
              isLight ? 'scrollbar-thumb-gray-200' : 'scrollbar-thumb-green-900/30'
            }`}
          >
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] flex space-x-2 ${msg.role === MessageRole.USER ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 border ${
                    msg.role === MessageRole.USER 
                      ? (isLight ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-green-900/20 border-green-800 text-green-500')
                      : (isLight ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-black border-green-900 text-green-400')
                  }`}>
                    {msg.role === MessageRole.USER ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`p-3 rounded-lg text-sm font-mono whitespace-pre-wrap break-words border ${
                    msg.role === MessageRole.USER
                      ? (isLight ? 'bg-blue-600 text-white border-blue-700' : 'bg-green-900/40 text-green-100 border-green-700')
                      : (isLight ? 'bg-white text-gray-800 border-gray-200' : 'bg-black/60 text-green-400 border-green-900/50')
                  } ${msg.isError ? 'border-red-500 text-red-500' : ''}`}>
                    {msg.content || (isThinking && msg.id === messages[messages.length-1].id ? <Loader2 size={14} className="animate-spin" /> : '')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input */}
          <div className={`p-4 border-t ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-black/40 border-green-900/30'}`}>
            <div className={`flex items-center space-x-2 p-2 rounded border transition-all ${
              isLight 
                ? 'bg-white border-gray-300 focus-within:border-blue-400' 
                : 'bg-black/60 border-green-900/50 focus-within:border-green-500'
            }`}>
              <ChevronRight size={18} className={isLight ? 'text-blue-500' : 'text-green-500'} />
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Message à AI_CHAT_Z..."
                disabled={isThinking}
                className="flex-1 bg-transparent border-none outline-none text-sm font-mono"
              />
              <button 
                onClick={handleSend}
                disabled={isThinking || !input.trim()}
                className={`p-1 transition-colors ${
                  isThinking || !input.trim() 
                    ? 'opacity-30' 
                    : (isLight ? 'text-blue-600 hover:text-blue-800' : 'text-green-500 hover:text-green-300')
                }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
        
        <div className={`p-2 text-[10px] text-center font-mono flex items-center justify-center space-x-2 ${
          isLight ? 'bg-gray-50 text-gray-400' : 'bg-black text-green-900'
        }`}>
          <span className="animate-pulse">●</span>
          <span className="tracking-widest uppercase">
            MODULE EXTERNE AI-CHAT-UI CHARGÉ // PROTOCOLE Z // {new Date().toLocaleTimeString()}
          </span>
          <span className="animate-pulse">●</span>
        </div>
      </div>
    </div>
  );
};

export default AiChatZ;
