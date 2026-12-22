"use client";

import { dims, ITEMS, N } from "./art";
import { makeItems, PEOPLE } from "./data";
import { here, social, stage, ui, type Standing } from "./store";
import type { Item, Pt } from "./types";

/* Where things stand in a room, and how people walk between them. */

const FRIEND_ROOMS: Record<string, Item[]> = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [id, makeItems(p.items)]));

export function itemsOf(owner: string): Item[] {
  if (owner === "me") return ui.get().edit?.items ?? social.get().me.items;
  return [...FRIEND_ROOMS[owner], ...(social.get().gifts[owner] ?? [])];
}

export const blocks = (i: Item) => !ITEMS[i.k].wall && !ITEMS[i.k].flat;

/** Can this object stand at x, y? Rugs only bump into rugs, furniture only into furniture. */
export function fits(items: Item[], item: Item, x: number, y: number): boolean {
  const [w, d] = dims(item);
  if (x < 0 || y < 0 || x + w > N || y + d > N) return false;
  const flat = !!ITEMS[item.k].flat;
  return !items.some((o) => {
    if (o.id === item.id || ITEMS[o.k].wall || !!ITEMS[o.k].flat !== flat) return false;
    const [ow, od] = dims(o);
    const ox = o.x ?? 0;
    const oy = o.y ?? 0;
    return x < ox + ow && ox < x + w && y < oy + od && oy < y + d;
  });
}

/** The best free place for a new object: near the middle, and not hidden behind something. */
export function freeCell(items: Item[], item: Item): Pt | undefined {
  const probe: Item = { id: "_", k: "cat" };
  const found: { at: Pt; cost: number }[] = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++) {
      if (!fits(items, item, x, y)) continue;
      const hidden = [
        [1, 0],
        [0, 1],
        [1, 1],
      ].some(([m, n]) => x + m < N && y + n < N && !fits(items, probe, x + m, y + n));
      found.push({ at: [x, y], cost: Math.abs(x - 4) + Math.abs(y - 3) + (hidden ? 6 : 0) });
    }
  return found.sort((a, b) => a.cost - b.cost)[0]?.at;
}

function walkable(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= N || y >= N) return false;
  return !itemsOf(here()).some((i) => {
    if (!blocks(i)) return false;
    const [w, d] = dims(i);
    const ix = i.x ?? 0;
    const iy = i.y ?? 0;
    return x >= ix && x < ix + w && y >= iy && y < iy + d;
  });
}

/** The free cell closest to x, y. */
export function freeSpot(x: number, y: number): Pt {
  let best: Pt = [3, 3];
  let far = Infinity;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const d = Math.abs(i - x) + Math.abs(j - y);
      if (d < far && walkable(i, j)) {
        far = d;
        best = [i, j];
      }
    }
  return best;
}

/** The way around the furniture, one cell at a time. If the place is taken, the closest reachable one. */
function route(who: Standing, tx: number, ty: number): Pt[] {
  const key = (x: number, y: number) => x * N + y;
  const start: Pt = [Math.round(who.x), Math.round(who.y)];
  const from = new Map<number, Pt | null>([[key(...start), null]]);
  const queue: Pt[] = [start];
  const taken = (x: number, y: number) => stage.get().people.some((p) => p.id !== who.id && Math.round(p.x) === x && Math.round(p.y) === y);
  let best = start;
  let far = Infinity;
  while (queue.length) {
    const [x, y] = queue.shift() as Pt;
    const d = Math.abs(x - tx) + Math.abs(y - ty);
    if (d < far) {
      far = d;
      best = [x, y];
    }
    if (!d) break;
    for (const [m, n] of [
      [x + 1, y],
      [x, y + 1],
      [x - 1, y],
      [x, y - 1],
    ] as Pt[]) {
      if (from.has(key(m, n)) || !walkable(m, n) || taken(m, n)) continue;
      from.set(key(m, n), [x, y]);
      queue.push([m, n]);
    }
  }
  const steps: Pt[] = [];
  for (let c: Pt | null | undefined = best; c && key(...c) !== key(...start); c = from.get(key(...c))) steps.unshift(c);
  return steps;
}

const STEP_MS = 210;
const walks = new Map<string, number>();

const move = (id: string, change: Partial<Standing>) => stage.set((s) => ({ people: s.people.map((p) => (p.id === id ? { ...p, ...change } : p)) }));

/** Walks someone to a cell. A new walk replaces the one before it. */
export function walk(id: string, x: number, y: number, done?: () => void) {
  const who = stage.get().people.find((p) => p.id === id);
  if (!who) return;
  const job = (walks.get(id) ?? 0) + 1;
  walks.set(id, job);
  const steps = route(who, x, y);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const last = steps.at(-1);
    if (last) move(id, { x: last[0], y: last[1] });
    done?.();
    return;
  }
  const next = () => {
    const now = stage.get().people.find((p) => p.id === id);
    if (!now || walks.get(id) !== job) return;
    const to = steps.shift();
    if (!to) {
      move(id, { moving: false });
      done?.();
      return;
    }
    const start = performance.now();
    const frame = (t: number) => {
      if (walks.get(id) !== job) return;
      const k = Math.max(0, Math.min(1, (t - start) / STEP_MS));
      move(id, { x: now.x + (to[0] - now.x) * k, y: now.y + (to[1] - now.y) * k, moving: true });
      if (k < 1) requestAnimationFrame(frame);
      else next();
    };
    requestAnimationFrame(frame);
  };
  next();
}

let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
export function say(id: string, x: string, ms = 5200) {
  stage.set({ bubble: { id, x } });
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => stage.set({ bubble: null }), ms);
}
