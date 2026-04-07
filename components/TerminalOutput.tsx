import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, MessageRole, Theme } from '../types';
import { Terminal, Cpu, ShieldCheck, Copy, Check } from 'lucide-react';
import { Virtuoso } from 'react-virtuoso';

interface TerminalOutputProps {
  messages: Message[];
  isThinking: boolean;
  theme: Theme;
}

const TerminalOutput: React.FC<TerminalOutputProps> = ({ messages, isThinking, theme }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = useCallback(async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  }, []);

  const isLight = theme === 'light';

  const renderMessage = (index: number, msg: Message) => {
    return (
      <motion.div 
        key={msg.id} 
        initial={{ opacity: 0, x: msg.role === MessageRole.USER ? 20 : -20, y: 10 }}
        animate={{ 
          opacity: 1, 
          x: 0, 
          y: 0,
          transition: { duration: 0.3, ease: "easeOut" }
        }}
        className={`group flex flex-col mb-4 ${msg.role === MessageRole.USER ? 'items-end' : 'items-start'}`}
      >
        <div className={`flex items-center space-x-2 text-xs mb-1 ${
          msg.role === MessageRole.USER 
            ? (isLight ? 'text-blue-600' : 'text-cyan-500') 
            : (isLight ? 'text-green-700' : 'text-green-600')
        }`}>
          {msg.role === MessageRole.USER ? (
            <>
              <span>OPÉRATEUR</span>
              <Terminal size={12} />
            </>
          ) : (
            <>
              <Cpu size={12} />
              <span>MILYES_IA v9</span>
            </>
          )}
          <span className="opacity-50">[{msg.timestamp.toLocaleTimeString()}]</span>
        </div>
        
        <motion.div 
          initial={{ scale: 0.98 }}
          animate={{ 
            scale: 1,
            boxShadow: isLight 
              ? ["0px 0px 0px rgba(59, 130, 246, 0)", "0px 0px 15px rgba(59, 130, 246, 0.2)", "0px 0px 0px rgba(59, 130, 246, 0)"]
              : ["0px 0px 0px rgba(34, 197, 94, 0)", "0px 0px 20px rgba(34, 197, 94, 0.4)", "0px 0px 0px rgba(34, 197, 94, 0)"],
          }}
          transition={{ duration: 0.6 }}
          className={`relative max-w-[90%] md:max-w-[80%] p-3 rounded-sm border transition-all ${
            msg.role === MessageRole.USER 
              ? (isLight 
                  ? 'border-blue-200 bg-blue-50 text-blue-900' 
                  : 'border-cyan-900 bg-cyan-950/30 text-cyan-100')
              : msg.isError 
                ? (isLight 
                    ? 'border-red-200 bg-red-50 text-red-900' 
                    : 'border-red-900 bg-red-950/30 text-red-400')
                : (isLight 
                    ? 'border-gray-300 bg-white shadow-sm text-gray-800' 
                    : 'border-green-900 bg-green-950/30 text-green-100')
          }`}
        >
          {msg.attachments && msg.attachments.length > 0 && (
            <div className="mb-2 space-y-2">
              {msg.attachments.map((att, idx) => (
                <img 
                  key={idx} 
                  src={`data:${att.mimeType};base64,${att.data}`} 
                  alt="Attachment" 
                  className="max-w-full h-auto rounded border border-current opacity-80 hover:opacity-100 transition-opacity"
                />
              ))}
            </div>
          )}
          <pre className="whitespace-pre-wrap font-inherit">{msg.content}</pre>
          
          {/* Copy Button */}
          <button
            onClick={() => handleCopy(msg.content, msg.id)}
            className={`absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
              isLight ? 'hover:bg-gray-200 text-gray-500' : 'hover:bg-green-900/50 text-green-400'
            }`}
            title="Copier le contenu"
          >
            {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className={`flex-1 font-mono text-sm md:text-base relative z-10 ${isLight ? 'text-gray-800' : 'text-green-500'}`}>
      <Virtuoso
        style={{ height: '100%' }}
        data={messages}
        followOutput="smooth"
        initialTopMostItemIndex={messages.length - 1}
        itemContent={renderMessage}
        components={{
          Header: () => (
            <div className="pt-4 px-4">
              {messages.length === 0 && (
                <div className={`opacity-50 flex flex-col items-center justify-center h-[60vh] space-y-4 ${isLight ? 'text-gray-500' : 'text-green-800'}`}>
                  <ShieldCheck size={64} />
                  <p>INITIALISATION DE LA SÉQUENCE NEO_DZ...</p>
                  <p>EN ATTENTE D'INSTRUCTIONS UTILISATEUR.</p>
                </div>
              )}
            </div>
          ),
          Footer: () => (
            <div className="pb-4 px-4">
              {isThinking && (
                <div className={`flex items-start space-x-2 animate-pulse ${isLight ? 'text-green-600' : 'text-green-500'}`}>
                  <Cpu size={16} className="mt-1" />
                  <span className="typing-indicator uppercase">Traitement Neural en cours...</span>
                </div>
              )}
            </div>
          )
        }}
        className={`scrollbar-thin ${isLight ? 'scrollbar-thumb-gray-300' : 'scrollbar-thumb-green-900'}`}
      />
    </div>
  );
};

export default TerminalOutput;
