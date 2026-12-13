"use client";

import { useRef, useState, useTransition } from "react";
import { LogoMark } from "@/components/Logo";
import { CheckIcon, SendIcon } from "@/components/app/icons";
import type { ChatMessage, Review, ReviewNote, Scene } from "@/lib/studio/types";

type AskResult = { error?: string; notice?: string };

const kindLabel: Record<ReviewNote["kind"], string> = { add: "Add", cut: "Cut", question: "Question" };

export const quickPrompts = ["Make it scarier", "Tighten dialogue", "Suggest an ending beat"];

/** Vanta's notes and chat. The parent owns the review and applies note effects to its script. */
export function CoDirector({
  review,
  scenes,
  onResolve,
  onAsk,
}: {
  review: Review;
  scenes: Scene[];
  onResolve: (noteId: string, actionId: string) => void;
  onAsk: (question: string) => Promise<AskResult>;
}) {
  const sceneNumber = (id: string) => scenes.findIndex((s) => s.id === id) + 1;
  const openCount = review.notes.filter((n) => !n.resolution).length;

  return (
    <aside aria-label="Vanta, your co-director" className="flex flex-col rounded-2xl border border-line bg-panel">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <LogoMark className="size-8" />
        <div>
          <h2 className="text-sm font-bold">Vanta, your co-director</h2>
          <p className="text-[11px] text-zinc-400">
            Read all {scenes.length} scenes · {openCount} open {openCount === 1 ? "note" : "notes"}
          </p>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {review.summary && <p className="text-sm leading-relaxed text-zinc-200">{review.summary}</p>}
        {review.notes.length === 0 && !review.summary && (
          <p className="text-sm text-zinc-400">
            Vanta isn&apos;t connected yet, so there are no notes on this script. You can still lock it and
            generate.
          </p>
        )}
        <ol className="space-y-3">
          {review.notes.map((note, i) => (
            <li key={note.id}>
              <NoteCard note={note} number={i + 1} sceneNumber={sceneNumber(note.sceneId)} onResolve={onResolve} />
            </li>
          ))}
        </ol>
        <Chat messages={review.messages} onAsk={onAsk} />
      </div>
    </aside>
  );
}

function NoteCard({
  note,
  number,
  sceneNumber,
  onResolve,
}: {
  note: ReviewNote;
  number: number;
  sceneNumber: number;
  onResolve: (noteId: string, actionId: string) => void;
}) {
  const resolved = Boolean(note.resolution);

  return (
    <div className={`rounded-xl border border-line bg-ink/50 p-3 ${resolved ? "opacity-60" : ""}`}>
      <p className="flex items-center gap-2 text-[11px] font-semibold text-zinc-300">
        <span className="flex size-4 items-center justify-center rounded bg-lime text-[10px] text-ink">{number}</span>
        Scene {sceneNumber > 0 ? sceneNumber : "?"} · {kindLabel[note.kind]}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-zinc-200">
        {note.body}
        {note.suggestion && (
          <>
            {" "}
            Suggested line: <em className="text-white">&ldquo;{note.suggestion}&rdquo;</em>
          </>
        )}
      </p>
      {resolved ? (
        <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-lime">
          <CheckIcon className="size-3.5" /> {note.resolution}
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {note.actions.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => onResolve(note.id, action.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                action.primary
                  ? "bg-lime text-ink hover:bg-lime-hover"
                  : "border border-line text-zinc-200 hover:border-zinc-500"
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Chat({ messages, onAsk }: { messages: ChatMessage[]; onAsk: (question: string) => Promise<AskResult> }) {
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function send(text: string) {
    const question = text.trim();
    if (!question) return;
    setDraft("");
    setNotice(undefined);
    startTransition(async () => {
      const result = await onAsk(question);
      if (result.error) setNotice({ text: result.error, error: true });
      else if (result.notice) setNotice({ text: result.notice, error: false });
    });
  }

  return (
    <div className="space-y-3">
      {messages.length > 0 && (
        <ul className="space-y-3" aria-live="polite">
          {messages.map((message) =>
            message.from === "user" ? (
              <li key={message.id} className="ml-8 rounded-xl rounded-br-sm bg-line px-3 py-2 text-xs text-white">
                {message.text}
              </li>
            ) : (
              <li key={message.id} className="text-xs leading-relaxed text-zinc-200">
                {message.text}
              </li>
            ),
          )}
        </ul>
      )}
      {notice && (
        <p role={notice.error ? "alert" : "status"} className={`text-[11px] ${notice.error ? "text-red-400" : "text-zinc-400"}`}>
          {notice.text}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={pending}
            onClick={() => send(prompt)}
            className="rounded-full border border-line px-3 py-1 text-[11px] text-zinc-300 hover:border-lime hover:text-white disabled:opacity-60"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
          inputRef.current?.focus();
        }}
        className="flex items-center gap-2 rounded-xl border border-line bg-ink/60 p-1.5"
      >
        <label htmlFor="ask-vanta" className="sr-only">
          Ask Vanta about any scene
        </label>
        <input
          ref={inputRef}
          id="ask-vanta"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          placeholder="Ask Vanta about any scene…"
          className="min-w-0 flex-1 bg-transparent px-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={pending || !draft.trim()}
          className="flex size-8 items-center justify-center rounded-lg bg-lime text-ink disabled:opacity-50"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
