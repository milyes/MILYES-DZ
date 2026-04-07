import { useState, useCallback } from 'react';

interface FileNode {
  type: 'file' | 'dir';
  content?: string;
  children?: Record<string, FileNode>;
}

const INITIAL_FS: Record<string, FileNode> = {
  '/': {
    type: 'dir',
    children: {
      'home': {
        type: 'dir',
        children: {
          'neo_dz': {
            type: 'dir',
            children: {
              'readme.txt': { type: 'file', content: 'MILYES_IA v9 // NEO_DZ SYSTEM\nPROPRIÉTAIRE: MOHAMMED ILYES ZOUBIROU\nSTATUT: SÉCURISÉ' },
              'identity.key': { type: 'file', content: 'SHA256: 8f92b... [ENCRYPTED]' },
              'secret_vault': {
                type: 'dir',
                children: {
                  'passwords.enc': { type: 'file', content: 'U2FsdGVkX1+... [AES-256]' },
                  'targets.txt': { type: 'file', content: '1. 192.168.1.1\n2. 10.0.0.5\n3. [REDACTED]' }
                }
              },
              'logs': {
                type: 'dir',
                children: {
                  'sys_init.log': { type: 'file', content: '[2026-03-23] Initialisation du noyau...\n[2026-03-23] Modules neuronaux chargés.\n[2026-03-23] Connexion sécurisée établie.' },
                  'security.audit': { type: 'file', content: 'Aucune intrusion détectée.\nIntégrité du système: 100%' }
                }
              }
            }
          }
        }
      },
      'bin': {
        type: 'dir',
        children: {
          'ls': { type: 'file', content: 'Binary executable: list directory contents' },
          'cd': { type: 'file', content: 'Binary executable: change working directory' },
          'cat': { type: 'file', content: 'Binary executable: concatenate files and print on the standard output' },
          'pwd': { type: 'file', content: 'Binary executable: print name of current/working directory' }
        }
      },
      'etc': {
        type: 'dir',
        children: {
          'config.sys': { type: 'file', content: 'THEME=NEO_DZ\nENCRYPTION=AES-256\nAI_CORE=GEMINI-3\nSOUVERAINETÉ=TOTALE' },
          'hosts': { type: 'file', content: '127.0.0.1 localhost\n::1 localhost\n0.0.0.0 milyes.ia' }
        }
      }
    }
  }
};

export const useTerminal = () => {
  const [currentPath, setCurrentPath] = useState<string[]>(['/']);
  const [fs] = useState<Record<string, FileNode>>(INITIAL_FS);

  const getDir = (path: string[]): FileNode | null => {
    let current: FileNode | undefined = fs['/'];
    for (let i = 1; i < path.length; i++) {
      if (!current || current.type !== 'dir' || !current.children) return null;
      current = current.children[path[i]];
    }
    return current || null;
  };

  const resolvePath = (pathStr: string): string[] | null => {
    if (!pathStr) return currentPath;
    
    let parts = pathStr.split('/').filter(p => p !== '');
    let newPath: string[];

    if (pathStr.startsWith('/')) {
      newPath = ['/', ...parts];
    } else {
      newPath = [...currentPath];
      for (const part of parts) {
        if (part === '..') {
          if (newPath.length > 1) newPath.pop();
        } else if (part !== '.') {
          newPath.push(part);
        }
      }
    }

    // Validate path
    let current: FileNode | undefined = fs['/'];
    for (let i = 1; i < newPath.length; i++) {
      if (!current || current.type !== 'dir' || !current.children || !current.children[newPath[i]]) {
        return null;
      }
      current = current.children[newPath[i]];
    }

    return newPath;
  };

  const executeCommand = useCallback((cmdLine: string): string => {
    const parts = cmdLine.trim().split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case 'ls': {
        const targetPath = args[0] ? resolvePath(args[0]) : currentPath;
        if (!targetPath) return `ls: ${args[0]}: Aucun fichier ou dossier de ce type`;
        
        const dir = getDir(targetPath);
        if (!dir || dir.type !== 'dir' || !dir.children) return `ls: ${args[0]}: N'est pas un dossier`;
        
        const entries = Object.entries(dir.children).map(([name, node]) => {
          return node.type === 'dir' ? `${name}/` : name;
        });
        return entries.length > 0 ? entries.join('  ') : '(dossier vide)';
      }

      case 'cd': {
        if (!args[0] || args[0] === '~') {
          setCurrentPath(['/', 'home', 'neo_dz']);
          return '';
        }
        const newPath = resolvePath(args[0]);
        if (!newPath) return `cd: ${args[0]}: Aucun fichier ou dossier de ce type`;
        
        const dir = getDir(newPath);
        if (!dir || dir.type !== 'dir') return `cd: ${args[0]}: N'est pas un dossier`;
        
        setCurrentPath(newPath);
        return '';
      }

      case 'cat': {
        if (!args[0]) return 'cat: argument manquant';
        
        const pathParts = args[0].split('/');
        const fileName = pathParts.pop()!;
        const dirPathStr = pathParts.join('/');
        
        const targetDirParts = dirPathStr ? resolvePath(dirPathStr) : currentPath;
        if (!targetDirParts) return `cat: ${args[0]}: Aucun fichier ou dossier de ce type`;
        
        const dir = getDir(targetDirParts);
        if (!dir || dir.type !== 'dir' || !dir.children || !dir.children[fileName]) {
          return `cat: ${args[0]}: Aucun fichier ou dossier de ce type`;
        }
        
        const node = dir.children[fileName];
        if (node.type === 'dir') return `cat: ${args[0]}: Est un dossier`;
        
        return node.content || '';
      }

      case 'pwd': {
        return currentPath.length === 1 ? '/' : currentPath.join('/').replace('//', '/');
      }

      case 'aichatz': {
        return 'Ouverture du module AI_CHAT_Z...';
      }

      case 'help': {
        return `COMMANDES DISPONIBLES:
ls [CHEMIN]  - Lister le contenu du dossier
cd [CHEMIN]  - Changer de dossier
cat [FICHIER] - Lire le contenu d'un fichier
pwd          - Afficher le chemin actuel
aichatz      - Ouvrir le module externe AI_CHAT_Z
help         - Afficher cette aide
clear        - Effacer l'écran`;
      }

      default:
        return `bash: ${command}: commande introuvable. Tapez '//help' pour la liste des commandes.`;
    }
  }, [currentPath, fs]);

  return {
    currentPath: currentPath.length === 1 ? '/' : currentPath.join('/').replace('//', '/'),
    executeCommand
  };
};
