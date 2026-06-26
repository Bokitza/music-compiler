import type { FlatMeasure, MusicNode, SongSettings } from "./types.js";
import {
  chordDuration,
  escapeXml,
  flattenSong,
  renderHarmony,
  renderWords,
  validateMeasures,
} from "./flatten.js";
import { keySignatureFifths } from "./key-signature.js";

const DIVISIONS = 4;

export function compileToMusicXml(root: MusicNode): string {
  const { settings, measures } = flattenSong(root);
  validateMeasures(settings, measures);

  let previousSection: string | undefined;
  const measureXml = measures
    .map((measure, index) => {
      const showSection = measure.section !== undefined && measure.section !== previousSection;
      if (measure.section !== undefined) {
        previousSection = measure.section;
      }
      return renderMeasure(measure, index, settings, showSection);
    })
    .join("\n");

  const title = settings.title ?? "Untitled";

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0">
  <work>
    <work-title>${escapeXml(title)}</work-title>
  </work>
  <part-list>
    <score-part id="P1">
      <part-name>Chords</part-name>
    </score-part>
  </part-list>
  <part id="P1">
${measureXml}
  </part>
</score-partwise>
`;
}

function renderMeasure(
  measure: FlatMeasure,
  index: number,
  settings: SongSettings,
  showSection: boolean
): string {
  const measureNumber = index + 1;
  const attributes =
    index === 0
      ? `
      <attributes>
        <divisions>${DIVISIONS}</divisions>
        <key>
          <fifths>${keySignatureFifths(settings.key)}</fifths>
        </key>
        <time>
          <beats>${settings.beatsPerMeasure}</beats>
          <beat-type>${settings.beatType}</beat-type>
        </time>
      </attributes>
      <direction placement="above">
        <direction-type>
          <metronome>
            <beat-unit>quarter</beat-unit>
            <per-minute>${settings.tempo}</per-minute>
          </metronome>
        </direction-type>
        <sound tempo="${settings.tempo}"/>
      </direction>`
      : "";

  const sectionMark = showSection
    ? `
      <direction placement="above">
        <direction-type>
          <rehearsal>${escapeXml(measure.section!)}</rehearsal>
        </direction-type>
      </direction>`
    : "";

  const comment = measure.comment ? `\n    <!-- ${escapeXml(measure.comment)} -->` : "";
  const words = measure.words ? `\n${renderWords(measure.words)}` : "";
  const duration = chordDuration(settings, DIVISIONS);
  const harmonies = measure.chords
    .map(
      (chord) => `${renderHarmony(chord)}
      <note>
        <rest/>
        <duration>${duration}</duration>
        <voice>1</voice>
        <type>${noteType(settings.beatType)}</type>
      </note>`
    )
    .join("\n");

  const restOnly =
    harmonies ||
    `      <note><rest/><duration>${DIVISIONS * settings.beatsPerMeasure}</duration><voice>1</voice><type>whole</type></note>`;

  return `    <measure number="${measureNumber}">${comment}${attributes}${sectionMark}${words}
${restOnly}
    </measure>`;
}

function noteType(beatType: number): string {
  switch (beatType) {
    case 1:
      return "whole";
    case 2:
      return "half";
    case 4:
      return "quarter";
    case 8:
      return "eighth";
    default:
      return "quarter";
  }
}
