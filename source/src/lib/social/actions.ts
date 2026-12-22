"use client";

import { ITEMS } from "./art";
import { dayAt, fresh, makeItems, PEOPLE, REPLIES, STARTERS, uid } from "./data";
import { fits, freeCell, freeSpot, itemsOf, say, walk } from "./room";
import { playSong, stopSong } from "./songs";
import { closeSheet, friends, here, isBlocked, isFriend, isLink, nameOf, openSheet, personOf, social, songOf, stage, toast, ui, type Edit, type Tab } from "./store";
import type { Answer, Friend, Item, Memory, Mood, Saved, Visibility } from "./types";

/* Everything a tap can do. The friends are sample people: their answers are timers in this file. */

const TABS: Tab[] = ["home", "activity", "explore", "inbox", "me"];
const setFriend = (id: string, change: Friend) => social.set((s) => ({ fr: { ...s.fr, [id]: { ...s.fr[id], ...change } } }));
/** Something a sample friend does a little later, unless they were blocked meanwhile. */
const later = (id: string, fn: () => void, ms = 2600) => setTimeout(() => !isBlocked(id) && fn(), ms);
function replyFrom(id: string) {
  const n = (social.get().replies ?? 0) + 1;
  social.set({ replies: n });
  return REPLIES[id][n % REPLIES[id].length];
}

/* -------------------------------- Going places ------------------------------- */

let openChat: string | null = null;
let last: string | null = null;
let arriving: ReturnType<typeof setTimeout> | undefined;
let leaving: ReturnType<typeof setTimeout> | undefined;
let knocking: ReturnType<typeof setTimeout> | undefined;

/** Screens live in the address (#activity, #room-mina), so the phone's back button works. */
export function go(place: string) {
  if (location.hash === `#${place}`) syncRoute();
  else location.hash = place;
}
export const visit = (id: string) => go(id === "me" ? "me" : `room-${id}`);

export function syncRoute() {
  const hash = location.hash.slice(1);
  const now = ui.get();
  const room = hash.startsWith("room-") ? hash.slice(5) : null;
  const guestOf = room && PEOPLE[room] && !isBlocked(room) ? room : null;
  if (guestOf !== now.visit) stopMusic();
  if (guestOf) {
    ui.set({ visit: guestOf, as: null, edit: null, sheet: null });
    enter(guestOf);
  } else {
    const tab = TABS.find((t) => t === hash) ?? "home";
    const moved = tab !== now.tab || !!now.visit;
    ui.set({ visit: null, edit: null, sheet: null, tab, as: tab === "home" ? now.as : null, ...(moved ? { filter: "All", chat: openChat } : {}) });
    openChat = null;
    if (tab === "home" && (moved || !stage.get().people.length)) enter("me");
  }
  window.scrollTo(0, 0);
}

/** Opens a random friend's or open room: Cyworld's "surfing". */
export function surf() {
  const from = ui.get().visit;
  const rooms = Object.keys(PEOPLE).filter((id) => id !== from && id !== last && !isBlocked(id) && (isFriend(id) || PEOPLE[id].pub));
  last = from;
  visit(rooms[Math.floor(Math.random() * rooms.length)]);
}

/** Puts people in their places when a room opens. */
function enter(owner: string) {
  clearTimeout(arriving);
  clearTimeout(leaving);
  stage.set({ people: [], bubble: null });
  if (owner === "me") {
    const [x, y] = freeSpot(3, 4);
    stage.set({ people: [{ id: "me", x, y }] });
    const { line } = social.get().me;
    if (line) arriving = setTimeout(() => say("me", line), 700);
    return;
  }
  const host = PEOPLE[owner];
  const [hx, hy] = freeSpot(...host.at);
  const [x, y] = freeSpot(0, 5);
  stage.set({
    people: [
      { id: owner, x: hx, y: hy },
      { id: "me", x, y },
    ],
  });
  arriving = setTimeout(() => {
    walk("me", hx - 1, hy + 1);
    const me = social.get().me.n;
    say(owner, isFriend(owner) ? `${me ? `${me}!` : "Hey!"} ${host.line}` : host.line, 6000);
  }, 500);
}

