import { create } from "zustand";
import * as chatApi from "../api/chat";
import type { Conversation, ConversationDetail } from "../types";

interface ChatState {
  conversations: Conversation[];
  activeConversation: ConversationDetail | null;
  isLoadingConversations: boolean;
  isLoadingActive: boolean;
  isStreaming: boolean;
  streamingText: string | null;
  streamError: string | null;
  searchQuery: string;
  showArchived: boolean;
  abortController: AbortController | null;

  loadConversations: () => Promise<void>;
  setSearchQuery: (q: string) => void;
  setShowArchived: (show: boolean) => void;
  newConversation: () => Promise<void>;
  selectConversation: (id: string) => Promise<void>;
  clearActiveConversation: () => void;
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
  regenerate: () => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
  removeConversation: (id: string) => Promise<void>;
}

async function runStream(
  generator: AsyncGenerator<chatApi.StreamEvent>,
  onChunk: (text: string) => void,
  onError: (message: string) => void
): Promise<void> {
  for await (const event of generator) {
    if (event.type === "chunk" && event.text) {
      onChunk(event.text);
    } else if (event.type === "error" && event.message) {
      onError(event.message);
    }
    // "done" needs no handling of its own — the generator ending IS the
    // completion signal the caller's `finally` block reacts to.
  }
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversation: null,
  isLoadingConversations: false,
  isLoadingActive: false,
  isStreaming: false,
  streamingText: null,
  streamError: null,
  searchQuery: "",
  showArchived: false,
  abortController: null,

  loadConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const { searchQuery, showArchived } = get();
      const list = await chatApi.listConversations({
        archived: showArchived,
        search: searchQuery || undefined,
      });
      set({ conversations: list, isLoadingConversations: false });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  setSearchQuery: (q) => {
    set({ searchQuery: q });
    void get().loadConversations();
  },

  setShowArchived: (show) => {
    set({ showArchived: show, activeConversation: null });
    void get().loadConversations();
  },

  newConversation: async () => {
    const conv = await chatApi.createConversation();
    set((state) => ({ conversations: [conv, ...state.conversations] }));
    await get().selectConversation(conv.id);
  },

  selectConversation: async (id) => {
    set({ isLoadingActive: true, streamError: null, streamingText: null });
    try {
      const detail = await chatApi.getConversation(id);
      set({ activeConversation: detail, isLoadingActive: false });
    } catch {
      set({ isLoadingActive: false });
    }
  },

  clearActiveConversation: () =>
    set({ activeConversation: null, streamingText: null, streamError: null }),

  sendMessage: async (content) => {
    const { activeConversation } = get();
    if (!activeConversation || get().isStreaming) return;

    // Optimistic: show the user's own message immediately, no round trip
    // needed to know what they just typed.
    set((state) =>
      state.activeConversation
        ? {
            activeConversation: {
              ...state.activeConversation,
              messages: [
                ...state.activeConversation.messages,
                {
                  id: `temp-${Date.now()}`,
                  role: "user" as const,
                  content,
                  created_at: new Date().toISOString(),
                },
              ],
            },
          }
        : state
    );

    const controller = new AbortController();
    set({ isStreaming: true, streamingText: "", streamError: null, abortController: controller });

    try {
      await runStream(
        chatApi.streamSendMessage(activeConversation.id, content, [], controller.signal),
        (chunk) => set((state) => ({ streamingText: (state.streamingText ?? "") + chunk })),
        (message) => set({ streamError: message })
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        set({ streamError: err instanceof Error ? err.message : "Connection lost." });
      }
    } finally {
      set({ isStreaming: false, streamingText: null, abortController: null });
      // Refetch for the authoritative message list — real IDs, any
      // server-inserted tool-result messages, the actual persisted reply.
      await get().selectConversation(activeConversation.id);
      await get().loadConversations(); // list order may change (touch() bumps updated_at)
    }
  },

  stopGeneration: () => {
    get().abortController?.abort();
  },

  regenerate: async () => {
    const { activeConversation } = get();
    if (!activeConversation || get().isStreaming) return;

    const controller = new AbortController();
    set({ isStreaming: true, streamingText: "", streamError: null, abortController: controller });

    try {
      await runStream(
        chatApi.streamRegenerate(activeConversation.id, controller.signal),
        (chunk) => set((state) => ({ streamingText: (state.streamingText ?? "") + chunk })),
        (message) => set({ streamError: message })
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        set({ streamError: err instanceof Error ? err.message : "Connection lost." });
      }
    } finally {
      set({ isStreaming: false, streamingText: null, abortController: null });
      await get().selectConversation(activeConversation.id);
    }
  },

  editMessage: async (messageId, content) => {
    const { activeConversation } = get();
    if (!activeConversation || get().isStreaming) return;

    const controller = new AbortController();
    set({ isStreaming: true, streamingText: "", streamError: null, abortController: controller });

    try {
      await runStream(
        chatApi.streamEditMessage(activeConversation.id, messageId, content, controller.signal),
        (chunk) => set((state) => ({ streamingText: (state.streamingText ?? "") + chunk })),
        (message) => set({ streamError: message })
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        set({ streamError: err instanceof Error ? err.message : "Connection lost." });
      }
    } finally {
      set({ isStreaming: false, streamingText: null, abortController: null });
      await get().selectConversation(activeConversation.id);
    }
  },

  renameConversation: async (id, title) => {
    const updated = await chatApi.updateConversation(id, { title });
    set((state) => ({
      conversations: state.conversations.map((c) => (c.id === id ? updated : c)),
      activeConversation:
        state.activeConversation?.id === id
          ? { ...state.activeConversation, ...updated }
          : state.activeConversation,
    }));
  },

  togglePin: async (id) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (!conv) return;
    const updated = await chatApi.updateConversation(id, { is_pinned: !conv.is_pinned });
    set((state) => ({ conversations: state.conversations.map((c) => (c.id === id ? updated : c)) }));
  },

  toggleArchive: async (id) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (!conv) return;
    await chatApi.updateConversation(id, { is_archived: !conv.is_archived });
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
      activeConversation: state.activeConversation?.id === id ? null : state.activeConversation,
    }));
  },

  removeConversation: async (id) => {
    await chatApi.deleteConversation(id);
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== id),
      activeConversation: state.activeConversation?.id === id ? null : state.activeConversation,
    }));
  },
}));
