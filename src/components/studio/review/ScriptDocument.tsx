import { Fragment, type ReactNode } from "react";
import { styleOption } from "@/lib/story/options";
import { sceneHeading } from "@/lib/studio/script";
import type { ReviewNote, Script } from "@/lib/studio/types";

const markClass: Record<ReviewNote["kind"], string> = {
  add: "bg-lime/40",
  cut: "bg-red-200 text-red-800 line-through decoration-red-600",
  question: "bg-amber-200",
};

/** The script laid out like a screenplay page, with Vanta's open notes marked inline. */
export function ScriptDocument({ script, notes }: { script: Script; notes: ReviewNote[] }) {
  const open = notes.filter((n) => !n.resolution);
  const noteNumber = new Map(notes.map((n, i) => [n.id, i + 1]));

  return (
    <article
      aria-label="Script"
      className="rounded-xl bg-[#F4F0E6] px-6 py-8 font-mono text-[13px] leading-relaxed text-[#1C1C1C] shadow-2xl sm:px-12"
    >
      <header className="mb-8 text-center">
        <h2 className="font-bold tracking-wide underline">{script.brief.title.toUpperCase() || "UNTITLED"}</h2>
        <p className="mt-1 text-xs text-zinc-600">
          {script.brief.genre} · {styleOption(script.world.style).name} · {script.brief.format}
        </p>
      </header>

      <div className="space-y-8">
        {script.scenes.map((scene, index) => {
          const sceneNotes = open.filter((n) => n.sceneId === scene.id);
          return (
            <section key={scene.id} aria-label={`Scene ${index + 1}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-bold">
                  {index + 1}. {sceneHeading(scene)}
                  {sceneNotes
                    .filter((n) => !n.quote)
                    .map((n) => (
                      <NoteMarker key={n.id} number={noteNumber.get(n.id)!} />
                    ))}
                </h3>
                <span className="font-sans text-[11px] text-zinc-500">
                  {scene.shot} · {scene.camera}
                </span>
              </div>
              <p className="mt-2">{markQuotes(scene.action, sceneNotes, noteNumber)}</p>

              {scene.lines.map((line) => {
                const name = script.characters.find((c) => c.id === line.characterId)?.name || "UNKNOWN";
                const extension = /^(V\.O\.|O\.S\.|O\.C\.)$/i.test(line.parenthetical.trim());
                return (
                  <div key={line.id} className="mx-auto mt-4 max-w-sm">
                    <p className="text-center font-bold">
                      {name}
                      {extension && ` (${line.parenthetical.trim().toUpperCase()})`}
                    </p>
                    {!extension && line.parenthetical.trim() && (
                      <p className="text-center">({line.parenthetical.trim().replace(/^\(|\)$/g, "")})</p>
                    )}
                    <p className="text-center">{line.text}</p>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </article>
  );
}

function NoteMarker({ number }: { number: number }) {
  return (
    <span className="ml-1.5 inline-flex size-4 items-center justify-center rounded bg-lime align-middle font-sans text-[10px] font-bold text-ink">
      <span className="sr-only">Note </span>
      {number}
    </span>
  );
}

/** Wraps each note's quoted text in the action with a highlight and its number. */
function markQuotes(action: string, notes: ReviewNote[], numbers: Map<string, number>): ReactNode {
  let parts: ReactNode[] = [action];
  for (const note of notes) {
    if (!note.quote) continue;
    parts = parts.flatMap((part): ReactNode[] => {
      if (typeof part !== "string") return [part];
      const at = part.indexOf(note.quote!);
      if (at === -1) return [part];
      const Tag = note.kind === "cut" ? "del" : "mark";
      return [
        part.slice(0, at),
        <Fragment key={note.id}>
          <Tag className={`rounded px-0.5 ${markClass[note.kind]}`}>{note.quote}</Tag>
          <NoteMarker number={numbers.get(note.id)!} />
        </Fragment>,
        part.slice(at + note.quote!.length),
      ];
    });
  }
  return parts;
}
