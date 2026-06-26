import { parseChord } from "./chord-parser.js";
import { Song, Loop, ChordBar, Bridge, Comment, Words, compileToMusicXml } from "./index.js";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const am = parseChord("Am");
assert(am.rootStep === "A", "Am root");
assert(am.kind === "minor", "Am kind");

const song = Song({
  tempo: 120,
  key: "C",
  time: "4/4",
  children: [
    Loop({
      times: 2,
      children: [
        Words({ text: "כל היום אני כמו משוגע" }),
        ChordBar({ chords: ["C", "G", "Am", "F"] }),
      ],
    }),
    Bridge({
      children: [
        Comment({ text: "bridge" }),
        ChordBar({ chords: ["Dm", "G", "Em", "Am"] }),
      ],
    }),
  ],
});

const xml = compileToMusicXml(song);
assert(xml.includes("<work-title>Untitled</work-title>"), "title");
assert(xml.includes("<root-step>A</root-step>"), "A chord");
assert(xml.includes("<!-- bridge -->"), "comment");
assert(xml.includes("<words>כל היום אני כמו משוגע</words>"), "words");
assert((xml.match(/<measure /g) ?? []).length === 3, "measure count");

console.log("self-check passed");
