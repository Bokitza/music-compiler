import type { MusicNode } from "./types.js";

type ComponentProps = Record<string, unknown> & { children?: MusicNode | MusicNode[] };

export function jsx(
  type: string | ((props: ComponentProps) => MusicNode),
  props: ComponentProps | null,
  key?: string
): MusicNode {
  if (typeof type === "function") {
    return type({ ...props, key });
  }
  throw new Error(`Unknown element: ${String(type)}`);
}

export function jsxs(
  type: string | ((props: ComponentProps) => MusicNode),
  props: ComponentProps | null,
  key?: string
): MusicNode {
  return jsx(type, props, key);
}

export function Fragment(props: { children?: MusicNode | MusicNode[] }): MusicNode[] {
  return normalizeChildren(props.children);
}

function normalizeChildren(children: MusicNode | MusicNode[] | undefined): MusicNode[] {
  if (children === undefined) return [];
  return Array.isArray(children) ? children : [children];
}

export function collectChildren(children: MusicNode | MusicNode[] | undefined): MusicNode[] {
  return normalizeChildren(children);
}
