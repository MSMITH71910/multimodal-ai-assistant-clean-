export type AIProvider = 'openai' | 'anthropic';

export interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  imageUrl?: string;
  isVoice?: boolean;
  provider?: AIProvider;
}

export interface VoiceRecorderProps {
  onVoiceMessage: (audioBlob: Blob) => void;
  disabled?: boolean;
}

export interface ImageUploaderProps {
  onImageMessage: (imageFile: File, prompt?: string) => void;
  disabled?: boolean;
  pendingAction?: {action: string, prompt: string} | null;
}

export interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
}

export interface HeaderProps {
  currentProvider: AIProvider;
  onProviderChange: (provider: AIProvider) => void;
  onClearMessages: () => void;
}