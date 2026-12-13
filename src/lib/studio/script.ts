import { initialStorySetup, parseStorySetup } from "@/lib/story/options";
import type { ScenePalette } from "@/lib/app/data";
import {
  cameraMoves,
  characterRoles,
  places,
  shotSizes,
  timesOfDay,
  type Character,
  type DialogueLine,
  type NoteEffect,
  type Scene,
  type Script,
} from "./types";

export function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function newScene(): Scene {
  return {
    id: newId("scene"),
    place: "EXT.",
    location: "",
    time: "DAY",
    durationSeconds: 15,
    action: "",
    lines: [],
    shot: "Wide",
    camera: "Static",
    sound: "",
  };
}

export function newCharacter(): Character {
  return { id: newId("char"), name: "", role: "Supporting", description: "", look: "", voice: "" };
}

export function newLine(characterId = ""): DialogueLine {
  return { id: newId("line"), characterId, parenthetical: "", text: "" };
}

/**
 * A blank script for /studio/video/new. `template` presets the brief; `prompt`
 * (from the dashboard or home page) becomes the logline.
 */
export function newScript(params: { prompt?: unknown; template?: unknown }): Script {
  const setup = initialStorySetup({ template: params.template });
  const prompt = typeof params.prompt === "string" ? params.prompt.trim().slice(0, 500) : "";
  return {
    brief: {
      title: "",
      audience: "",
      logline: prompt,
      genre: setup.genre,
      format: setup.format,
      lengthSeconds: setup.lengthSeconds,
    },
    world: { setting: "", tone: "", style: setup.style },
    characters: [],
    scenes: [newScene()],
    notes: "",
  };
}

// ---------- Derived values ----------

export function runtimeSeconds(script: Script) {
  return script.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);
}

export function dialogueLineCount(script: Script) {
  return script.scenes.reduce((sum, scene) => sum + scene.lines.length, 0);
}

export function sceneHeading(scene: Scene) {
  return `${scene.place} ${scene.location.trim().toUpperCase() || "UNTITLED LOCATION"} — ${scene.time}`;
}

export type ChecklistItem = { label: string; done: boolean };

export function readinessChecklist(script: Script): ChecklistItem[] {
  const scenes = script.scenes;
  return [
    { label: "Title and logline", done: Boolean(script.brief.title.trim() && script.brief.logline.trim()) },
    { label: "Visual style picked", done: Boolean(script.world.style) },
    { label: "At least one character", done: script.characters.some((c) => c.name.trim()) },
    { label: "Every scene has action", done: scenes.length > 0 && scenes.every((s) => s.action.trim()) },
    { label: "Sound noted per scene", done: scenes.length > 0 && scenes.every((s) => s.sound.trim()) },
  ];
}

/** The minimum Vanta needs to review a script. Returns problems to show the writer. */
export function reviewBlockers(script: Script): string[] {
  const problems: string[] = [];
  if (!script.brief.title.trim()) problems.push("Give your film a title.");
  if (!script.scenes.some((s) => s.action.trim()))
    problems.push("Write what we see in at least one scene.");
  return problems;
}

/** Colours for a scene's placeholder frame until storyboards exist. */
export function scenePalette(scene: Pick<Scene, "place" | "time">): ScenePalette {
  if (scene.place === "INT.") return { sky: "#3A2418", sun: "#FF8A5B", hills: "#24150E" };
  switch (scene.time) {
    case "DAWN":
      return { sky: "#F6D5C3", sun: "#FFF4E8", hills: "#6E7C8C" };
    case "DAY":
      return { sky: "#BFE3FF", sun: "#FFFFFF", hills: "#3F7D58" };
    case "DUSK":
      return { sky: "#1B2A3A", sun: "#F4C66B", hills: "#0F1C28" };
    case "NIGHT":
      return { sky: "#10141F", sun: "#9AA4B5", hills: "#0A0D15" };
  }
}

// ---------- Applying Vanta's notes ----------

export function applyNoteEffect(script: Script, effect: NoteEffect): Script {
  return {
    ...script,
    scenes: script.scenes.map((scene) => {
      if (scene.id !== effect.sceneId) return scene;
      let action = scene.action;
      if (effect.find !== undefined) {
        action = action.replace(effect.find, effect.replaceWith ?? "");
      }
      if (effect.append) action = `${action.trimEnd()} ${effect.append}`;
      return {
        ...scene,
        action: action.replace(/ {2,}/g, " ").trim(),
        durationSeconds: Math.max(5, scene.durationSeconds + (effect.durationDelta ?? 0)),
      };
    }),
  };
}

// ---------- Parsing untrusted input (the editor posts the whole script as JSON) ----------

const MAX_TEXT = 5_000;
const MAX_ITEMS = 100;

function str(value: unknown, max = MAX_TEXT) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function oneOf<T extends string | number>(options: readonly T[], value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function list(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((v): v is Record<string, unknown> => typeof v === "object" && v !== null).slice(0, MAX_ITEMS)
    : [];
}

function id(value: unknown, prefix: string) {
  const text = str(value, 64);
  return /^[\w-]+$/.test(text) ? text : newId(prefix);
}

/** Turns JSON from the client into a valid Script, dropping or defaulting anything malformed. */
export function parseScript(raw: unknown): Script {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const brief = (input.brief ?? {}) as Record<string, unknown>;
  const world = (input.world ?? {}) as Record<string, unknown>;

  const setup = parseStorySetup({
    title: brief.title,
    genre: brief.genre,
    format: brief.format,
    lengthSeconds: brief.lengthSeconds,
    style: world.style,
  });

  const characters: Character[] = list(input.characters).map((c) => ({
    id: id(c.id, "char"),
    name: str(c.name, 80),
    role: oneOf(characterRoles, c.role, "Supporting"),
    description: str(c.description, 200),
    look: str(c.look, 500),
    voice: str(c.voice, 500),
  }));

  const scenes: Scene[] = list(input.scenes).map((s) => ({
    id: id(s.id, "scene"),
    place: oneOf(places, s.place, "EXT."),
    location: str(s.location, 120),
    time: oneOf(timesOfDay, s.time, "DAY"),
    durationSeconds:
      typeof s.durationSeconds === "number" && Number.isFinite(s.durationSeconds)
        ? Math.min(600, Math.max(5, Math.round(s.durationSeconds)))
        : 15,
    action: str(s.action),
    lines: list(s.lines).map((l) => ({
      id: id(l.id, "line"),
      characterId: str(l.characterId, 64),
      parenthetical: str(l.parenthetical, 80),
      text: str(l.text, 1_000),
    })),
    shot: oneOf(shotSizes, s.shot, "Wide"),
    camera: oneOf(cameraMoves, s.camera, "Static"),
    sound: str(s.sound, 500),
  }));

  return {
    brief: {
      title: setup.title,
      audience: str(brief.audience, 200),
      logline: str(brief.logline, 500),
      genre: setup.genre,
      format: setup.format,
      lengthSeconds: setup.lengthSeconds,
    },
    world: { setting: str(world.setting, 300), tone: str(world.tone, 300), style: setup.style },
    characters,
    scenes,
    notes: str(input.notes),
  };
}
