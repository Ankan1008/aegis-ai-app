import { KeyboardEvent, useRef, useState } from "react";
import { IconButton } from "../ui/IconButton";
import { SendIcon, StopIcon } from "../icons/Icons";

interface ChatInputProps {
  isStreaming: boolean;
  onSend: (content: string) => void;
  onStop: () => void;
}

export function ChatInput({ isStreaming, onSend, onStop }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function resize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }

  function handleSend() {
    const trimmed = value.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setValue("");
    requestAnimationFrame(resize);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="border-t border-line bg-ink-900 px-6 py-4">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-xl border border-line bg-ink-950 px-3 py-2 focus-within:border-brass/60">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            resize();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message Aegis… (try /calc, /search, /time, /convert)"
          rows={1}
          className="max-h-60 min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-[15px] text-bone placeholder:text-slate-dim outline-none"
        />
        {isStreaming ? (
          <IconButton label="Stop generating" onClick={onStop} tone="danger" size="md">
            <StopIcon />
          </IconButton>
        ) : (
          <IconButton label="Send" onClick={handleSend} disabled={!value.trim()} tone="brass" size="md">
            <SendIcon />
          </IconButton>
        )}
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-center text-xs text-slate-dim">
        Enter to send · Shift + Enter for a new line
      </p>
    </div>
  );
}
