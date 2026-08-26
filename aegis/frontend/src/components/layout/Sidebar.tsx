import { useEffect, useState } from "react";
import { useChatStore } from "../../store/chatStore";
import { useAuthStore } from "../../store/authStore";
import { ConversationItem } from "./ConversationItem";
import { IconButton } from "../ui/IconButton";
import { ShieldMark } from "../icons/ShieldMark";
import { PlusIcon, SearchIcon, SettingsIcon, LogoutIcon, ArchiveIcon } from "../icons/Icons";

interface SidebarProps {
  onOpenSettings: () => void;
}

export function Sidebar({ onOpenSettings }: SidebarProps) {
  const {
    conversations,
    activeConversation,
    showArchived,
    isLoadingConversations,
    loadConversations,
    setSearchQuery,
    setShowArchived,
    newConversation,
    selectConversation,
    renameConversation,
    togglePin,
    toggleArchive,
    removeConversation,
  } = useChatStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    const timeout = setTimeout(() => setSearchQuery(searchInput), 250);
    return () => clearTimeout(timeout);
  }, [searchInput, setSearchQuery]);

  function handleDelete(id: string, title: string) {
    if (window.confirm(`Delete "${title}"? This can't be undone.`)) {
      void removeConversation(id);
    }
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-line bg-ink-900">
      <div className="flex items-center gap-2 px-4 pb-3 pt-4">
        <ShieldMark className="h-5 w-5 text-brass" />
        <span className="font-display text-[17px] text-bone">Aegis</span>
      </div>

      <div className="px-3 pb-3">
        <button
          onClick={() => void newConversation()}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-ink-800 text-sm font-medium text-bone transition-colors hover:border-brass/50 hover:bg-ink-700"
        >
          <PlusIcon />
          New chat
        </button>
      </div>

      <div className="px-3 pb-2">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-line bg-ink-950 px-3">
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-slate-dim" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search conversations"
            className="min-w-0 flex-1 bg-transparent text-sm text-bone placeholder:text-slate-dim outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-between px-3.5 pb-1 pt-1">
        <span className="font-mono text-[11px] uppercase tracking-widest2 text-slate-dim">
          {showArchived ? "Archived" : "Recent"}
        </span>
        <IconButton
          label={showArchived ? "Show recent" : "Show archived"}
          active={showArchived}
          onClick={() => setShowArchived(!showArchived)}
        >
          <ArchiveIcon />
        </IconButton>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto px-2 py-1">
        {isLoadingConversations && conversations.length === 0 ? (
          <p className="px-2.5 py-2 text-sm text-slate-dim">Loading…</p>
        ) : conversations.length === 0 ? (
          <p className="px-2.5 py-2 text-sm text-slate-dim">
            {showArchived ? "Nothing archived yet." : "No conversations yet."}
          </p>
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={activeConversation?.id === conv.id}
              onSelect={() => void selectConversation(conv.id)}
              onRename={(title) => void renameConversation(conv.id, title)}
              onTogglePin={() => void togglePin(conv.id)}
              onToggleArchive={() => void toggleArchive(conv.id)}
              onDelete={() => handleDelete(conv.id, conv.title)}
            />
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line px-3.5 py-3">
        <span className="min-w-0 flex-1 truncate text-sm text-slate" title={user?.email}>
          {user?.email}
        </span>
        <div className="flex items-center gap-0.5">
          <IconButton label="Settings" onClick={onOpenSettings}>
            <SettingsIcon />
          </IconButton>
          <IconButton label="Log out" onClick={() => void logout()}>
            <LogoutIcon />
          </IconButton>
        </div>
      </div>
    </aside>
  );
}
