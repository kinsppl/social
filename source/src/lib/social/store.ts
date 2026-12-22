"use client";

import { useSyncExternalStore } from "react";
import { fresh, PEOPLE, VIS } from "./data";
import { SONGS } from "./songs";
import type { Answer, Item, Look, Mood, Pt, SocialState, Song, SongLink, Visibility } from "./types";

/* A very small store: one value, listeners, and a hook. Everything is replaced, never changed in place. */
function createStore<T extends object>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  };
  return {
    get: () => value,
    set(change: Partial<T> | ((now: T) => Partial<T>)) {
      value = { ...value, ...(typeof change === "function" ? change(value) : change) };
      listeners.forEach((fn) => fn());
    },
    subscribe,
    use: () =>
      useSyncExternalStore(
        subscribe,
        () => value,
        () => initial,
      ),
  };
}

/* ------------------------------ What is saved ----------------------------- */

const KEY = "kinsocial-1";

function load(): SocialState {
  const start = fresh();
  if (typeof window === "undefined") return start;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null") as SocialState | null;
    if (saved?.v === 1) return { ...start, ...saved };
  } catch {}
  return start;
}

/** Rooms, people, notes, plans, memories: kept in this browser until there is a server. */
export const social = createStore<SocialState>(load());

if (typeof window !== "undefined") {
  social.subscribe(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(social.get()));
    } catch {
      ui.set({ toast: "This phone is out of space, so the last change may not stay" });
    }
  });
}

/* ---------------------------- What is on screen --------------------------- */

export type Tab = "home" | "activity" | "explore" | "inbox" | "me";

export type MoodForm = { mood: Mood; line: string; free: string };
export type PlanForm = { title: string; place: string };

/** The one open bottom sheet, with what it needs to know. */
export type Sheet =
  | {
      k:
        | "create"
        | "door"
        | "song"
        | "album"
        | "plans"
        | "diary"
        | "notes"
        | "list"
        | "visibility"
        | "asVisitor"
        | "circle"
        | "saved"
        | "newMessage"
        | "invite"
        | "reset"
        | "menu"
        | "look"
        | "mood"
        | "newDiary";
    }
  | { k: "newMemory"; plan?: string }
  | { k: "newPlan"; title?: string; place?: string }
  | { k: "memory" | "plan" | "reply" | "thing"; id: string }
  | { k: "gift" | "more" | "block"; who: string }
  | { k: "copy"; text: string };

export type Edit = { items: Item[]; theme: string; sel: string | null; past: { items: Item[]; theme: string }[] };

export type UiState = {
  tab: Tab;
  /** The friend whose room is open, or null. */
  visit: string | null;
  edit: Edit | null;
  /** Looking at my own room the way someone else would. */
  as: "circle" | "public" | null;
  filter: string;
  chat: string | null;
  sheet: Sheet | null;
  toast: string;
  playing: string | null;
};

export const ui = createStore<UiState>({ tab: "home", visit: null, edit: null, as: null, filter: "All", chat: null, sheet: null, toast: "", playing: null });

export const openSheet = (sheet: Sheet) => ui.set({ sheet });
export const closeSheet = () => ui.set({ sheet: null });

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function toast(text: string) {
  ui.set({ toast: text });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.set({ toast: "" }), 3200);
}

/* ------------------------- Who stands in the room ------------------------- */

export type Standing = { id: string; x: number; y: number; moving?: boolean };
export const stage = createStore<{ people: Standing[]; bubble: { id: string; x: string } | null }>({ people: [], bubble: null });

/* -------------------------------- Questions ------------------------------- */

export type Card = { n: string; av: Look; mood: Mood; line: string; free: string; theme: string; song: string };
export const personOf = (id: string): Card => (id === "me" ? { ...social.get().me, n: social.get().me.n || "You" } : PEOPLE[id]);
export const nameOf = (id: string) => (id === "me" ? "You" : (PEOPLE[id]?.n ?? "Someone"));
export const isFriend = (id: string) => !!social.get().fr[id]?.on;
export const isBlocked = (id: string) => !!social.get().fr[id]?.block;
export const friends = () => Object.keys(social.get().fr).filter((id) => isFriend(id) && !isBlocked(id));
/** The room on screen: "me" or a friend. */
export const here = () => ui.get().visit ?? "me";
/** True while I look at my own room as myself, so I may change it. */
export const isMine = (owner: string) => owner === "me" && !ui.get().as;

/** Every private thing goes through this one check before it is shown. */
export function canSee(owner: string, vis: Visibility): boolean {
  if (owner !== "me") return vis === "public" || (vis === "circle" && isFriend(owner));
  const as = ui.get().as;
  return !as || vis === "public" || (as === "circle" && vis === "circle");
}
export const roomClosed = () => !!ui.get().as && !ui.get().visit && !canSee("me", social.get().roomVis);

const newest = <T extends { t: number }>(list: T[]) => [...list].sort((a, b) => b.t - a.t);
export const memoriesOf = (owner: string) => newest(social.get().mem.filter((m) => m.owner === owner && canSee(owner, m.vis)));
export const diaryOf = (owner: string) => newest(social.get().diary.filter((d) => d.owner === owner && canSee(owner, d.vis)));
export const notesOf = (room: string) => newest(social.get().notes.filter((n) => n.room === room && !isBlocked(n.from)));
export function plansOf(owner: string) {
  if (owner === "me" ? ui.get().as === "public" : !isFriend(owner)) return [];
  return social
    .get()
    .plans.filter((p) => !p.done && (p.host === owner || (owner === "me" && p.rsvp.me === "yes")) && !isBlocked(p.host))
    .sort((a, b) => a.at - b.at);
}
export const openInvitations = () => social.get().plans.filter((p) => !p.done && p.host !== "me" && !p.rsvp.me && !isBlocked(p.host));
export const songOf = (id: string): Song | SongLink => SONGS.find((s) => s.id === id) ?? social.get().links?.find((s) => s.id === id) ?? SONGS[0];
export const isLink = (s: Song | SongLink): s is SongLink => "url" in s;

export const ANSWERS: Record<Answer, string> = { yes: "Going", maybe: "Maybe", no: "Can't come", "": "No answer yet" };
export const visLabel = (v: Visibility) => VIS[v][0];
export type { Pt };
