import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
}

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  isSocketConnected: boolean;
  setIsSocketConnected: (connected: boolean) => void;
  conversations: any[];
  setConversations: (conversations: any[]) => void;
  currentConversationId: string | null;
  setCurrentConversationId: (id: string | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
      isSocketConnected: false,
      setIsSocketConnected: (connected) => set({ isSocketConnected: connected }),
      conversations: [],
      setConversations: (conversations) => set({ conversations }),
      currentConversationId: null,
      setCurrentConversationId: (id) => set({ currentConversationId: id }),
      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        set({ user: null, currentConversationId: null, conversations: [] });
      },
    }),
    {
      name: 'chatter-storage',
      partialize: (state) => ({ 
        user: state.user, 
        currentConversationId: state.currentConversationId 
      }),
    }
  )
);
