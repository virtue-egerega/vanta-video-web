"use client";

import { ChevronDownIcon, TrashIcon } from "@/components/app/icons";
import { ChipChoices, asOptions } from "@/components/ui/choices";
import { newLine, sceneHeading } from "@/lib/studio/script";
import {
  cameraMoves,
  places,
  sceneDurations,
  shotSizes,
  timesOfDay,
  type Character,
  type DialogueLine,
  type Scene,
} from "@/lib/studio/types";
import { inputClass, Select, textOptions, TextButton } from "./fields";

/** The preset lengths, plus the scene's own length if it isn't one of them. */
function durationOptions(current: number) {
  return [...new Set<number>([...sceneDurations, current])]
    .sort((a, b) => a - b)
    .map((s) => ({ value: s, label: `~ ${s} sec` }));
}

export function ScenesEditor({
  scenes,
  characters,
  expanded,
  onToggle,
  onChange,
  onRemove,
}: {
  scenes: Scene[];
  characters: Character[];
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onChange: (id: string, patch: Partial<Scene>) => void;
  onRemove: (id: string) => void;
}) {
  if (scenes.length === 0) {
    return <p className="text-sm text-zinc-500">No scenes yet. Add your first one below.</p>;
  }
  return (
    <ol className="space-y-3">
      {scenes.map((scene, index) => (
        <li key={scene.id}>
          {expanded.has(scene.id) ? (
            <SceneForm
              scene={scene}
              number={index + 1}
              characters={characters}
              onCollapse={() => onToggle(scene.id)}
              onChange={(patch) => onChange(scene.id, patch)}
              onRemove={() => onRemove(scene.id)}
            />
          ) : (
            <SceneSummary scene={scene} number={index + 1} onExpand={() => onToggle(scene.id)} />
          )}
        </li>
      ))}
    </ol>
  );
}

function SceneBadge({ number }: { number: number }) {
  return (
    <span className="shrink-0 rounded-md bg-lime px-2 py-1 font-mono text-[11px] font-bold text-ink">
      SCENE {number}
    </span>
  );
}

function SceneSummary({ scene, number, onExpand }: { scene: Scene; number: number; onExpand: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-ink/40 px-3 py-2.5">
      <SceneBadge number={number} />
      <p className="min-w-0 flex-1 truncate text-xs">
        <span className="font-mono font-semibold">{sceneHeading(scene)}</span>
        <span className="ml-2 text-zinc-400">{scene.action || "No action written yet."}</span>
      </p>
      <button
        type="button"
        onClick={onExpand}
        aria-label={`Expand scene ${number}`}
        className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white"
      >
        Expand
      </button>
    </div>
  );
}

function SceneForm({
  scene,
  number,
  characters,
  onCollapse,
  onChange,
  onRemove,
}: {
  scene: Scene;
  number: number;
  characters: Character[];
  onCollapse: () => void;
  onChange: (patch: Partial<Scene>) => void;
  onRemove: () => void;
}) {
  const label = `Scene ${number}`;
  const updateLine = (lineId: string, patch: Partial<DialogueLine>) =>
    onChange({ lines: scene.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)) });

  const characterOptions = [
    { value: "", label: "Who?" },
    ...characters.map((c, i) => ({ value: c.id, label: c.name.trim() || `Character ${i + 1}` })),
  ];

  return (
    <fieldset className="rounded-xl border border-lime/60 bg-ink/40 p-4">
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <SceneBadge number={number} />
        <Select aria-label={`${label}: interior or exterior`} options={textOptions(places)} value={scene.place} onValueChange={(place) => onChange({ place })} />
        <input
          aria-label={`${label}: location`}
          value={scene.location}
          onChange={(e) => onChange({ location: e.target.value })}
          placeholder="LOCATION"
          className={`${inputClass} h-9 min-w-40 flex-1 font-mono uppercase`}
        />
        <Select aria-label={`${label}: time of day`} options={textOptions(timesOfDay)} value={scene.time} onValueChange={(time) => onChange({ time })} />
        <Select
          aria-label={`${label}: length`}
          options={durationOptions(scene.durationSeconds)}
          value={scene.durationSeconds}
          onValueChange={(durationSeconds) => onChange({ durationSeconds })}
        />
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={onRemove} aria-label={`Delete ${label}`} className="rounded-md p-1.5 text-zinc-500 hover:text-red-400">
            <TrashIcon />
          </button>
          <button type="button" onClick={onCollapse} aria-label={`Collapse ${label}`} className="rounded-md p-1.5 text-zinc-400 hover:text-white">
            <ChevronDownIcon className="size-4 rotate-180" />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-5">
        <div>
          <label htmlFor={`${scene.id}-action`} className="mb-1.5 block text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
            Action — what we see
          </label>
          <textarea
            id={`${scene.id}-action`}
            value={scene.action}
            onChange={(e) => onChange({ action: e.target.value })}
            rows={3}
            placeholder="Only what the camera can see. Introduce new characters in CAPS."
            className={`${inputClass} resize-y py-2.5 font-mono text-[13px] leading-relaxed`}
          />
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">Dialogue</p>
          <ul className="space-y-2">
            {scene.lines.map((line, i) => (
              <li key={line.id} className="flex flex-wrap items-center gap-2">
                <Select
                  aria-label={`${label}, line ${i + 1}: character`}
                  options={characterOptions}
                  value={line.characterId}
                  onValueChange={(characterId) => updateLine(line.id, { characterId })}
                  className="font-mono"
                />
                <input
                  aria-label={`${label}, line ${i + 1}: delivery`}
                  value={line.parenthetical}
                  onChange={(e) => updateLine(line.id, { parenthetical: e.target.value })}
                  placeholder="(whispering)"
                  className={`${inputClass} h-9 w-36`}
                />
                <input
                  aria-label={`${label}, line ${i + 1}: words`}
                  value={line.text}
                  onChange={(e) => updateLine(line.id, { text: e.target.value })}
                  placeholder="What they say"
                  className={`${inputClass} h-9 min-w-48 flex-1`}
                />
                <button
                  type="button"
                  onClick={() => onChange({ lines: scene.lines.filter((l) => l.id !== line.id) })}
                  aria-label={`Remove ${label}, line ${i + 1}`}
                  className="p-1.5 text-zinc-500 hover:text-red-400"
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <TextButton onClick={() => onChange({ lines: [...scene.lines, newLine(characters[0]?.id)] })}>
              + Add line
            </TextButton>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <ChipChoices
            legend="Shot"
            name={`${scene.id}-shot`}
            options={asOptions(shotSizes)}
            value={scene.shot}
            onChange={(shot) => onChange({ shot })}
          />
          <ChipChoices
            legend="Camera"
            name={`${scene.id}-camera`}
            options={asOptions(cameraMoves)}
            value={scene.camera}
            onChange={(camera) => onChange({ camera })}
          />
        </div>

        <div>
          <label htmlFor={`${scene.id}-sound`} className="mb-1.5 block text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
            Sound & music — what we hear
          </label>
          <input
            id={`${scene.id}-sound`}
            value={scene.sound}
            onChange={(e) => onChange({ sound: e.target.value })}
            placeholder="Wind, gulls, low cello drone"
            className={`${inputClass} h-9`}
          />
        </div>
      </div>
    </fieldset>
  );
}
