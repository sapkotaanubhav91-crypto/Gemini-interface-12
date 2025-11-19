export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export enum ModelType {
  FAST = 'gemini-2.5-flash', // Fast responses
  THINKING = 'gemini-3-pro-preview', // Complex reasoning
  IMAGE_GEN = 'imagen-4.0-generate-001',
  IMAGE_EDIT = 'gemini-2.5-flash-image' // Nano banana
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  images?: string[]; // Base64
  isThinking?: boolean;
  groundingMetadata?: GroundingChunk[];
  type?: 'text' | 'image_generated';
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}