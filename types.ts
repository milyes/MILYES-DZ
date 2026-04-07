export interface Skill {
  name: string;
  level: number; // 0-100
  category: 'infra' | 'security' | 'stack' | 'target';
}

export interface ProfileData {
  name: string;
  title: string;
  score: number;
  skills: Skill[];
  experience: string[];
  certifications: string[];
}

export enum MessageRole {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
  AI = 'AI'
}

export interface Attachment {
  mimeType: string;
  data: string; // Base64 string
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isError?: boolean;
  attachments?: Attachment[];
}

export interface SystemMetrics {
  cpu: number;
  neural: number;
  integrity: number;
  packets: number;
}

export enum ConnectionStatus {
  SECURE = 'SÉCURISÉ',
  WARNING = 'ATTENTION',
  CRITICAL = 'CRITIQUE',
  OFFLINE = 'HORS LIGNE'
}

export type Theme = 'dark' | 'light';

export interface Command {
  id: string;
  name: string;
  description: string;
  shortcut?: string;
  action: () => void;
  category: string;
}
