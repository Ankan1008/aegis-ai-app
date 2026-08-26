import { KeyboardEvent, useState } from "react";
import type { Conversation } from "../../types";
import { IconButton } from "../ui/IconButton";
import { PinIcon, ArchiveIcon, TrashIcon } from "../icons/Icons";

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onTogglePin: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onRename,
  onTogglePin,
  onToggleArchive,
  onDelete,
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(conversation.title);

  function commitRename() {
    setIsEditing(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(trimmed);
    } else {
      setDraftTitle(conversation.title);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") commitRename();
    if (e.key === "Escape") {
      setDraftTitle(conversation.title);
      setIsEditing(false);
    }
  }

  return (
    <div
      className={`group relative flex items-center gap-2 rounded-lg px-2.5 py-2 transition-colors ${
        isActive ? "bg-ink-700" : "hover:bg-ink-800"
      }`}
    >
      {isEditing ? (
        <input
          autoFocus
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          onBlur={commitRename}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-sm text-bone outline-none"
        />
      ) : (
        <button
          onClick={onSelect}
          onDoubleClick={() => setIsEditing(true)}
          className="min-w-0 flex-1 truncate text-left text-sm text-bone"
          title={conversation.title}
        >
          {conversation.is_pinned && (
            <span className="mr-1.5 inline-block text-brass">
              <PinIcon className="inline h-3 w-3" />
            </span>
          )}
          {conversation.title}
        </button>
      )}

      <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
        <IconButton label={conversation.is_pinned ? "Unpin" : "Pin"} active={conversation.is_pinned} onClick={onTogglePin}>
          <PinIcon />
        </IconButton>
        <IconButton label={conversation.is_archived ? "Unarchive" : "Archive"} onClick={onToggleArchive}>
          <ArchiveIcon />
        </IconButton>
        <IconButton label="Delete" onClick={onDelete}>
          <TrashIcon />
        </IconButton>
      </div>
    </div>
  );
}
