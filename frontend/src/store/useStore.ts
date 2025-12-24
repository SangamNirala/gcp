import { create } from 'zustand';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

interface AppState {
  // Session
  currentSessionId: string | null;
  currentTopicId: string | null;
  currentTopicName: string | null;
  
  // Messages
  messages: Message[];
  
  // Knowledge level
  knowledgeLevel: number;
  levelCategory: 'beginner' | 'intermediate' | 'advanced';
  
  // UI
  isLoading: boolean;
  
  // Actions
  setSession: (sessionId: string, topicId: string, topicName: string) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  updateKnowledgeLevel: (level: number, category: 'beginner' | 'intermediate' | 'advanced') => void;
  setLoading: (loading: boolean) => void;
  clearSession: () => void;
}

export const useStore = create<AppState>((set) => ({
  currentSessionId: null,
  currentTopicId: null,
  currentTopicName: null,
  messages: [],
  knowledgeLevel: 0,
  levelCategory: 'beginner',
  isLoading: false,
  
  setSession: (sessionId, topicId, topicName) =>
    set({ currentSessionId: sessionId, currentTopicId: topicId, currentTopicName: topicName }),
  
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  
  setMessages: (messages) => set({ messages }),
  
  updateKnowledgeLevel: (level, category) =>
    set({ knowledgeLevel: level, levelCategory: category }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  clearSession: () =>
    set({
      currentSessionId: null,
      currentTopicId: null,
      currentTopicName: null,
      messages: [],
    }),
}));
