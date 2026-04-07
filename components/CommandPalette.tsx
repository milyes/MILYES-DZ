import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Command as CommandIcon, X } from 'lucide-react';
import { Command, Theme } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: Command[];
  theme: Theme;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, commands, theme }) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const categories = ['Système', 'Expérimental', 'Terminal', 'Interface', 'Session'];

  const filteredCommands = commands.filter(cmd => {
    const matchesSearch = 
      cmd.name.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description.toLowerCase().includes(search.toLowerCase()) ||
      cmd.category.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = !selectedCategory || cmd.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedCategory(null);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredCommands.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Palette Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className={`relative w-full max-w-2xl overflow-hidden border shadow-2xl ${
              theme === 'light' 
                ? 'bg-white border-gray-200 text-gray-900' 
                : 'bg-[#0a0a0a] border-green-900/50 text-green-500'
            }`}
          >
            {/* Search Input */}
            <div className={`flex items-center px-4 py-4 border-b ${
              theme === 'light' ? 'border-gray-100' : 'border-green-900/30'
            }`}>
              <Search className={`mr-3 ${theme === 'light' ? 'text-gray-400' : 'text-green-700'}`} size={20} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Tapez une commande..."
                className="flex-1 bg-transparent border-none outline-none text-lg font-mono placeholder:text-gray-500"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSelectedIndex(0);
                }}
              />
              <div className={`flex items-center gap-1 text-xs px-2 py-1 border rounded ${
                theme === 'light' ? 'bg-gray-50 border-gray-200 text-gray-400' : 'bg-black border-green-900/50 text-green-700'
              }`}>
                ESC
              </div>
            </div>

            {/* Category Filter */}
            <div className={`px-4 py-2 border-b flex items-center gap-2 overflow-x-auto scrollbar-none ${
              theme === 'light' ? 'bg-gray-50/50 border-gray-100' : 'bg-black/20 border-green-900/10'
            }`}>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedIndex(0);
                }}
                className={`px-2 py-1 rounded text-[10px] font-mono transition-colors border ${
                  !selectedCategory
                    ? theme === 'light'
                      ? 'bg-blue-600 border-blue-700 text-white'
                      : 'bg-green-500 border-green-400 text-black'
                    : theme === 'light'
                      ? 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'
                      : 'bg-black border-green-900/50 text-green-800 hover:bg-green-950/30'
                }`}
              >
                TOUTES
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedIndex(0);
                  }}
                  className={`px-2 py-1 rounded text-[10px] font-mono transition-colors border whitespace-nowrap ${
                    selectedCategory === cat
                      ? theme === 'light'
                        ? 'bg-blue-600 border-blue-700 text-white'
                        : 'bg-green-500 border-green-400 text-black'
                      : theme === 'light'
                        ? 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'
                        : 'bg-black border-green-900/50 text-green-800 hover:bg-green-950/30'
                  }`}
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Commands List */}
            <div className="max-h-[60vh] overflow-y-auto py-2">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((cmd, index) => (
                  <div
                    key={cmd.id}
                    className={`px-4 py-3 cursor-pointer flex items-center justify-between transition-colors ${
                      index === selectedIndex
                        ? theme === 'light' 
                          ? 'bg-gray-100' 
                          : 'bg-green-950/30 border-l-2 border-green-500'
                        : 'hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                    onClick={() => {
                      cmd.action();
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded ${
                        theme === 'light' ? 'bg-gray-50 text-gray-500' : 'bg-black text-green-600'
                      }`}>
                        <CommandIcon size={16} />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{cmd.name}</div>
                        <div className={`text-xs ${theme === 'light' ? 'text-gray-400' : 'text-green-800'}`}>
                          {cmd.description}
                        </div>
                      </div>
                    </div>
                    {cmd.shortcut && (
                      <div className={`text-[10px] px-1.5 py-0.5 border rounded uppercase tracking-tighter ${
                        theme === 'light' ? 'border-gray-200 text-gray-400' : 'border-green-900/50 text-green-800'
                      }`}>
                        {cmd.shortcut}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-gray-500 italic text-sm">
                  Aucune commande trouvée {selectedCategory ? `dans la catégorie "${selectedCategory}"` : ''} {search ? `pour "${search}"` : ''}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={`px-4 py-2 border-t text-[10px] flex justify-between items-center ${
              theme === 'light' ? 'bg-gray-50 border-gray-100 text-gray-400' : 'bg-black/40 border-green-900/30 text-green-900'
            }`}>
              <div className="flex gap-4">
                <span><span className="font-bold">↑↓</span> Naviguer</span>
                <span><span className="font-bold">ENTER</span> Exécuter</span>
              </div>
              <div>MILYES_IA v9</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
