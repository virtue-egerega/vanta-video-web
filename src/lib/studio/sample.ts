import type { Review, Script } from "./types";

/**
 * "The Lighthouse Letter": the film from the mockups, used as development
 * sample data. Scene ids s1–s6 are referenced by the sample review's notes.
 */

export const SAMPLE_TITLE = "The Lighthouse Letter";

export function sampleScript(): Script {
  return {
    brief: {
      title: "The Lighthouse Letter",
      audience: "Families, YouTube viewers",
      logline:
        "An old lighthouse keeper finds a letter from the future — in her own handwriting — warning her about tonight's storm.",
      genre: "Mystery",
      format: "16:9",
      lengthSeconds: 180,
    },
    world: {
      setting: "A rocky island off the coast, 1970s",
      tone: "Quiet, eerie, hopeful ending",
      style: "cinematic",
    },
    characters: [
      {
        id: "mara",
        name: "MARA",
        role: "Lead",
        description: "lighthouse keeper, 70s",
        look: "Grey braid, yellow oilskin coat, weathered hands",
        voice: "Low, calm, a little hoarse",
      },
      {
        id: "tomi",
        name: "TOMI",
        role: "Supporting",
        description: "ferry boy, 12",
        look: "Yellow raincoat, messy hair",
        voice: "Bright and quick, a little scared",
      },
    ],
    scenes: [
      {
        id: "s1",
        place: "EXT.",
        location: "Lighthouse rocks",
        time: "DUSK",
        durationSeconds: 15,
        action:
          "Waves crash on black rocks. MARA, 70s, walks the shoreline with a lantern. Something glints between the stones — a green glass bottle.",
        lines: [{ id: "l1", characterId: "mara", parenthetical: "whispering", text: "Not again. Not tonight." }],
        shot: "Wide",
        camera: "Push in",
        sound: "Wind, gulls, low cello drone",
      },
      {
        id: "s2",
        place: "INT.",
        location: "Lighthouse kitchen",
        time: "NIGHT",
        durationSeconds: 50,
        action:
          "Mara uncorks the bottle with shaking hands. Her own handwriting. The date: fifty years from tonight. She reads the letter again. And again, slowly, as the clock ticks for a long beat.",
        lines: [
          {
            id: "l2",
            characterId: "mara",
            parenthetical: "V.O.",
            text: "If you're reading this, keep the light burning until dawn. Whatever you hear.",
          },
        ],
        shot: "Close-up",
        camera: "Static",
        sound: "Clock ticking, rain on the window",
      },
      {
        id: "s3",
        place: "EXT.",
        location: "Harbour",
        time: "NIGHT",
        durationSeconds: 30,
        action:
          "TOMI, 12, in a yellow raincoat, ties the ferry rope as the wind rises. He looks up at the dark lighthouse.",
        lines: [],
        shot: "Medium",
        camera: "Handheld",
        sound: "Rope creaking, rising wind",
      },
      {
        id: "s4",
        place: "EXT.",
        location: "Open sea",
        time: "NIGHT",
        durationSeconds: 45,
        action: "The storm hits. A fishing boat pitches in black water, searching the dark for a light.",
        lines: [],
        shot: "Wide",
        camera: "Handheld",
        sound: "Thunder, roaring waves",
      },
      {
        id: "s5",
        place: "INT.",
        location: "Lamp room",
        time: "NIGHT",
        durationSeconds: 35,
        action: "Mara climbs the iron stairs, lantern in hand, and forces the great lamp back to life.",
        lines: [{ id: "l3", characterId: "mara", parenthetical: "", text: "Not tonight." }],
        shot: "Close-up",
        camera: "Push in",
        sound: "Footsteps on iron, the lamp hums awake",
      },
      {
        id: "s6",
        place: "EXT.",
        location: "Lighthouse rocks",
        time: "DAWN",
        durationSeconds: 25,
        action: "Calm sea. Tomi's ferry rests safe in the harbour. Mara sits on the rocks and begins a letter of her own.",
        lines: [],
        shot: "Wide",
        camera: "Static",
        sound: "Gentle waves, soft piano",
      },
    ],
    notes:
      "Slow first half, faster storm sequence. Keep the lighthouse beam as a recurring motif. No gore.",
  };
}

export function sampleReview(): Review {
  return {
    summary: "Strong hook — the letter in her own handwriting lands. Three things before we shoot:",
    notes: [
      {
        id: "n1",
        sceneId: "s1",
        kind: "add",
        body: "Set up the lighthouse beam early so its failure in scene 4 pays off.",
        suggestion: "The beam sweeps over her — once, twice — then stutters.",
        actions: [
          {
            id: "apply",
            label: "Apply",
            primary: true,
            effect: { sceneId: "s1", append: "The beam sweeps over her — once, twice — then stutters." },
          },
          { id: "dismiss", label: "Dismiss" },
        ],
      },
      {
        id: "n2",
        sceneId: "s2",
        kind: "cut",
        body: "You're 20 seconds over target. The re-reading moment repeats the voice-over — cutting it brings you to about 3:00.",
        quote: "She reads the letter again. And again, slowly, as the clock ticks for a long beat.",
        actions: [
          {
            id: "cut",
            label: "Cut it",
            primary: true,
            effect: {
              sceneId: "s2",
              find: "She reads the letter again. And again, slowly, as the clock ticks for a long beat.",
              replaceWith: "",
              durationDelta: -20,
            },
          },
          { id: "keep", label: "Keep" },
        ],
      },
      {
        id: "n3",
        sceneId: "s3",
        kind: "question",
        body: "Is the lighthouse already dark when Tomi looks up, or should we see it flicker out from his view?",
        quote: "He looks up at the dark lighthouse.",
        actions: [
          { id: "dark", label: "Already dark" },
          {
            id: "flicker",
            label: "Flickers out",
            effect: {
              sceneId: "s3",
              find: "He looks up at the dark lighthouse.",
              replaceWith: "He looks up just as the lighthouse beam flickers and dies.",
            },
          },
        ],
      },
    ],
    messages: [
      { id: "m1", from: "user", text: "Can Mara's voice sound older and more tired in the letter than in real life?" },
      {
        id: "m2",
        from: "vanta",
        text: "Yes — I'll cast a second voice take, \"Mara, 50 years older\", for every V.O. line. You'll hear both in the preview.",
      },
    ],
  };
}
