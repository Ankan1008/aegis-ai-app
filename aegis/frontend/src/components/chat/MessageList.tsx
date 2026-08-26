import { useEffect, useRef } from "react";
import type { ConversationDetail } from "../../types";
import { MessageEntry } from "./MessageEntry";

interface MessageListProps {
  conversation: ConversationDetail;
  streamingText: string | null;
  isStreaming: boolean;
  onEditMessage: (messageId: string, content: string) => void;
  onRegenerate: () => void;
}

export function MessageList({
  conversation,
  streamingText,
  isStreaming,
  onEditMessage,
  onRegenerate,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastAssistantIndex = [...conversation.messages].map((m) => m.role).lastIndexOf("assistant");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conversation.messages.length, streamingText]);

  return (
    <div className="scrollbar-thin flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        {conversation.messages.map((message, index) => (
          <MessageEntry
            key={message.id}
            message={message}
            canEdit={message.role === "user" && !isStreaming}
            canRegenerate={message.role === "assistant" && index === lastAssistantIndex && !isStreaming}
            onEdit={(content) => onEditMessage(message.id, content)}
            onRegenerate={onRegenerate}
          />
        ))}

        {streamingText !== null && (
          <div className="border-l-2 border-slate pl-4">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-widest2 text-slate">Aegis</span>
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brass" />
            </div>
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-bone">
              {streamingText}
              <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-brass" />
            </p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
