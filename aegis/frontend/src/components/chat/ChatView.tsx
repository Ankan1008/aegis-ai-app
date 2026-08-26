import { useChatStore } from "../../store/chatStore";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { EmptyState } from "./EmptyState";

export function ChatView() {
  const {
    activeConversation,
    isLoadingActive,
    isStreaming,
    streamingText,
    streamError,
    sendMessage,
    stopGeneration,
    regenerate,
    editMessage,
  } = useChatStore();

  if (isLoadingActive && !activeConversation) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-slate-dim">Loading…</p>
      </div>
    );
  }

  if (!activeConversation) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex items-center border-b border-line px-6 py-3.5">
        <h1 className="truncate font-display text-[17px] text-bone">{activeConversation.title}</h1>
        <span className="ml-3 shrink-0 font-mono text-[11px] uppercase tracking-widest2 text-slate-dim">
          {activeConversation.model}
        </span>
      </header>

      <MessageList
        conversation={activeConversation}
        streamingText={streamingText}
        isStreaming={isStreaming}
        onEditMessage={(id, content) => void editMessage(id, content)}
        onRegenerate={() => void regenerate()}
      />

      {streamError && (
        <div className="mx-6 mb-3 rounded-lg border border-rust/40 bg-rust/10 px-4 py-2.5 text-sm text-rust-bright">
          {streamError}
        </div>
      )}

      <ChatInput isStreaming={isStreaming} onSend={(content) => void sendMessage(content)} onStop={stopGeneration} />
    </div>
  );
}
