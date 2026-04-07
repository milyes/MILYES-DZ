import React, { useState, KeyboardEvent, useRef, useEffect, ChangeEvent } from 'react';
import { Send, ChevronRight, Paperclip, X, Mic, MicOff, Terminal, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Theme, Attachment } from '../types';

interface InputConsoleProps {
  onSendMessage: (message: string, attachments?: Attachment[]) => void;
  onOpenAiChatZ?: () => void;
  disabled: boolean;
  theme: Theme;
}

// Add TypeScript definitions for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const InputConsole: React.FC<InputConsoleProps> = ({ onSendMessage, onOpenAiChatZ, disabled, theme }) => {
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const isLight = theme === 'light';

  // Check support and initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      setSpeechSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'fr-FR';

      recognitionRef.current.onstart = () => {
        setSpeechError(null);
      };

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Erreur reconnaissance vocale:", event.error);
        setIsListening(false);
        
        switch (event.error) {
          case 'not-allowed':
            setSpeechError("ACCÈS MICRO REFUSÉ : Veuillez autoriser l'accès dans les paramètres de votre navigateur.");
            break;
          case 'no-speech':
            setSpeechError("AUCUNE PAROLE DÉTECTÉE : Le système n'a capté aucun signal vocal.");
            break;
          case 'audio-capture':
            setSpeechError("ERREUR CAPTURE : Aucun matériel de capture audio (micro) n'a été détecté.");
            break;
          case 'network':
            setSpeechError("ERREUR RÉSEAU : Problème de communication avec le service de reconnaissance.");
            break;
          case 'aborted':
            // Don't show error if user manually stopped it
            break;
          default:
            setSpeechError(`ERREUR SYSTÈME [${event.error.toUpperCase()}] : Échec de la reconnaissance vocale.`);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Auto-focus input
  useEffect(() => {
    if (!disabled && !isListening) {
      inputRef.current?.focus();
    }
  }, [disabled, isListening]);

  const handleSubmit = () => {
    if ((input.trim() || attachment) && !disabled) {
      onSendMessage(input.trim(), attachment ? [attachment] : undefined);
      setInput('');
      setAttachment(null);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setAttachment({
          mimeType: file.type,
          data: base64Data
        });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleVoice = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        setSpeechError(null);
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Impossible de démarrer la reconnaissance vocale", e);
      }
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isListening) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled || isListening) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setAttachment({
          mimeType: file.type,
          data: base64Data
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`border-t p-4 relative z-20 transition-all duration-300 ${
        isLight ? 'border-gray-300 bg-gray-100' : 'border-green-800 bg-black/90'
      } ${isDragging ? (isLight ? 'bg-blue-50 ring-2 ring-blue-400 ring-inset' : 'bg-green-900/10 ring-2 ring-green-500 ring-inset') : ''}`}
    >
      
      {/* Terminal Command Suggestions (Above Input) */}
      <AnimatePresence>
        {input.startsWith('//') && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`mb-3 p-3 rounded border shadow-lg ${
              isLight ? 'bg-white border-gray-200' : 'bg-black/80 border-green-900/50'
            }`}
          >
            <div className={`text-[9px] font-mono mb-2 flex items-center space-x-2 uppercase tracking-widest ${
              isLight ? 'text-gray-400' : 'text-green-900'
            }`}>
              <Terminal size={10} />
              <span>Commandes Disponibles</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['ls', 'cd', 'cat', 'pwd', 'help', 'clear', 'aichatz'].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => {
                    setInput(`//${cmd} `);
                    inputRef.current?.focus();
                  }}
                  className={`px-3 py-1.5 rounded font-mono text-[10px] transition-all border flex items-center space-x-2 group ${
                    isLight 
                      ? 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-blue-600 hover:border-blue-700 hover:text-white' 
                      : 'bg-green-950/20 border-green-900/50 text-green-700 hover:bg-green-500 hover:border-green-400 hover:text-black'
                  }`}
                >
                  <span className={`opacity-40 group-hover:opacity-100`}>//</span>
                  <span className="font-bold">{cmd}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attachment Preview */}
      <AnimatePresence>
        {attachment && (
          <motion.div 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 8 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className={`overflow-hidden`}
          >
            <div className={`p-2 rounded flex items-center justify-between border shadow-sm ${
              isLight ? 'bg-white border-gray-200' : 'bg-green-950/30 border-green-900/50'
            }`}>
              <div className="flex items-center space-x-3 overflow-hidden">
                <div className="relative group">
                  <div 
                    className="h-12 w-12 bg-cover bg-center rounded border border-gray-200" 
                    style={{ backgroundImage: `url(data:${attachment.mimeType};base64,${attachment.data})` }} 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                    <X size={14} className="text-white cursor-pointer" onClick={removeAttachment} />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${isLight ? 'text-gray-400' : 'text-green-900'}`}>Fichier Joint</span>
                  <span className={`text-xs font-mono truncate max-w-[200px] ${isLight ? 'text-gray-700' : 'text-green-400'}`}>
                    IMAGE_DATA_{attachment.data.substring(0, 8)}...
                  </span>
                </div>
              </div>
              <button 
                onClick={removeAttachment} 
                className={`p-1.5 rounded-full transition-colors ${
                  isLight ? 'text-gray-400 hover:bg-red-50 hover:text-red-500' : 'text-green-900 hover:bg-red-900/20 hover:text-red-400'
                }`}
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`flex items-center space-x-2 border p-2 rounded-sm focus-within:shadow-[0_0_10px_rgba(0,255,65,0.3)] transition-all ${
        isLight 
          ? `border-gray-300 bg-white focus-within:border-blue-400 ${isListening ? 'border-red-400 shadow-[0_0_10px_rgba(239,68,68,0.3)]' : ''}`
          : `border-green-700/50 bg-green-950/10 focus-within:border-green-500 ${isListening ? 'border-green-400 shadow-[0_0_10px_rgba(0,255,65,0.5)]' : ''}`
      }`}>
        <div className={`${isLight ? 'text-blue-600' : 'text-green-500'} animate-pulse`}>
          <ChevronRight size={20} />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isListening}
          autoComplete="off"
          spellCheck="false"
          className={`flex-1 bg-transparent border-none outline-none font-mono disabled:opacity-50 ${
            isLight ? 'text-gray-900 placeholder-gray-400' : 'text-green-400 placeholder-green-800'
          }`}
          placeholder={
            isListening 
              ? "ÉCOUTE EN COURS..." 
              : disabled 
                ? "SYSTÈME OCCUPÉ..." 
                : "ENTREZ COMMANDE OU REQUÊTE..."
          }
        />

        {/* Upload Button */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          className="hidden" 
          accept="image/*" 
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isListening}
          className={`transition-colors ${isLight ? 'text-gray-400 hover:text-blue-600' : 'text-green-700 hover:text-green-400'}`}
          title="Joindre une image"
        >
          <Paperclip size={18} />
        </button>

        {/* Voice Button */}
        {speechSupported && (
          <button
            onClick={toggleVoice}
            disabled={disabled}
            className={`transition-all duration-300 ${
              isListening 
                ? (isLight ? 'text-red-500 animate-pulse scale-110' : 'text-green-300 animate-pulse scale-110 shadow-green-500') 
                : (isLight ? 'text-gray-400 hover:text-blue-600' : 'text-green-700 hover:text-green-400')
            }`}
            title={isListening ? "Arrêter l'écoute" : "Commande vocale"}
          >
            {isListening ? <Mic size={18} /> : <MicOff size={18} />}
          </button>
        )}

        <button
          onClick={handleSubmit}
          disabled={disabled || (!input.trim() && !attachment)}
          className={`transition-colors disabled:opacity-30 ${isLight ? 'text-blue-600 hover:text-blue-800' : 'text-green-600 hover:text-green-400'}`}
          title="Envoyer"
        >
          <Send size={18} />
        </button>

        {onOpenAiChatZ && (
          <button
            onClick={onOpenAiChatZ}
            disabled={disabled}
            className={`p-1 rounded-sm transition-all border ${
              isLight 
                ? 'border-blue-200 text-blue-500 hover:bg-blue-50 hover:border-blue-400' 
                : 'border-green-900/50 text-green-500 hover:bg-green-900/20 hover:border-green-500 shadow-[0_0_5px_rgba(34,197,94,0.2)]'
            }`}
            title="Ouvrir AI_CHAT_Z"
          >
            <Cpu size={18} />
          </button>
        )}
      </div>

      {/* Speech Error Message */}
      <AnimatePresence>
        {speechError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`mt-2 text-[10px] font-mono p-2 rounded border ${
              isLight 
                ? 'bg-red-50 border-red-200 text-red-600' 
                : 'bg-red-900/20 border-red-900/50 text-red-400'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="animate-pulse font-bold">!</span>
                <span className="uppercase tracking-tight">{speechError}</span>
              </div>
              <div className="flex items-center space-x-3">
                {(speechError.includes('AUCUNE PAROLE') || speechError.includes('RÉSEAU')) && (
                  <button 
                    onClick={() => {
                      setSpeechError(null);
                      toggleVoice();
                    }}
                    className={`underline hover:no-underline font-bold ${isLight ? 'text-red-700' : 'text-red-300'}`}
                  >
                    RÉESSAYER
                  </button>
                )}
                <button onClick={() => setSpeechError(null)} className="hover:opacity-70">
                  <X size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`text-[10px] mt-1 flex justify-between ${isLight ? 'text-gray-500' : 'text-green-900'}`}>
        <span>MODE: {isListening ? 'VOCAL ACTIF' : 'INTERACTIF'}</span>
        <span>ENCRYPTION: AES-256</span>
      </div>
    </div>
  );
};

export default InputConsole;