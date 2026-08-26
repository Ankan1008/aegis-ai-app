import { useEffect, useState } from "react";
import * as personalizationApi from "../../api/personalization";
import type { MemoryItem, Preferences } from "../../types";
import { Toggle } from "../ui/Toggle";
import { Button } from "../ui/Button";
import { TrashIcon } from "../icons/Icons";

export function SettingsPanel() {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [instructionsDraft, setInstructionsDraft] = useState("");
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [newMemory, setNewMemory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [prefs, mems] = await Promise.all([
          personalizationApi.getPreferences(),
          personalizationApi.listMemories(),
        ]);
        setPreferences(prefs);
        setInstructionsDraft(prefs.custom_instructions ?? "");
        setMemories(mems);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load settings.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function toggleMemory(enabled: boolean) {
    if (!preferences) return;
    setPreferences({ ...preferences, memory_enabled: enabled });
    try {
      await personalizationApi.updatePreferences({ memory_enabled: enabled });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    }
  }

  async function saveInstructions() {
    setIsSaving(true);
    try {
      const updated = await personalizationApi.updatePreferences({
        custom_instructions: instructionsDraft.trim() || null,
      });
      setPreferences(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddMemory() {
    const trimmed = newMemory.trim();
    if (!trimmed) return;
    try {
      const created = await personalizationApi.addMemory(trimmed);
      setMemories((prev) => [created, ...prev]);
      setNewMemory("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add memory.");
    }
  }

  async function handleDeleteMemory(id: string) {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    try {
      await personalizationApi.deleteMemory(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  async function handleClearAll() {
    if (!window.confirm("Delete all saved memories? This can't be undone.")) return;
    setMemories([]);
    try {
      await personalizationApi.clearMemories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear memories.");
    }
  }

  if (isLoading) {
    return <p className="py-6 text-center text-sm text-slate-dim">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-7">
      {error && <p className="text-sm text-rust-bright">{error}</p>}

      <section className="flex flex-col gap-2.5">
        <h3 className="font-mono text-xs uppercase tracking-widest2 text-slate">Custom instructions</h3>
        <textarea
          value={instructionsDraft}
          onChange={(e) => setInstructionsDraft(e.target.value)}
          placeholder="e.g. Keep answers short. Prefer bullet points. I'm a backend developer."
          rows={4}
          className="w-full resize-none rounded-lg border border-line bg-ink-950 p-3 text-sm text-bone placeholder:text-slate-dim outline-none focus:border-brass"
        />
        <div>
          <Button variant="primary" size="sm" onClick={saveInstructions} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save"}
          </Button>
        </div>
      </section>

      <section className="flex items-center justify-between">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest2 text-slate">Memory</h3>
          <p className="mt-1 text-sm text-slate">
            Let Aegis remember facts you share (say "remember that…") and use them in future chats.
          </p>
        </div>
        {preferences && (
          <Toggle checked={preferences.memory_enabled} onChange={toggleMemory} label="Toggle memory" />
        )}
      </section>

      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-xs uppercase tracking-widest2 text-slate">
            Saved memories ({memories.length})
          </h3>
          {memories.length > 0 && (
            <button onClick={handleClearAll} className="text-xs text-rust-bright hover:underline">
              Clear all
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={newMemory}
            onChange={(e) => setNewMemory(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddMemory()}
            placeholder="Add something for Aegis to remember"
            className="h-9 flex-1 rounded-lg border border-line bg-ink-950 px-3 text-sm text-bone placeholder:text-slate-dim outline-none focus:border-brass"
          />
          <Button size="sm" onClick={handleAddMemory} disabled={!newMemory.trim()}>
            Add
          </Button>
        </div>

        {memories.length === 0 ? (
          <p className="py-2 text-sm text-slate-dim">Nothing saved yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {memories.map((m) => (
              <li key={m.id} className="flex items-start justify-between gap-3 py-2.5">
                <div>
                  <p className="text-sm text-bone">{m.content}</p>
                  <span className="font-mono text-[11px] uppercase tracking-widest2 text-slate-dim">
                    {m.source}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteMemory(m.id)}
                  aria-label="Delete memory"
                  className="mt-0.5 shrink-0 text-slate hover:text-rust-bright"
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
