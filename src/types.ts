export type TimeSignature = `${number}/${number}`;

export type SongNode = {
  type: "song";
  tempo: number;
  key: string;
  time: TimeSignature;
  title?: string;
  children: MusicNode[];
};

export type LoopNode = {
  type: "loop";
  times: number;
  children: MusicNode[];
};

export type SectionNode = {
  type: "section";
  name: string;
  children: MusicNode[];
};

export type ChordBarNode = {
  type: "chordBar";
  chords: string[];
};

export type CommentNode = {
  type: "comment";
  text: string;
};

export type WordsNode = {
  type: "words";
  text: string;
};

export type MusicNode =
  | SongNode
  | LoopNode
  | SectionNode
  | ChordBarNode
  | CommentNode
  | WordsNode;

export type ParsedChord = {
  symbol: string;
  rootStep: string;
  rootAlter: number;
  kind: string;
  kindText: string;
  bassStep?: string;
  bassAlter?: number;
};

export type FlatMeasure = {
  chords: ParsedChord[];
  section?: string;
  comment?: string;
  words?: string;
};

export type SongSettings = {
  tempo: number;
  key: string;
  beatsPerMeasure: number;
  beatType: number;
  title?: string;
};