/** A friend walks into my room, says something and signs the guestbook. False if now is a bad moment. */
function dropBy(id: string, hello: string, note: string): boolean {
  const now = ui.get();
  if (now.visit || now.edit || now.as || now.tab !== "home" || social.get().onb || isBlocked(id)) return false;
  const [x, y] = freeSpot(0, 5);
  const side = stage.get().people.length > 1 ? -1 : 1;
  const me = stage.get().people.find((p) => p.id === "me");
  if (!me) return false;
  stage.set((s) => ({ people: [...s.people, { id, x, y }] }));
  walk(id, Math.round(me.x) + side, Math.round(me.y) - side, () => {
    say(id, hello, 6000);
    social.set((s) => ({ visits: s.visits + 1, notes: [...s.notes, { id: uid("n"), room: "me", from: id, x: note, t: Date.now() }] }));
    toast(`${nameOf(id)} signed your guestbook`);
  });
  leaving = setTimeout(() => {
    if (here() !== "me") return;
    walk(id, ...freeSpot(0, 5), () => stage.set((s) => ({ people: s.people.filter((p) => p.id !== id) })));
  }, 24_000);
  return true;
}

/** The first visitor, a few seconds after moving in. */
export function waitForKnock(ms = 7000) {
  clearTimeout(knocking);
  knocking = setTimeout(() => {
    const s = social.get();
    if (s.knocked || s.onb || s.roomVis === "private") return;
    if (dropBy("mina", "Knock knock! I love it here", "Your room feels like you. I will bring dumplings next time.")) social.set({ knocked: true });
    else waitForKnock(9000);
  }, ms);
}

/* ----------------------------------- Music ----------------------------------- */

export function stopMusic() {
  stopSong();
  if (ui.get().playing) ui.set({ playing: null });
}
export function toggleSong(id: string) {
  if (isLink(songOf(id))) return openSheet({ k: "song" });
  if (ui.get().playing === id) return stopMusic();
  if (playSong(id)) ui.set({ playing: id });
  else toast("This browser cannot play the song");
}
export function addSongLink(url: string): boolean {
  let site = "";
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !u.hostname.includes(".")) throw new Error();
    site = u.hostname.replace(/^www\./, "");
  } catch {
    toast("Use a link that starts with https://");
    return false;
  }
  const link = { id: uid("l"), n: `Song on ${site}`, url };
  social.set((s) => ({ links: [...(s.links ?? []), link], me: { ...s.me, song: link.id } }));
  return true;
}
export const setMySong = (id: string) => social.set((s) => ({ me: { ...s.me, song: id } }));

/* --------------------------------- In a room --------------------------------- */

export function toggleLamp() {
  const o = here();
  social.set((s) => ({ lit: { ...s.lit, [o]: !s.lit?.[o] } }));
}

export function tapItem(item: Item) {
  const use = ITEMS[item.k].use;
  const host = stage.get().people[0]?.id ?? "me";
  const night = new Date().getHours() < 6 || new Date().getHours() >= 20;
  if (use === "lamp") return toggleLamp();
  if (social.get().onb && !ui.get().visit) return;
  if (use === "cat") return say(host, "The cat is purring", 2400);
  if (use === "window") return say(host, night ? "The city is asleep" : "Look at that light", 2600);
  if (use === "notes") {
    openSheet({ k: "notes" });
    if (here() === "me" && !ui.get().as) social.set({ seenNotes: Date.now() });
    return;
  }
  if (use) return openSheet({ k: use });
  openSheet({ k: "thing", id: item.id });
}

export function tapPerson(id: string) {
  const { visit: room, as } = ui.get();
  if (id !== "me") return id === room ? say(id, PEOPLE[id].line) : visit(id);
  if (social.get().onb) {
    const pick = (n: number) => Math.floor(Math.random() * n);
    return social.set((s) => ({ me: { ...s.me, av: { s: pick(5), h: pick(6), hc: pick(6), t: pick(7), a: pick(4) } } }));
  }
  if (room || as) return say("me", "Hi!", 1600);
  openSheet({ k: "look" });
}

export function signGuestbook(owner: string, x: string) {
  social.set((s) => ({ notes: [...s.notes, { id: uid("n"), room: owner, from: "me", x, t: Date.now() }] }));
  say("me", x, 3200);
  toast("It is in the guestbook");
  later(owner, () => ui.get().visit === owner && say(owner, replyFrom(owner)), 3600);
}

