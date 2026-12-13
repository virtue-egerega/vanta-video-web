import type { Format, Genre, LengthSeconds, VisualStyleId } from "@/lib/story/options";

export const places = ["INT.", "EXT.", "INT./EXT."] as const;
export const timesOfDay = ["DAWN", "DAY", "DUSK", "NIGHT"] as const;
export const shotSizes = ["Wide", "Medium", "Close-up", "POV"] as const;
export const cameraMoves = ["Static", "Pan", "Push in", "Handheld"] as const;
export const characterRoles = ["Lead", "Supporting", "Minor"] as const;
export const sceneDurations = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 90, 120] as const;

export type Place = (typeof places)[number];
export type TimeOfDay = (typeof timesOfDay)[number];
export type ShotSize = (typeof shotSizes)[number];
export type CameraMove = (typeof cameraMoves)[number];
export type CharacterRole = (typeof characterRoles)[number];

export type Character = {
  id: string;
  name: string;
  role: CharacterRole;
  /** "lighthouse keeper, 70s" */
  description: string;
  look: string;
  voice: string;
};

export type DialogueLine = {
  id: string;
  characterId: string;
  /** "whispering", or an extension such as "V.O." */
  parenthetical: string;
  text: string;
};

export type Scene = {
  id: string;
  place: Place;
  location: string;
  time: TimeOfDay;
  durationSeconds: number;
  action: string;
  lines: DialogueLine[];
  shot: ShotSize;
  camera: CameraMove;
  sound: string;
};

export type Script = {
  brief: {
    title: string;
    audience: string;
    logline: string;
    genre: Genre;
    format: Format;
    lengthSeconds: LengthSeconds;
  };
  world: { setting: string; tone: string; style: VisualStyleId };
  characters: Character[];
  scenes: Scene[];
  notes: string;
};

/** A film exists only once its script is locked and generation starts. */
export type Project = {
  id: string;
  /** How many review rounds the script went through before it was locked. */
  version: number;
  script: Script;
};

/** What happens to the script when the user picks a note's action. */
export type NoteEffect = {
  sceneId: string;
  /** Text in the scene's action to replace (or remove, when `replaceWith` is ""). */
  find?: string;
  replaceWith?: string;
  /** Sentence to add to the end of the scene's action. */
  append?: string;
  durationDelta?: number;
};

export type ReviewNote = {
  id: string;
  sceneId: string;
  kind: "add" | "cut" | "question";
  body: string;
  /** A suggested line, shown in quotes. */
  suggestion?: string;
  /** Exact text in the scene's action the note is about; highlighted in the script. */
  quote?: string;
  actions: { id: string; label: string; primary?: boolean; effect?: NoteEffect }[];
  resolution?: string;
};

export type ChatMessage = { id: string; from: "vanta" | "user"; text: string };

export type Review = {
  summary: string;
  notes: ReviewNote[];
  messages: ChatMessage[];
};

export type RenderJob = {
  sceneId: string;
  status: "queued" | "rendering" | "rendered";
  progress: number;
  renderedSeconds?: number;
  approved: boolean;
  /** URL of the rendered clip, once the render backend provides one. */
  videoUrl?: string;
};

export type RenderStatus = {
  jobs: RenderJob[];
  etaSeconds: number | null;
};
