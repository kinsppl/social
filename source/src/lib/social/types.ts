export type Pt = [number, number];
export type Mark = [number, number, string];
export type Visibility = "private" | "circle" | "public";
export type Mood = string;

/** A character: skin, hair style, hair colour, top colour, accessory (each a position in the lists in art.ts). */
export type Look = { s: number; h: number; hc: number; t: number; a: number };
export type Theme = { n: string; a: string; b: string; f: string; g: string; bg: string; trim: string };

/** An object in a room. Floor objects have x, y and r (turned); wall objects have a slot s. */
export type Item = { id: string; k: string; x?: number; y?: number; r?: number; s?: number; from?: string; mean?: string };
export type Use = "song" | "album" | "plans" | "diary" | "notes" | "door" | "lamp" | "cat" | "window";
export type DrawInfo = { mem?: Picture; day?: number; lamp?: boolean };
export type ItemType = { n: string; w?: number; d?: number; wall?: number; flat?: number; gift?: number; use?: Use; draw: (o: DrawInfo) => string };

export type Picture = { img?: string; scene?: string };
export type Memory = Picture & { id: string; owner: string; c: string; t: number; vis: Visibility };
export type DiaryEntry = { id: string; owner: string; x: string; t: number; vis: Visibility };
export type Note = { id: string; room: string; from: string; x: string; t: number; re?: string };
export type Answer = "yes" | "maybe" | "no" | "";
export type Plan = { id: string; host: string; title: string; at: number; place: string; rsvp: Record<string, Answer>; done?: number; kept?: number };
export type Update = { id: string; from: string; k: "mood" | "song" | "diary" | "mem" | "plan" | "join" | "yes"; t: number; x?: string; plan?: string; mem?: string };
export type Message = { me: number; x: string; t: number };
export type Friend = { on?: number; circle?: number; mute?: number; block?: number; ask?: number };
export type Saved = { id: string; k: "mem" | "song"; n: string };

export type Song = { id: string; n: string; by: string; bpm: number; w: OscillatorType; c: string; ch: number[][]; m: string };
export type SongLink = { id: string; n: string; url: string };

export type Person = {
  n: string;
  av: Look;
  mood: Mood;
  line: string;
  free: string;
  theme: string;
  song: string;
  at: Pt;
  items: (string | number)[][];
  pub?: number;
  about?: string;
  late?: number;
};
export type Me = { n: string; av: Look; mood: Mood; line: string; free: string; theme: string; song: string; items: Item[] };

export type SocialState = {
  v: number;
  onb: boolean;
  step: number;
  starter?: string;
  me: Me;
  lit?: Record<string, boolean>;
  roomVis: Visibility;
  visits: number;
  tell: boolean;
  quiet: boolean;
  digest: boolean;
  fr: Record<string, Friend>;
  gifts: Record<string, Item[]>;
  saved: Saved[];
  unread: Record<string, number>;
  seenNotes: number;
  notes: Note[];
  mem: Memory[];
  diary: DiaryEntry[];
  plans: Plan[];
  act: Update[];
  th: Record<string, Message[]>;
  links?: SongLink[];
  replies?: number;
  knocked?: boolean;
};