/** Free gifts go straight into the friend's room. */
export function giveGift(owner: string, k: string) {
  const people = stage.get().people.map((p): Item => ({ id: p.id, k: "cat", x: Math.round(p.x), y: Math.round(p.y) }));
  const gift: Item = { id: uid("g"), k, r: 0, from: "me" };
  const cell = freeCell([...itemsOf(owner), ...people], gift);
  if (!cell) return toast("This room is full of gifts already");
  social.set((s) => ({ gifts: { ...s.gifts, [owner]: [...(s.gifts[owner] ?? []), { ...gift, x: cell[0], y: cell[1] }] } }));
  closeSheet();
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => ui.get().visit === owner && say(owner, `For me? ${ITEMS[k].n}! Thank you`), 900);
}

/* ------------------------------ Editing my room ------------------------------ */

const change = (next: Partial<Edit>, remember = true) =>
  ui.set((u) => (u.edit ? { edit: { ...u.edit, ...next, past: remember ? [...u.edit.past, { items: u.edit.items, theme: u.edit.theme }] : (next.past ?? u.edit.past) } } : {}));

export function startEdit() {
  const { items, theme } = social.get().me;
  stopMusic();
  clearTimeout(leaving);
  stage.set((s) => ({ people: s.people.filter((p) => p.id === "me"), bubble: null }));
  ui.set({ edit: { items, theme, sel: null, past: [] } });
  window.scrollTo(0, 0);
}
export function endEdit(save: boolean) {
  const e = ui.get().edit;
  if (e && save) {
    social.set((s) => ({ me: { ...s.me, items: e.items, theme: e.theme } }));
    toast("Room saved");
  }
  ui.set({ edit: null });
  enter("me");
  window.scrollTo(0, 0);
}
export const selectItem = (id: string | null) => change({ sel: id }, false);
export const setTheme = (theme: string) => change({ theme });
export function undo() {
  const e = ui.get().edit;
  const back = e?.past.at(-1);
  if (e && back) change({ ...back, sel: null, past: e.past.slice(0, -1) }, false);
}
/** Puts an object somewhere else. `remember` is off while a finger is still dragging. */
export function placeItem(id: string, to: Partial<Item>, remember = true) {
  const e = ui.get().edit;
  if (e) change({ items: e.items.map((i) => (i.id === id ? { ...i, ...to } : i)) }, remember);
}
export function rememberDrag(before: { items: Item[]; theme: string }) {
  const e = ui.get().edit;
  if (e) change({ past: [...e.past, before] }, false);
}
export function addItem(k: string) {
  const e = ui.get().edit;
  if (!e) return;
  const item: Item = { id: uid("i"), k, r: 0 };
  if (ITEMS[k].wall) {
    const slot = [3, 4, 5, 0, 1, 2].find((s) => !e.items.some((i) => i.s === s));
    if (slot === undefined) return toast("The walls are full. Put something away first.");
    item.s = slot;
  } else {
    const cell = freeCell(e.items, item);
    if (!cell) return toast("No space left. Put something away first.");
    [item.x, item.y] = cell;
  }
  change({ items: [...e.items, item], sel: item.id });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
export function turnItem() {
  const e = ui.get().edit;
  const item = e?.items.find((i) => i.id === e.sel);
  if (!e || !item) return;
  const turned = { ...item, r: item.r ? 0 : 1 };
  const cell = fits(e.items, turned, item.x ?? 0, item.y ?? 0) ? [item.x, item.y] : freeCell(e.items, turned);
  if (!cell) return toast("No space to turn it");
  placeItem(item.id, { r: turned.r, x: cell[0], y: cell[1] });
}
export function putAway() {
  const e = ui.get().edit;
  if (e) change({ items: e.items.filter((i) => i.id !== e.sel), sel: null });
}
/** Moves the chosen object with the arrow keys, for people who can't drag. */
export function nudge(dx: number, dy: number) {
  const e = ui.get().edit;
  const item = e?.items.find((i) => i.id === e.sel);
  if (!e || !item) return;
  if (ITEMS[item.k].wall) {
    const now = item.s ?? 0;
    const free = [1, 2, 3, 4, 5].map((n) => (now + (dx + dy) * n + 30) % 6).find((s) => !e.items.some((i) => i.s === s));
    if (free !== undefined) placeItem(item.id, { s: free });
  } else {
    const x = (item.x ?? 0) + dx;
    const y = (item.y ?? 0) + dy;
    if (fits(e.items, item, x, y)) placeItem(item.id, { x, y });
  }
}

/* --------------------------- Plans, memories, diary --------------------------- */

export function answerPlan(id: string, v: Answer) {
  const plan = social.get().plans.find((p) => p.id === id);
  if (!plan) return;
  const mine: Answer = plan.rsvp.me === v ? "" : v;
  social.set((s) => ({ plans: s.plans.map((p) => (p.id === id ? { ...p, rsvp: { ...p.rsvp, me: mine } } : p)) }));
  if (mine === "yes") {
    toast("It is on your plan board now");
    if (ui.get().visit === plan.host) say(plan.host, "Yes! See you there", 3500);
  } else if (mine === "no") toast("Told kindly. No reason needed.");
}

const setAnswer = (id: string, who: string, v: Answer) => social.set((s) => ({ plans: s.plans.map((p) => (p.id === id ? { ...p, rsvp: { ...p.rsvp, [who]: v } } : p)) }));

export function makePlan(f: { title: string; day: number; hour: number; place: string; who: string[] }) {
  const id = uid("p");
  const rsvp: Record<string, Answer> = { me: "yes", ...Object.fromEntries(f.who.map((w) => [w, "" as Answer])) };
  social.set((s) => ({ plans: [...s.plans, { id, host: "me", title: f.title, at: dayAt(f.day, f.hour), place: f.place, rsvp }] }));
  closeSheet();
  if (ui.get().tab !== "home" || ui.get().visit) go("home");
  toast("Your plan is on the board");
  f.who.forEach((w, i) =>
    later(
      w,
      () => {
        if (!social.get().plans.some((p) => p.id === id)) return;
        const v: Answer = i === 2 ? "maybe" : "yes";
        setAnswer(id, w, v);
        if (v === "yes") social.set((s) => ({ act: [...s.act, { id: uid("a"), from: w, k: "yes", x: f.title, t: Date.now() }] }));
        toast(`${nameOf(w)} ${v === "yes" ? "is coming" : "might come"}`);
      },
      3000 + i * 2200,
    ),
  );
}
export function cancelPlan(id: string) {
  social.set((s) => ({ plans: s.plans.filter((p) => p.id !== id), act: s.act.filter((a) => a.plan !== id) }));
  closeSheet();
  toast("Plan cancelled. Everyone was told.");
}
export function planHappened(id: string) {
  social.set((s) => ({ plans: s.plans.map((p) => (p.id === id ? { ...p, done: 1 } : p)) }));
  openSheet({ k: "newMemory", plan: id });
}

export function keepMemory(m: Pick<Memory, "img" | "scene" | "c" | "vis">, plan?: string) {
  social.set((s) => ({
    mem: [...s.mem, { ...m, c: m.c || "A good day", id: uid("m"), owner: "me", t: Date.now() }],
    plans: s.plans.map((p) => (p.id === plan ? { ...p, kept: 1 } : p)),
  }));
  closeSheet();
  ui.set({ as: null });
  if (ui.get().tab !== "home" || ui.get().visit) go("home");
  else window.scrollTo({ top: 0, behavior: "smooth" });
  toast(social.get().me.items.some((i) => i.k === "frame") ? "It is on your wall" : "Saved. Add a photo frame to see it on the wall.");
}
export const setMemoryVis = (id: string, vis: Visibility) => social.set((s) => ({ mem: s.mem.map((m) => (m.id === id ? { ...m, vis } : m)) }));
export function deleteMemory(id: string) {
  social.set((s) => ({ mem: s.mem.filter((m) => m.id !== id), saved: s.saved.filter((x) => x.id !== id) }));
  closeSheet();
  toast("Memory deleted");
}
export function writeDiary(x: string, vis: Visibility) {
  social.set((s) => ({ diary: [...s.diary, { id: uid("d"), owner: "me", x, vis, t: Date.now() }] }));
  closeSheet();
  toast(vis === "private" ? "Only you can read it" : "Kept in your diary");
}
export const isSaved = (id: string) => social.get().saved.some((x) => x.id === id);
export const toggleSaved = (item: Saved) => social.set((s) => ({ saved: isSaved(item.id) ? s.saved.filter((x) => x.id !== item.id) : [...s.saved, item] }));

/* ----------------------------------- People ---------------------------------- */

export function setMood(f: { mood: Mood; line: string; free: string }) {
  social.set((s) => ({ me: { ...s.me, ...f } }));
  closeSheet();
  if (f.line) say("me", f.line);
}
export function openChatWith(id: string) {
  social.set((s) => ({ unread: { ...s.unread, [id]: 0 } }));
  if (ui.get().tab === "inbox" && !ui.get().visit) return ui.set({ chat: id, sheet: null });
  openChat = id;
  go("inbox");
}
const addMessage = (id: string, me: number, x: string) => social.set((s) => ({ th: { ...s.th, [id]: [...(s.th[id] ?? []), { me, x, t: Date.now() }] } }));
export function sendMessage(id: string, x: string) {
  addMessage(id, 1, x);
  later(id, () => {
    addMessage(id, 0, replyFrom(id));
    if (ui.get().chat === id) return;
    social.set((s) => ({ unread: { ...s.unread, [id]: 1 } }));
    toast(`${nameOf(id)} wrote back`);
  });
}
export function replyToNote(id: string, re: string) {
  const note = social.get().notes.find((n) => n.id === id);
  social.set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, re } : n)) }));
  closeSheet();
  if (note) toast(`${nameOf(note.from)} will see it`);
}
export function askToBeFriends(id: string) {
  setFriend(id, { ask: 1 });
  toast("Asked. They can say yes or stay quiet.");
  later(
    id,
    () => {
      setFriend(id, { on: 1, circle: 0, ask: 0 });
      toast(`You and ${nameOf(id)} are friends`);
      if (ui.get().visit === id) say(id, "Welcome, neighbour");
    },
    3500,
  );
}
export const toggleFriend = (id: string, key: "circle" | "mute") => setFriend(id, { [key]: social.get().fr[id]?.[key] ? 0 : 1 });
export function removeFriend(id: string) {
  setFriend(id, { on: 0, circle: 0 });
  go("home");
  toast("Removed quietly");
}
export function block(id: string) {
  setFriend(id, { on: 0, circle: 0, block: 1 });
  go("home");
  toast(`${nameOf(id)} is blocked`);
}
export const unblock = (id: string) => setFriend(id, { block: 0 });

