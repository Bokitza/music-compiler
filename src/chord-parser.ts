import type { ParsedChord } from "./types.js";

const STEP_PATTERN = /^([A-G])([#b]?)/;
const SLASH_PATTERN = /\/([A-G])([#b]?)$/;

const KIND_ALIASES: Record<string, { kind: string; text: string }> = {
  "": { kind: "major", text: "" },
  m: { kind: "minor", text: "m" },
  min: { kind: "minor", text: "m" },
  maj: { kind: "major", text: "maj" },
  M: { kind: "major", text: "" },
  "7": { kind: "dominant", text: "7" },
  maj7: { kind: "major-seventh", text: "maj7" },
  M7: { kind: "major-seventh", text: "maj7" },
  m7: { kind: "minor-seventh", text: "m7" },
  min7: { kind: "minor-seventh", text: "m7" },
  dim: { kind: "diminished", text: "dim" },
  o: { kind: "diminished", text: "dim" },
  aug: { kind: "augmented", text: "aug" },
  "+": { kind: "augmented", text: "+" },
  sus2: { kind: "suspended-second", text: "sus2" },
  sus4: { kind: "suspended-fourth", text: "sus4" },
  sus: { kind: "suspended-fourth", text: "sus4" },
  add9: { kind: "major", text: "add9" },
  "6": { kind: "major-sixth", text: "6" },
  m6: { kind: "minor-sixth", text: "m6" },
  "9": { kind: "dominant-ninth", text: "9" },
  m9: { kind: "minor-ninth", text: "m9" },
  "11": { kind: "dominant-11th", text: "11" },
  "13": { kind: "dominant-13th", text: "13" },
};

export function parseChord(symbol: string): ParsedChord {
  const trimmed = symbol.trim();
  if (!trimmed) {
    throw new Error("Empty chord symbol");
  }

  const slashMatch = trimmed.match(SLASH_PATTERN);
  const head = slashMatch ? trimmed.slice(0, -slashMatch[0].length) : trimmed;
  const bass = slashMatch ? parsePitch(slashMatch[1], slashMatch[2]) : undefined;

  const rootMatch = head.match(STEP_PATTERN);
  if (!rootMatch) {
    throw new Error(`Invalid chord symbol: ${symbol}`);
  }

  const root = parsePitch(rootMatch[1], rootMatch[2]);
  const qualityText = head.slice(rootMatch[0].length);
  const alias = KIND_ALIASES[qualityText];
  if (!alias) {
    throw new Error(`Unsupported chord quality "${qualityText}" in ${symbol}`);
  }

  const kindText = buildKindText(root.step, root.alter, alias.text, bass?.step, bass?.alter);

  return {
    symbol: trimmed,
    rootStep: root.step,
    rootAlter: root.alter,
    kind: alias.kind,
    kindText,
    bassStep: bass?.step,
    bassAlter: bass?.alter,
  };
}

function parsePitch(step: string, accidental: string): { step: string; alter: number } {
  const alter = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return { step, alter };
}

function buildKindText(
  rootStep: string,
  rootAlter: number,
  quality: string,
  bassStep?: string,
  bassAlter?: number
): string {
  const root = rootStep + (rootAlter === 1 ? "#" : rootAlter === -1 ? "b" : "");
  const bass =
    bassStep === undefined
      ? ""
      : `/${bassStep}${bassAlter === 1 ? "#" : bassAlter === -1 ? "b" : ""}`;
  return `${root}${quality}${bass}`;
}
