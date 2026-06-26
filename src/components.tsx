import type {
  SongNode,
  LoopNode,
  SectionNode,
  ChordBarNode,
  CommentNode,
  WordsNode,
} from "./types.js";
import { collectChildren } from "./jsx-runtime.js";

export function Song(props: {
  tempo: number;
  key: string;
  time: `${number}/${number}`;
  title?: string;
  children?: SongNode["children"] | SongNode["children"][number];
}): SongNode {
  return {
    type: "song",
    tempo: props.tempo,
    key: props.key,
    time: props.time,
    title: props.title,
    children: collectChildren(props.children),
  };
}

export function Loop(props: {
  times: number;
  children?: LoopNode["children"] | LoopNode["children"][number];
}): LoopNode {
  return {
    type: "loop",
    times: props.times,
    children: collectChildren(props.children),
  };
}

export function Chorus(props: {
  name?: string;
  children?: SectionNode["children"] | SectionNode["children"][number];
}): SectionNode {
  return {
    type: "section",
    name: props.name ?? "Chorus",
    children: collectChildren(props.children),
  };
}


export function Verse(props: {
  name?: string;
  children?: SectionNode["children"] | SectionNode["children"][number];
}): SectionNode {
  return {
    type: "section",
    name: props.name ?? "Verse",
    children: collectChildren(props.children),
  };
}


export function Bridge(props: {
  name?: string;
  children?: SectionNode["children"] | SectionNode["children"][number];
}): SectionNode {
  return {
    type: "section",
    name: props.name ?? "Bridge",
    children: collectChildren(props.children),
  };
}

export function Section(props: {
  name: string;
  children?: SectionNode["children"] | SectionNode["children"][number];
}): SectionNode {
  return {
    type: "section",
    name: props.name,
    children: collectChildren(props.children),
  };
}

export function ChordBar(props: { chords: string[] }): ChordBarNode {
  return { type: "chordBar", chords: props.chords };
}

export function Comment(props: { text: string }): CommentNode {
  return { type: "comment", text: props.text };
}

export function Words(props: { text: string }): WordsNode {
  return { type: "words", text: props.text };
}
