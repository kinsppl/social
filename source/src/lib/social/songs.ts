import type { Song } from "./types";

/* Five original little songs, played by the browser itself: no files and no licences needed. */
export const SONGS: Song[] = [
  {
    id: "s1",
    n: "Slow Sunday",
    by: "Kinsocial",
    bpm: 72,
    w: "triangle",
    c: "#E9A23B",
    ch: [
      [0, 4, 7, 11],
      [9, 12, 16, 19],
      [5, 9, 12, 16],
      [7, 11, 14, 17],
    ],
    m: "4-2-1--- 2-4-5--- 7-5-4-2- 1-2-4---",
  },
  {
    id: "s2",
    n: "Kettle on",
    by: "Kinsocial",
    bpm: 96,
    w: "sine",
    c: "#E4574C",
    ch: [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ],
    m: "1-3-5-3- 6-5-3--- 5-6-8-6- 5-3-1---",
  },
  {
    id: "s3",
    n: "Last train home",
    by: "Kinsocial",
    bpm: 112,
    w: "square",
    c: "#4F86A6",
    ch: [
      [9, 12, 16],
      [5, 9, 12],
      [0, 4, 7],
      [7, 11, 14],
    ],
    m: "6-6-8-6- 5-3-5--- 3-3-5-6- 8-6-5-3-",
  },
  {
    id: "s4",
    n: "Snow on the line",
    by: "Kinsocial",
    bpm: 64,
    w: "triangle",
    c: "#8CCBF0",
    ch: [
      [9, 12, 16, 19],
      [2, 5, 9, 12],
      [7, 11, 14, 17],
      [0, 4, 7, 11],
    ],
    m: "8---7-5- 6---5--- 5---4-2- 3-------",
  },
  {
    id: "s5",
    n: "Rooftop hop",
    by: "Kinsocial",
    bpm: 124,
    w: "square",
    c: "#5FA861",
    ch: [
      [0, 4, 7],
      [9, 12, 16],
      [5, 9, 12],
      [7, 11, 14],
    ],
    m: "1-135-31 6-8-6-53 4-468-64 5-7-5-2-",
  },
];

const VOLUME = 0.5;
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14];
const hz = (n: number) => 220 * 2 ** ((n + 3) / 12);

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | undefined;

/** Fades the song out. */
export function stopSong() {
  clearInterval(timer);
  if (out && ctx) {
    const gone = out;
    const now = ctx.currentTime;
    gone.gain.cancelScheduledValues(now);
    gone.gain.setValueAtTime(gone.gain.value, now);
    gone.gain.linearRampToValueAtTime(0, now + 0.25);
    setTimeout(() => gone.disconnect(), 400);
  }
  out = null;
}

/** Starts a song. Must run from a tap (browsers block sound otherwise). Returns false if this browser can't play it. */
export function playSong(id: string): boolean {
  stopSong();
  const song = SONGS.find((s) => s.id === id);
  if (!song) return false;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const c = ctx;
    const gain = c.createGain();
    const soft = c.createBiquadFilter();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(VOLUME, c.currentTime + 0.5);
    soft.type = "lowpass";
    soft.frequency.value = 2400;
    soft.connect(gain);
    gain.connect(c.destination);
    out = gain;

    const step = 30 / song.bpm; // one eighth note, in seconds
    const melody = song.m.replace(/ /g, "");
    const tone = (freq: number, t: number, length: number, loud: number, wave: OscillatorType) => {
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = wave;
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(loud, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, t + length);
      osc.connect(env);
      env.connect(soft);
      osc.start(t);
      osc.stop(t + length + 0.05);
    };

    let i = 0;
    let next = c.currentTime + 0.08;
    const schedule = () => {
      while (next < c.currentTime + 0.4) {
        const beat = i % 32;
        const chord = song.ch[beat >> 3];
        if (beat % 8 === 0) chord.forEach((n) => tone(hz(n), next, step * 8, 0.055, "sine"));
        if (beat % 4 === 0) tone(hz(chord[0] - 12), next, step * 3.4, 0.16, "triangle");
        if (beat % 4 === 2) tone(hz(chord[1 + ((beat >> 2) % 2)]), next, step * 1.6, 0.045, "triangle");
        const note = Number(melody[beat]);
        if (note) tone(hz(SCALE[note - 1] + 12), next, step * 2.4, song.w === "square" ? 0.03 : 0.085, song.w);
        i++;
        next += step;
      }
    };
    schedule();
    timer = setInterval(schedule, 120);
    return true;
  } catch {
    return false;
  }
}
