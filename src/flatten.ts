import type { FlatMeasure, MusicNode, ParsedChord, SongSettings } from "./types.js";
import { parseChord } from "./chord-parser.js";

export function flattenSong(root: MusicNode): { settings: SongSettings; measures: FlatMeasure[] } {
  if (root.type !== "song") {
    throw new Error("Root element must be <Song>");
  }

  const [beatsPerMeasure, beatType] = root.time.split("/").map(Number);
  const settings: SongSettings = {
    tempo: root.tempo,
    key: root.key,
    beatsPerMeasure,
    beatType,
    title: root.title,
  };

  const measures: FlatMeasure[] = [];
  flattenNodes(root.children, measures);
  return { settings, measures };
}

function flattenNodes(nodes: MusicNode[], measures: FlatMeasure[], section?: string): void {
  let pendingComment: string | undefined;
  let pendingWords: string | undefined;

  for (const node of nodes) {
    switch (node.type) {
      case "loop":
        for (let index = 0; index < node.times; index++) {
          flattenNodes(node.children, measures, section);
        }
        break;
      case "section":
        flattenNodes(node.children, measures, node.name);
        break;
      case "chordBar":
        measures.push({
          chords: node.chords.map(parseChord),
          section,
          comment: pendingComment,
          words: pendingWords,
        });
        pendingComment = undefined;
        pendingWords = undefined;
        break;
      case "comment":
        pendingComment = node.text;
        break;
      case "words":
        pendingWords = node.text;
        break;
      default:
        throw new Error(`Unexpected node in flatten: ${(node as MusicNode).type}`);
    }
  }
}

export function validateMeasures(settings: SongSettings, measures: FlatMeasure[]): void {
  for (const [index, measure] of measures.entries()) {
    if (measure.chords.length === 0) continue;
    if (measure.chords.length !== settings.beatsPerMeasure) {
      throw new Error(
        `Measure ${index + 1}: expected ${settings.beatsPerMeasure} chords for ${settings.beatsPerMeasure}/${settings.beatType}, got ${measure.chords.length}`
      );
    }
  }
}

export function chordDuration(settings: SongSettings, divisions: number): number {
  return Math.round((divisions * 4) / settings.beatType);
}

export function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderWords(text: string): string {
  return `      <direction placement="above">
        <direction-type>
          <words>${escapeXml(text)}</words>
        </direction-type>
      </direction>`;
}

export function renderHarmony(chord: ParsedChord): string {
  const rootAlter =
    chord.rootAlter === 0 ? "" : `\n          <root-alter>${chord.rootAlter}</root-alter>`;
  const bass =
    chord.bassStep === undefined
      ? ""
      : `\n        <bass>\n          <bass-step>${chord.bassStep}</bass-step>${
          chord.bassAlter && chord.bassAlter !== 0
            ? `\n          <bass-alter>${chord.bassAlter}</bass-alter>`
            : ""
        }\n        </bass>`;

  return `      <harmony>
        <root>
          <root-step>${chord.rootStep}</root-step>${rootAlter}
        </root>
        <kind text="${escapeXml(chord.kindText)}">${chord.kind}</kind>${bass}
      </harmony>`;
}
