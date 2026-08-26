import { useState } from "react";
import type { Message } from "../../types";
import { IconButton } from "../ui/IconButton";
import { CopyIcon, CheckIcon, EditIcon, RegenerateIcon } from "../icons/Icons";

interface MessageEntryProps {
  message: Message;
  canEdit: boolean;
  canRegenerate: boolean;
  onEdit: (content: string) => void;
  onRegenerate: () => void;
}

const roleLabel: Record<Message["role"], string> = {
  user: "You",
  assistant: "Aegis",
  system: "Tool",
};

const roleAccent: Record<Message["role"], string> = {
  user: "border-brass text-brass",
  assistant: "border-slate text-slate",
  system: "border-line text-slate-dim",
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function MessageEntry({ message, canEdit, canRegenerate, onEdit, onRegenerate }: MessageEntryProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard access denied — silently do nothing rather than error
    }
  }

  function commitEdit() {
    const trimmed = draft.trim();
    setIsEditing(false);
    if (trimmed && trimmed !== message.content) {
      onEdit(trimmed);
    } else {
      setDraft(message.content);
    }
  }

  const isSystem = message.role === "system";

  return (
    <div className={`group border-l-2 pl-4 ${roleAccent[message.role]}`}>
      <div className="mb-1.5 flex items-center gap-2">
        <span className={`font-mono text-[11px] uppercase tracking-widest2 ${roleAccent[message.role]}`}>
          {roleLabel[message.role]}
        </span>
        <span className="font-mono text-[11px] text-slate-dim">{formatTime(message.created_at)}</span>

        <div className="ml-1 hidden items-center gap-0.5 group-hover:flex">
          <IconButton label="Copy" onClick={handleCopy}>
            {copied ? <CheckIcon /> : <CopyIcon />}
          </IconButton>
          {canEdit && (
            <IconButton label="Edit" onClick={() => setIsEditing(true)}>
              <EditIcon />
            </IconButton>
          )}
          {canRegenerate && (
            <IconButton label="Regenerate" onClick={onRegenerate}>
              <RegenerateIcon />
            </IconButton>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-2">
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={Math.min(10, Math.max(2, draft.split("\n").length))}
            className="w-full resize-none rounded-lg border border-brass/50 bg-ink-950 p-3 text-[15px] leading-relaxed text-bone outline-none"
          />
          <div className="flex gap-2 text-xs">
            <button onClick={commitEdit} className="text-brass hover:text-brass-bright">
              Save &amp; regenerate
            </button>
            <button
              onClick={() => {
                setDraft(message.content);
                setIsEditing(false);
              }}
              className="text-slate hover:text-bone"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p
          className={`whitespace-pre-wrap text-[15px] leading-relaxed ${
            isSystem ? "font-mono text-[13px] text-slate" : "text-bone"
          }`}
        >
          {message.content}
        </p>
      )}
    </div>
  );
}
