import { writeFileSync } from "node:fs";
import { Song, Loop, Bridge, Chorus,Verse, ChordBar, Comment, Words, compileToMusicXml } from "../src/index.js";

const song = (
  <Song tempo={120} key="C" time="4/4" title="Example Song">
    <Verse>
    <Loop times={8}>
      <Words text="This is the time to say goodbye..." />
      <ChordBar chords={["Am", "F", "C", "G"]} />
    </Loop>
    </Verse>
    <Chorus>
      <Words text="This is the time for a chorus to shine..." />
      <ChordBar chords={["Dm", "G", "Em", "Am"]} />
    </Chorus>
  </Song>
);

const musicXml = compileToMusicXml(song);
writeFileSync(new URL("./output.musicxml", import.meta.url), musicXml);
console.log(`Wrote ${musicXml.split("\n").length} lines to examples/output.musicxml`);
