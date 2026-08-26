import { ShieldMark } from "../icons/ShieldMark";
import { useChatStore } from "../../store/chatStore";

export function EmptyState() {
  const newConversation = useChatStore((s) => s.newConversation);

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-6">
      <ShieldMark className="mb-5 h-16 w-16 text-ink-700" />
      <h2 className="font-display text-xl text-bone">Nothing open right now</h2>
      <p className="mt-2 max-w-sm text-center text-sm text-slate">
        Start a new conversation, or pick one up from the list on the left.
      </p>
      <button
        onClick={() => void newConversation()}
        className="mt-5 rounded-lg border border-line bg-ink-800 px-4 py-2 text-sm font-medium text-bone hover:border-brass/50 hover:bg-ink-700"
      >
        New chat
      </button>
    </div>
  );
}