/** In the demo, Juno gets the invite and moves in a few seconds later. */
export function sendInvite() {
  closeSheet();
  toast("Invite sent to Juno");
  later(
    "juno",
    () => {
      setFriend("juno", { on: 1, circle: 1 });
      social.set((s) => ({ act: [...s.act, { id: uid("a"), from: "juno", k: "join", t: Date.now() }] }));
      if (!dropBy("juno", "I moved in next door!", "Found your door! I live next to you now.")) toast("Juno moved in next to you");
    },
    4000,
  );
}

/* --------------------------------- First visit -------------------------------- */

export function pickStarter(k: string) {
  social.set((s) => ({ starter: k, me: { ...s.me, items: makeItems(STARTERS[k].items), theme: STARTERS[k].theme } }));
  enter("me");
}
export function moveIn() {
  social.set({ onb: false });
  stopMusic();
  enter("me");
  window.scrollTo(0, 0);
  waitForKnock();
}
export function startAgain() {
  stopMusic();
  social.set({ knocked: false, lit: {}, links: [], starter: undefined, replies: 0, ...fresh() });
  ui.set({ tab: "home", visit: null, edit: null, as: null, sheet: null, chat: null });
  history.replaceState(null, "", "#home");
  enter("me");
  window.scrollTo(0, 0);
}
export function lookThrough(as: "circle" | "public" | null) {
  ui.set({ as, sheet: null });
  go(as ? "home" : "me");
  if (as) enter("me");
}

/** Everything of mine as plain data. Other people's private things are never in it. */
export function myData() {
  const s = social.get();
  return {
    room: s.me,
    visibility: s.roomVis,
    friends: friends().map((id) => personOf(id).n),
    memories: s.mem.filter((m) => m.owner === "me"),
    diary: s.diary.filter((d) => d.owner === "me"),
    guestbook: s.notes.filter((n) => n.room === "me").map((n) => ({ from: nameOf(n.from), text: n.x, reply: n.re, at: n.t })),
    plans: s.plans.filter((p) => p.host === "me" || p.rsvp.me === "yes").map((p) => ({ title: p.title, at: new Date(p.at).toISOString(), place: p.place })),
  };
}

/** Noon today, so adding days never lands on the wrong date when the clocks change. */
export const today = () => dayAt(0, 12);
