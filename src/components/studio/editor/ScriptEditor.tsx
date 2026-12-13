"use client";

import { useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { CheckIcon, SparkleIcon } from "@/components/app/icons";
import { ChipChoices, SegmentedChoices, StyleChoices, asOptions } from "@/components/ui/choices";
import { draftScenesAction } from "@/app/studio/video/new/actions";
import { formats, genres, lengths } from "@/lib/story/options";
import { newCharacter, newScene, readinessChecklist } from "@/lib/studio/script";
import type { Character, Scene, Script } from "@/lib/studio/types";
import { CharactersEditor } from "./CharactersEditor";
import { ScenesEditor } from "./ScenesEditor";
import { Section, TextAreaField, TextButton, TextField } from "./fields";

/**
 * The "Write it like a director" form. The script is owned by the parent
 * (nothing is saved while writing); this component only edits it.
 */
export function ScriptEditor({
  script,
  setScript,
  onSendForReview,
  sending,
  problems,
  error,
}: {
  script: Script;
  setScript: Dispatch<SetStateAction<Script>>;
  onSendForReview: () => void;
  sending: boolean;
  problems?: string[];
  error?: string;
}) {
  const [expanded, setExpanded] = useState(() => new Set(script.scenes.slice(0, 1).map((s) => s.id)));
  const [drafting, startDrafting] = useTransition();
  const [draftError, setDraftError] = useState<string>();

  const setBrief = (patch: Partial<Script["brief"]>) =>
    setScript((s) => ({ ...s, brief: { ...s.brief, ...patch } }));
  const setWorld = (patch: Partial<Script["world"]>) =>
    setScript((s) => ({ ...s, world: { ...s.world, ...patch } }));
  const updateCharacter = (id: string, patch: Partial<Character>) =>
    setScript((s) => ({ ...s, characters: s.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const updateScene = (id: string, patch: Partial<Scene>) =>
    setScript((s) => ({ ...s, scenes: s.scenes.map((sc) => (sc.id === id ? { ...sc, ...patch } : sc)) }));

  function addScene() {
    const scene = newScene();
    setScript((s) => ({ ...s, scenes: [...s.scenes, scene] }));
    setExpanded((e) => new Set(e).add(scene.id));
  }

  function toggleScene(id: string) {
    setExpanded((e) => {
      const next = new Set(e);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function draftRemaining() {
    setDraftError(undefined);
    startDrafting(async () => {
      const result = await draftScenesAction(script);
      if (result.script) setScript(result.script);
      setDraftError(result.error);
    });
  }

  const checklist = readinessChecklist(script);
  const { brief, world } = script;
  const sections = [
    { id: "brief", label: "Project brief", done: Boolean(brief.title.trim() && brief.logline.trim()) },
    { id: "world", label: "World & look", done: Boolean(world.setting.trim() && world.tone.trim()) },
    { id: "characters", label: "Characters", count: script.characters.length, done: script.characters.length > 0 },
    { id: "scenes", label: "Scenes", count: script.scenes.length, done: checklist[3]!.done },
    { id: "notes", label: "Director's notes", done: Boolean(script.notes.trim()) },
  ];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSendForReview();
      }}
      onKeyDown={(event) => {
        // Enter in a single-line field shouldn't send the whole script for review.
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
      }}
      className="grid gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[170px_minmax(0,1fr)] xl:grid-cols-[170px_minmax(0,1fr)_280px]"
    >

      <nav aria-label="Script sections" className="hidden lg:block">
        <div className="sticky top-6">
          <p className="mb-3 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">In this script</p>
          <ul className="space-y-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-300 hover:bg-panel hover:text-white"
                >
                  <StatusDot done={section.done} />
                  <span className="flex-1">{section.label}</span>
                  {section.count !== undefined && <span className="text-zinc-500">{section.count}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="min-w-0 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Write it like a director</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Fill in the production template — brief, world, cast and scene-by-scene script. Vanta reviews it
            with you before anything is generated.
          </p>
        </div>

        <Section id="brief" number={1} title="Project brief">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="brief-title" label="Title" value={brief.title} onChange={(e) => setBrief({ title: e.target.value })} placeholder="The Lighthouse Letter" maxLength={120} />
            <TextField id="brief-audience" label="Audience" value={brief.audience} onChange={(e) => setBrief({ audience: e.target.value })} placeholder="e.g. Young adults, YouTube viewers" />
          </div>
          <TextAreaField
            id="brief-logline"
            label="Logline"
            hint="In one sentence: hero, want, obstacle"
            rows={2}
            value={brief.logline}
            onChange={(e) => setBrief({ logline: e.target.value })}
            placeholder="An old lighthouse keeper finds a letter from the future — in her own handwriting — warning her about tonight's storm."
          />
          <ChipChoices legend="Genre" name="genre" options={asOptions(genres)} value={brief.genre} onChange={(genre) => setBrief({ genre })} />
          <div className="flex flex-wrap gap-8">
            <SegmentedChoices legend="Format" name="format" options={asOptions(formats)} value={brief.format} onChange={(format) => setBrief({ format })} />
            <SegmentedChoices
              legend="Target length"
              name="lengthSeconds"
              options={lengths.map((l) => ({ value: l.seconds, label: l.label }))}
              value={brief.lengthSeconds}
              onChange={(lengthSeconds) => setBrief({ lengthSeconds })}
            />
          </div>
        </Section>

        <Section id="world" number={2} title="World & look">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="world-setting" label="Setting & era" value={world.setting} onChange={(e) => setWorld({ setting: e.target.value })} placeholder="A rocky island off the coast, 1970s" />
            <TextField id="world-tone" label="Tone & mood" value={world.tone} onChange={(e) => setWorld({ tone: e.target.value })} placeholder="Quiet, eerie, hopeful ending" />
          </div>
          <StyleChoices value={world.style} onChange={(style) => setWorld({ style })} columns="grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6" />
        </Section>

        <Section id="characters" number={3} title="Characters">
          <CharactersEditor
            characters={script.characters}
            onChange={updateCharacter}
            onAdd={() => setScript((s) => ({ ...s, characters: [...s.characters, newCharacter()] }))}
            onRemove={(id) =>
              setScript((s) => ({
                ...s,
                characters: s.characters.filter((c) => c.id !== id),
                // Lines spoken by a removed character keep their words but lose the speaker.
                scenes: s.scenes.map((sc) => ({
                  ...sc,
                  lines: sc.lines.map((l) => (l.characterId === id ? { ...l, characterId: "" } : l)),
                })),
              }))
            }
          />
        </Section>

        <Section
          id="scenes"
          number={4}
          title="Scene-by-scene script"
          aside={<p className="text-xs text-zinc-500">Each scene: where · what we see · what they say · how we shoot · what we hear</p>}
        >
          <ScenesEditor
            scenes={script.scenes}
            characters={script.characters}
            expanded={expanded}
            onToggle={toggleScene}
            onChange={updateScene}
            onRemove={(id) => setScript((s) => ({ ...s, scenes: s.scenes.filter((sc) => sc.id !== id) }))}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <TextButton onClick={addScene}>+ Add scene</TextButton>
            <button
              type="button"
              onClick={draftRemaining}
              disabled={drafting}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-lime hover:border-lime disabled:opacity-60"
            >
              <SparkleIcon />
              {drafting ? "Drafting…" : "Draft remaining scenes with AI"}
            </button>
            {draftError && <p role="alert" className="text-xs text-red-400">{draftError}</p>}
          </div>
        </Section>

        <Section id="notes" number={5} title="Director's notes">
          <TextAreaField
            id="director-notes"
            label="Anything Vanta must respect — references, pacing, things to avoid"
            rows={4}
            value={script.notes}
            onChange={(e) => setScript((s) => ({ ...s, notes: e.target.value }))}
            placeholder="Slow first half, faster storm sequence. Keep the lighthouse beam as a recurring motif. No gore."
          />
        </Section>
      </div>

      <aside aria-label="Review readiness" className="lg:col-start-2 xl:col-start-auto">
        <div className="space-y-4 xl:sticky xl:top-6">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-bold">Ready for review?</h2>
            <ul className="mt-4 space-y-2.5 text-xs">
              {checklist.map((item) => (
                <li key={item.label} className={`flex items-center gap-2 ${item.done ? "text-white" : "text-zinc-400"}`}>
                  <StatusDot done={item.done} />
                  {item.label}
                  <span className="sr-only">{item.done ? "(done)" : "(not yet)"}</span>
                </li>
              ))}
            </ul>

            {problems && problems.length > 0 && (
              <ul role="alert" className="mt-4 space-y-1 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="mt-5 h-11 w-full rounded-lg bg-lime text-sm font-semibold text-ink transition-colors hover:bg-lime-hover disabled:cursor-wait disabled:opacity-70"
            >
              {sending ? "Sending to Vanta…" : <>Send to Vanta for review <span aria-hidden="true">→</span></>}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500">
              Nothing is saved or generated yet. Vanta reads your script and suggests changes first.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-panel/60 p-5">
            <p className="text-[11px] font-semibold tracking-wide text-lime uppercase">Vanta&apos;s writing tip</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              Write only what the camera can see and the mic can hear. &ldquo;She feels afraid&rdquo; becomes
              &ldquo;Her hand shakes as she lifts the lantern.&rdquo;
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}

function StatusDot({ done }: { done: boolean }) {
  return done ? (
    <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
      <CheckIcon className="size-3" strokeWidth={3} />
    </span>
  ) : (
    <span className="size-4 shrink-0 rounded-full border border-zinc-600" />
  );
}
