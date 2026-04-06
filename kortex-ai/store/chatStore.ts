import { create } from 'zustand';
import { getAIResponse, type AIMessage } from '@/lib/ai';
import { supabase } from '@/lib/supabase';

interface ChatState {
  messages: AIMessage[];
  isTyping: boolean;
  materialId: string | null;
  sessionId: string | null;

  initSession: (materialId: string, userId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  addSuggestion: (text: string) => Promise<void>;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isTyping: false,
  materialId: null,
  sessionId: null,

  initSession: async (materialId, userId) => {
    // Check for existing session
    const { data: existing } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('material_id', materialId)
      .eq('user_id', userId)
      .single();

    if (existing) {
      set({
        materialId,
        sessionId: existing.id,
        messages: (existing.messages as AIMessage[]) ?? [],
      });
    } else {
      // Create new session
      const { data: newSession } = await supabase
        .from('chat_sessions')
        .insert({ material_id: materialId, user_id: userId, messages: [] })
        .select()
        .single();

      set({ materialId, sessionId: newSession?.id ?? null, messages: [] });
    }
  },

  sendMessage: async (content) => {
    const userMsg: AIMessage = { role: 'user', content, timestamp: new Date() };
    const currentMessages = [...get().messages, userMsg];
    set({ messages: currentMessages, isTyping: true });

    try {
      const response = await getAIResponse(currentMessages);
      const aiMsg: AIMessage = { role: 'assistant', content: response, timestamp: new Date() };
      const allMessages = [...currentMessages, aiMsg];
      set({ messages: allMessages, isTyping: false });

      // Persist to Supabase
      const { sessionId } = get();
      if (sessionId) {
        await supabase
          .from('chat_sessions')
          .update({ messages: allMessages, updated_at: new Date().toISOString() })
          .eq('id', sessionId);
      }
    } catch (e) {
      set({ isTyping: false });
    }
  },

  addSuggestion: async (text) => {
    await get().sendMessage(text);
  },

  clearChat: () => set({ messages: [], sessionId: null, materialId: null }),
}));
