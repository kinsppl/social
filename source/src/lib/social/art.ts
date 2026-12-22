import type { DrawInfo, Item, ItemType, Look, Mark, Picture, Pt, Theme } from "./types";

/*
 * Kinsocial art: every room, object, character and picture is original and drawn here as SVG.
 * Room space: x runs right-down, y runs left-down, z is up. One cell is 60 x 30 px on screen.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
type Box = { x: number; y: number; w: number; d: number };

export const N = 7;
export const TX = 30;
export const TY = 15;
export const TZ = 26;
export const OX = 210;
export const OY = 166;
export const WALL = 5.3;
export const P = (x: number, y: number, z = 0): Pt => [(x - y) * TX, (x + y) * TY - z * TZ];
let FLIP = false; // true while drawing an object that is turned, so the light stays on one side

export const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const m = (c: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? c + (255 - c) * (f - 1) : c * f)));
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
export const quad = (pts: Pt[], fill: string, extra = "") =>
  `<polygon points="${pts.map((p) => p.map((v) => +v.toFixed(1)).join()).join(" ")}" fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round" ${extra}/>`;
const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) => {
  const l = FLIP ? 0.74 : 0.88,
    r = FLIP ? 0.88 : 0.74;
  return (
    quad([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], shade(c, l)) +
    quad([P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], shade(c, r)) +
    quad([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, 1.06))
  );
};
const cyl = (x: number, y: number, z: number, r: number, h: number, c: string, r2 = r) => {
  const [cx, b] = P(x, y, z),
    t = b - h * TZ,
    a = r * 42,
    k = r2 * 42;
  return `<path d="M${cx - k} ${t}L${cx - a} ${b}A${a} ${a / 2} 0 0 0 ${cx + a} ${b}L${cx + k} ${t}Z" fill="${shade(c, 0.82)}"/><ellipse cx="${cx}" cy="${t}" rx="${k}" ry="${k / 2}" fill="${shade(c, 1.06)}"/>`;
};
const at = (x: number, y: number, z: number, s: string) => {
  const [a, b] = P(x, y, z);
  return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)})">${s}</g>`;
};
const shadow = (x: number, y: number, r: number) => {
  const [a, b] = P(x, y);
  return `<ellipse cx="${a}" cy="${b}" rx="${r * 42}" ry="${r * 21}" fill="#000" opacity=".12"/>`;
};
/* a flat 100 x 100 picture placed on a wall at u, z */
const face = (u: number, z: number, w: number, h: number, s: string) => {
  const [a, b] = P(u, 0, z + h);
  return `<g transform="matrix(${(TX * w) / 100} ${(TY * w) / 100} 0 ${(TZ * h) / 100} ${a} ${b})">${FLIP ? `<g transform="translate(100 0) scale(-1 1)">${s}</g>` : s}</g>`;
};
const onSide = (x: number, y: number, z: number, w: number, h: number, s: string) => {
  // picture on the front (y) side of a box
  const [a, b] = P(x, y, z + h);
  return `<g transform="matrix(${(TX * w) / 100} ${(TY * w) / 100} 0 ${(TZ * h) / 100} ${a} ${b})">${FLIP ? `<g transform="translate(100 0) scale(-1 1)">${s}</g>` : s}</g>`;
};

/* ---------- small pictures used as sample memories ---------- */
export const SCENES: Record<string, string> = {
  lake: `<rect width="100" height="100" fill="#F7B58A"/><rect y="30" width="100" height="34" fill="#F28F7B"/><circle cx="66" cy="50" r="13" fill="#FFF0C9"/><path d="M0 64h8V50h7v14h5V42h8v22h6V54h9v10h57v0z" fill="#5A4A6B"/><rect y="64" width="100" height="36" fill="#3F5C86"/><path d="M50 70h32M56 77h22M48 85h36M60 93h14" stroke="#FFDCA8" stroke-width="2.4" stroke-linecap="round"/>`,
  snow: `<rect width="100" height="100" fill="#24365C"/><path d="M0 60h100v40H0z" fill="#E9EFF9"/><path d="M12 60V34l12-10 12 10v26z" fill="#B4543F"/><path d="M8 36l16-14 16 14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="19" y="42" width="9" height="9" fill="#FFD98A"/><path d="M70 62l12-34 12 34z" fill="#2F6B57"/><path d="M75 46l7-18 7 18z" fill="#fff"/><path d="M54 78V44" stroke="#111A2E" stroke-width="3"/><circle cx="54" cy="42" r="6" fill="#FFE6A6"/><circle cx="54" cy="42" r="14" fill="#FFE6A6" opacity=".2"/><g fill="#fff"><circle cx="46" cy="14" r="2"/><circle cx="66" cy="22" r="2"/><circle cx="86" cy="12" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="42" cy="34" r="1.6"/><circle cx="64" cy="54" r="1.8"/></g>`,
  soup: `<rect width="100" height="100" fill="#D9573F"/><circle cx="50" cy="54" r="38" fill="#fff"/><circle cx="50" cy="54" r="31" fill="#F2C06B"/><path d="M28 52c8-10 14 8 22-2s14 8 22-2M30 62c8-8 14 6 20-2s14 6 20-2" stroke="#FFF1CC" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="42" r="9" fill="#fff"/><circle cx="60" cy="42" r="4.6" fill="#F59A2E"/><path d="M34 40l8-5M31 46l8-5M37 70l10 4" stroke="#3E8D54" stroke-width="4" stroke-linecap="round"/><path d="M72 6L56 40M84 8L62 42" stroke="#3B2320" stroke-width="3.4" stroke-linecap="round"/>`,
  stage: `<rect width="100" height="100" fill="#1D1B3A"/><path d="M20 0L2 84h42zM80 0l18 84H56z" fill="#F0588C" opacity=".55"/><path d="M50 0L26 84h48z" fill="#FFD36B" opacity=".55"/><rect y="76" width="100" height="24" fill="#0E0D20"/><circle cx="50" cy="48" r="6" fill="#0E0D20"/><path d="M42 78l2-20h12l2 20z" fill="#0E0D20"/><path d="M38 66l26-8" stroke="#0E0D20" stroke-width="5" stroke-linecap="round"/><g fill="#0E0D20"><circle cx="10" cy="82" r="8"/><circle cx="28" cy="86" r="8"/><circle cx="72" cy="85" r="8"/><circle cx="90" cy="81" r="8"/></g>`,
  picnic: `<rect width="100" height="100" fill="#8CC97F"/><circle cx="18" cy="16" r="18" fill="#5FA861"/><circle cx="40" cy="8" r="16" fill="#6DB56B"/><circle cx="88" cy="12" r="20" fill="#5FA861"/><path d="M50 34l42 24-42 30L8 58z" fill="#F6EFE2"/><path d="M29 46l42 28M39 40l42 26M71 46L29 74M61 40L19 66" stroke="#E4574C" stroke-width="3"/><path d="M38 50h18l-3 14H41z" fill="#B97A43"/><path d="M40 50c0-12 14-12 14 0" stroke="#8D5A2E" stroke-width="3" fill="none"/><circle cx="66" cy="60" r="6" fill="#E33D3D"/><circle cx="74" cy="56" r="5" fill="#F7B733"/>`,
  tram: `<rect width="100" height="100" fill="#BFE0EE"/><path d="M0 70V30h20v40zM24 70V18h18v52zM80 70V26h20v44z" fill="#8AA9BF"/><rect y="70" width="100" height="30" fill="#5E6675"/><rect x="14" y="36" width="72" height="42" rx="8" fill="#D23A32"/><rect x="14" y="58" width="72" height="7" fill="#fff"/><g fill="#FFE9B5"><rect x="20" y="42" width="13" height="13" rx="2"/><rect x="37" y="42" width="13" height="13" rx="2"/><rect x="54" y="42" width="13" height="13" rx="2"/><rect x="70" y="42" width="11" height="13" rx="2"/></g><circle cx="30" cy="80" r="6" fill="#22252D"/><circle cx="70" cy="80" r="6" fill="#22252D"/><path d="M50 36L60 12M0 12h100" stroke="#343A46" stroke-width="2"/>`,
};

/* the window shows the real time of day */
const sky = () => {
  const h = new Date().getHours();
  const [a, b, sun] =
    h < 6 || h >= 20
      ? ["#16213F", "#2C3D6B", "#FFF4D2"]
      : h < 9
        ? ["#F9C9A3", "#BFDDF0", "#FFF0B8"]
        : h < 17
          ? ["#8CCBF0", "#CBEAF8", "#FFF3B0"]
          : ["#EF8F6B", "#F8C98A", "#FFE9A8"];
  return `<rect width="100" height="100" fill="${a}"/><rect y="50" width="100" height="50" fill="${b}"/><circle cx="68" cy="34" r="13" fill="${sun}"/><path d="M0 100V74h14V62h16v18h10V56h12v26h16V68h14v12h18v20z" fill="#000" opacity=".28"/>`;
};

/* ---------- room colours ---------- */
export const THEMES: Record<string, Theme> = {
  peach: { n: "Peach morning", a: "#F7CDB2", b: "#F0B899", f: "#D9A273", g: "#CC9464", bg: "#FBE6D8", trim: "#FFF6EE" },
  sky: { n: "Clear sky", a: "#B9DCF0", b: "#9FCBE4", f: "#E7DCC6", g: "#DCCFB5", bg: "#DDF0F9", trim: "#FFFFFF" },
  mint: { n: "Mint tea", a: "#BFE3D0", b: "#A5D3BD", f: "#C99C6E", g: "#BD8F61", bg: "#E0F3E9", trim: "#FFFFFF" },
  butter: { n: "Butter", a: "#F8E0A0", b: "#EFD083", f: "#B9805A", g: "#AC744F", bg: "#FCF1D0", trim: "#FFFFFF" },
  rose: { n: "Rose", a: "#F3BFC6", b: "#E8A8B2", f: "#EADFD6", g: "#DDCFC4", bg: "#FAE0E4", trim: "#FFFFFF" },
  forest: { n: "Forest", a: "#6E9A80", b: "#5B866D", f: "#A8764C", g: "#9B6A42", bg: "#CADDD0", trim: "#EFE6D2" },
  night: { n: "City night", a: "#3C4A78", b: "#314069", f: "#6B5A6E", g: "#605063", bg: "#8D9AC4", trim: "#C9D2EE" },
  paper: { n: "Paper", a: "#EDEDF0", b: "#DFDFE4", f: "#CFCFD6", g: "#C5C5CD", bg: "#F7F7FA", trim: "#FFFFFF" },
};

/* ---------- objects. w, d = cells. wall = hangs on a wall. use = opens something ---------- */
export const ITEMS: Record<string, ItemType> = {
  rug: {
    n: "Round rug",
    w: 3,
    d: 3,
    flat: 1,
    draw: () => {
      const [a, b] = P(1.5, 1.5);
      return `<ellipse cx="${a}" cy="${b}" rx="62" ry="31" fill="#FFF7EA"/><ellipse cx="${a}" cy="${b}" rx="52" ry="26" fill="#E9745B"/><ellipse cx="${a}" cy="${b}" rx="38" ry="19" fill="#FFF7EA"/><ellipse cx="${a}" cy="${b}" rx="24" ry="12" fill="#F2B84B"/>`;
    },
  },
  mat: {
    n: "Striped rug",
    w: 3,
    d: 2,
    flat: 1,
    draw: () => [0, 1, 2, 3, 4, 5].map((i) => quad([P(i / 2, 0), P(i / 2 + 0.5, 0), P(i / 2 + 0.5, 2), P(i / 2, 2)], i % 2 ? "#F4EFE4" : "#4F86A6")).join(""),
  },
  bed: {
    n: "Bed",
    w: 2,
    d: 3,
    draw: () =>
      box(0, 0, 0, 2, 3, 0.45, "#A8764C") +
      box(0, 0, 0.45, 2, 0.18, 1.1, "#A8764C") +
      box(0.08, 0.2, 0.45, 1.84, 2.72, 0.4, "#FFFFFF") +
      box(0.3, 0.3, 0.85, 1.4, 0.6, 0.22, "#FFF3DF") +
      box(0.04, 1.15, 0.5, 1.92, 1.82, 0.48, "#5E93B8") +
      box(0.04, 1.15, 0.98, 1.92, 0.4, 0.05, "#FFFFFF"),
  },
  sofa: {
    n: "Sofa",
    w: 3,
    d: 1,
    draw: () =>
      box(0.05, 0.02, 0, 2.9, 0.92, 0.7, "#E9A23B") +
      box(0.05, 0.02, 0.7, 2.9, 0.3, 0.95, "#E9A23B") +
      box(0, 0.02, 0, 0.3, 0.95, 1.1, "#DD9430") +
      box(0.42, 0.34, 0.7, 1.04, 0.6, 0.2, "#F6BC5C") +
      box(1.52, 0.34, 0.7, 1.08, 0.6, 0.2, "#F6BC5C") +
      box(2.7, 0.02, 0, 0.3, 0.95, 1.1, "#DD9430"),
  },
  diary: {
    n: "Writing desk",
    w: 2,
    d: 1,
    use: "diary",
    draw: () =>
      box(0.05, 0.1, 0, 0.12, 0.12, 1.25, "#8A5E3B") +
      box(0.05, 0.78, 0, 0.12, 0.12, 1.25, "#8A5E3B") +
      box(1.1, 0.1, 0, 0.8, 0.8, 1.25, "#B98557") +
      box(0, 0, 1.25, 2, 1, 0.14, "#C9955F") +
      box(0.55, 0.3, 1.39, 0.62, 0.46, 0.1, "#E4574C") +
      box(0.58, 0.33, 1.49, 0.56, 0.4, 0.03, "#FFF8EA") +
      cyl(1.6, 0.4, 1.39, 0.11, 0.32, "#4F86A6") +
      at(1.6, 0.4, 1.7, `<path d="M-2 0l-3-12M1 0l1-14M3 0l4-10" stroke="#2B2B2B" stroke-width="1.6" stroke-linecap="round"/>`),
  },
  music: {
    n: "Record player",
    w: 1,
    d: 1,
    use: "song",
    draw: () =>
      box(0.05, 0.05, 0, 0.9, 0.9, 1.05, "#7B5240") +
      onSide(
        0.05,
        0.95,
        0.1,
        0.9,
        0.85,
        `<rect x="8" y="10" width="38" height="80" fill="#000" opacity=".25"/><rect x="54" y="10" width="38" height="80" fill="#000" opacity=".25"/><path d="M14 10v80M20 10v80M27 10v80M34 10v80M60 10v80M67 10v80M75 10v80M84 10v80" stroke="#F2B84B" stroke-width="4"/>`,
      ) +
      box(0, 0, 1.05, 1, 1, 0.18, "#F4EFE4") +
      (() => {
        const [a, b] = P(0.46, 0.52, 1.25);
        return `<ellipse cx="${a}" cy="${b}" rx="17" ry="8.5" fill="#1E1E22"/><ellipse cx="${a}" cy="${b}" rx="11" ry="5.5" fill="none" stroke="#45454C" stroke-width="1"/><ellipse cx="${a}" cy="${b}" rx="5" ry="2.5" fill="#E4574C"/><path d="M${a + 18} ${b - 7}l-6 9-5 1" stroke="#9A9AA2" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      })(),
  },
  mailbox: {
    n: "Guestbook box",
    w: 1,
    d: 1,
    use: "notes",
    draw: () =>
      shadow(0.5, 0.5, 0.3) +
      box(0.43, 0.43, 0, 0.14, 0.14, 1.2, "#8A5E3B") +
      box(0.18, 0.22, 1.2, 0.64, 0.56, 0.62, "#D23A32") +
      onSide(
        0.18,
        0.78,
        1.2,
        0.64,
        0.62,
        `<rect x="16" y="24" width="68" height="14" rx="5" fill="#5E120E"/><rect x="26" y="8" width="46" height="24" fill="#fff"/><path d="M26 8l23 14 23-14" stroke="#D0D0D6" stroke-width="4" fill="none"/>`,
      ),
  },
  shelf: {
    n: "Bookshelf",
    w: 2,
    d: 1,
    draw: () =>
      box(0, 0.2, 0, 2, 0.6, 3.3, "#B98557") +
      onSide(
        0,
        0.8,
        0,
        2,
        3.3,
        `<g fill="#6E4A2C"><rect x="5" y="5" width="90" height="26"/><rect x="5" y="36" width="90" height="27"/><rect x="5" y="68" width="90" height="26"/></g>` +
          (
            [
              [9, 8, "#E4574C"],
              [15, 11, "#F2B84B"],
              [21, 7, "#4F86A6"],
              [27, 10, "#FFF4DE"],
              [33, 9, "#5FA861"],
              [62, 8, "#E9745B"],
              [68, 11, "#4F86A6"],
              [74, 9, "#FFF4DE"],
              [80, 12, "#D23A32"],
            ] as Mark[]
          )
            .map((b) => `<rect x="${b[0]}" y="${b[1]}" width="5" height="${31 - b[1]}" fill="${b[2]}"/>`)
            .join("") +
          (
            [
              [10, 42, "#4F86A6"],
              [16, 40, "#FFF4DE"],
              [22, 43, "#E9A23B"],
              [54, 40, "#5FA861"],
              [60, 42, "#E4574C"],
              [66, 39, "#FFF4DE"],
              [72, 43, "#4F86A6"],
            ] as Mark[]
          )
            .map((b) => `<rect x="${b[0]}" y="${b[1]}" width="5" height="${63 - b[1]}" fill="${b[2]}"/>`)
            .join("") +
          `<circle cx="40" cy="55" r="7" fill="#BFE3D0"/><rect x="12" y="78" width="30" height="16" fill="#D9A273"/><rect x="56" y="74" width="28" height="20" fill="#EFD083"/>`,
      ),
  },
  plant: {
    n: "Big plant",
    w: 1,
    d: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.36) +
      at(
        0.5,
        0.5,
        0.75,
        `<g stroke="#3B7A4C" stroke-width="2.4" fill="none"><path d="M0 0C-2-18-14-26-20-34M0 0c0-22 2-34 0-52M0 0c4-16 12-24 20-30"/></g><g fill="#4C9A5F"><path d="M-20-34c-12-4-14-14-10-20 10 2 14 10 10 20z"/><path d="M0-50c-10-8-8-20 0-26 8 6 10 18 0 26z"/><path d="M20-30c2-12 10-16 18-14 0 10-6 16-18 14z"/></g><g fill="#67B477"><path d="M-8-18c-12 2-18-4-18-12 10-2 18 2 18 12z"/><path d="M6-22c0-12 8-16 16-16 0 10-6 16-16 16z"/><path d="M-2-36c-10 0-14-6-12-14 8 0 14 4 12 14z"/></g>`,
      ) +
      cyl(0.5, 0.5, 0, 0.22, 0.8, "#E9745B", 0.3),
  },
  lamp: {
    n: "Floor lamp",
    w: 1,
    d: 1,
    use: "lamp",
    draw: (o) =>
      shadow(0.5, 0.5, 0.26) +
      cyl(0.5, 0.5, 0, 0.2, 0.08, "#4A4A52") +
      at(0.5, 0.5, 0.08, `<path d="M0 0v-62" stroke="#4A4A52" stroke-width="3"/>`) +
      (o.lamp ? at(0.5, 0.5, 2.7, `<circle r="70" fill="url(#glow)"/>`) : "") +
      cyl(0.5, 0.5, 2.35, 0.36, 0.85, o.lamp ? "#FFE08A" : "#F6E7C4", 0.22),
  },
  tea: {
    n: "Tea table",
    w: 1,
    d: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.42) +
      cyl(0.5, 0.5, 0, 0.1, 0.5, "#8A5E3B") +
      cyl(0.5, 0.5, 0.5, 0.44, 0.1, "#C9955F") +
      cyl(0.36, 0.5, 0.6, 0.09, 0.18, "#FFFFFF") +
      cyl(0.66, 0.56, 0.6, 0.09, 0.18, "#4F86A6") +
      at(0.36, 0.5, 0.85, `<path class="steam" d="M0 0c-4-5 4-7 0-13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  },
  cat: {
    n: "Cat",
    w: 1,
    d: 1,
    use: "cat",
    draw: () =>
      shadow(0.5, 0.5, 0.32) +
      at(
        0.5,
        0.5,
        0,
        `<path class="tail" d="M14-6c12-2 14-14 8-20" stroke="#E79A4A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-13 2c-4-16 2-24 13-24s17 8 14 24z" fill="#F0A95B"/><path d="M-6 2c-1-9 1-13 6-13s7 4 6 13z" fill="#FFF1DC"/><path d="M-14-24l0-15 9 6h10l9-6v15c0 9-6 13-14 13s-14-4-14-13z" fill="#F0A95B"/><path d="M-3-35v6M0-36v6M3-35v6" stroke="#D07F2F" stroke-width="1.8" stroke-linecap="round"/><g class="blink"><circle cx="-6" cy="-24" r="1.9" fill="#2B2B2B"/><circle cx="6" cy="-24" r="1.9" fill="#2B2B2B"/></g><path d="M-2.4-20.500c1 1.600 2 1.600 2.400 0 .4 1.600 1.400 1.600 2.400 0" stroke="#2B2B2B" stroke-width="1.2" fill="none"/>`,
      ),
  },
  arcade: {
    n: "Arcade machine",
    w: 1,
    d: 1,
    draw: () =>
      box(0.05, 0.05, 0, 0.9, 0.9, 1.3, "#3F6FB5") +
      box(0.05, 0.05, 1.3, 0.9, 0.55, 1.9, "#3F6FB5") +
      onSide(
        0.05,
        0.6,
        1.35,
        0.9,
        1.8,
        `<rect x="8" y="4" width="84" height="22" fill="#FFD36B"/><rect x="10" y="34" width="80" height="54" fill="#13233F"/><rect x="42" y="40" width="16" height="9" fill="#F0588C"/><rect x="20" y="52" width="10" height="7" fill="#7FE0B0"/><rect x="66" y="52" width="10" height="7" fill="#7FE0B0"/><rect x="44" y="74" width="14" height="7" fill="#fff"/>`,
      ) +
      at(0.35, 0.8, 1.3, `<path d="M0 0v-7" stroke="#222" stroke-width="2.4"/><circle cy="-9" r="3.200" fill="#E4574C"/>`) +
      at(0.75, 0.78, 1.3, `<circle r="2.600" fill="#FFD36B"/>`),
  },
  guitar: {
    n: "Guitar",
    w: 1,
    d: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.3) +
      at(
        0.5,
        0.5,
        0.1,
        `<g transform="rotate(8)"><path d="M-3-40h6v-34h-6z" fill="#6E4A2C"/><rect x="-5" y="-84" width="10" height="13" rx="2" fill="#3B2320"/><path d="M0-2c-13 0-17-8-14-16 1-5 5-6 4-10-1-8 3-12 10-12s11 4 10 12c-1 4 3 5 4 10 3 8-1 16-14 16z" fill="#D98A3D"/><circle cy="-24" r="5" fill="#3B2320"/><path d="M-1-10v-64M1-10v-64" stroke="#FFF1CC" stroke-width=".7"/><rect x="-6" y="-12" width="12" height="3" fill="#3B2320"/></g>`,
      ),
  },
  telescope: {
    n: "Telescope",
    w: 1,
    d: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.34) +
      at(
        0.5,
        0.5,
        0,
        `<path d="M0-44L-12 2M0-44L12 2M0-44V6" stroke="#8A5E3B" stroke-width="3" stroke-linecap="round"/><g transform="translate(0 -48) rotate(-28)"><rect x="-20" y="-5" width="30" height="10" rx="2" fill="#F4EFE4"/><rect x="8" y="-7" width="20" height="14" rx="2" fill="#4F86A6"/><rect x="-26" y="-3" width="8" height="6" rx="1" fill="#2B2B2B"/></g>`,
      ),
  },
  bear: {
    n: "Teddy bear",
    w: 1,
    d: 1,
    gift: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.3) +
      at(
        0.5,
        0.5,
        0,
        `<g fill="#B97A43"><ellipse cx="-9" cy="-1" rx="6" ry="5"/><ellipse cx="9" cy="-1" rx="6" ry="5"/><ellipse cy="-11" rx="12" ry="12"/><circle cx="-10" cy="-38" r="5"/><circle cx="10" cy="-38" r="5"/><circle cy="-29" r="13"/><path d="M-10-16l-7 6M10-16l7 6" stroke="#B97A43" stroke-width="6" stroke-linecap="round"/></g><ellipse cy="-10" rx="7" ry="8" fill="#E7BE8D"/><ellipse cy="-25" rx="6" ry="4.500" fill="#E7BE8D"/><circle cx="-5" cy="-31" r="1.700"/><circle cx="5" cy="-31" r="1.700"/><circle cy="-26.500" r="1.900"/>`,
      ),
  },
  cake: {
    n: "Little cake",
    w: 1,
    d: 1,
    gift: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.36) +
      cyl(0.5, 0.5, 0, 0.16, 0.5, "#F4EFE4") +
      cyl(0.5, 0.5, 0.5, 0.38, 0.06, "#FFFFFF") +
      cyl(0.5, 0.5, 0.56, 0.3, 0.42, "#F3BFC6") +
      cyl(0.5, 0.5, 0.98, 0.3, 0.08, "#FFF8F0") +
      at(
        0.5,
        0.5,
        1.06,
        `<path d="M0 0v-10" stroke="#4F86A6" stroke-width="3"/><ellipse class="flame" cy="-14" rx="2.400" ry="4" fill="#F9A72B"/><circle cx="-8" cy="1" r="2.200" fill="#E33D3D"/><circle cx="8" cy="1" r="2.200" fill="#E33D3D"/>`,
      ),
  },
  flowers: {
    n: "Flowers",
    w: 1,
    d: 1,
    gift: 1,
    draw: () =>
      shadow(0.5, 0.5, 0.28) +
      at(
        0.5,
        0.5,
        0.55,
        `<path d="M0 0l-9-20M0 0v-26M0 0l9-19" stroke="#4C9A5F" stroke-width="2.200"/>` +
          (
            [
              [-10, -22, "#F0588C"],
              [0, -30, "#FFD36B"],
              [10, -21, "#fff"],
            ] as Mark[]
          )
            .map(
              (f) =>
                `<g transform="translate(${f[0]} ${f[1]})" fill="${f[2]}"><circle cx="-4" r="4"/><circle cx="4" r="4"/><circle cy="-4" r="4"/><circle cy="4" r="4"/><circle r="2.600" fill="#E9A23B"/></g>`,
            )
            .join(""),
      ) +
      cyl(0.5, 0.5, 0, 0.16, 0.62, "#4F86A6", 0.2),
  },
  starlight: {
    n: "Star light",
    w: 1,
    d: 1,
    gift: 1,
    draw: (o) =>
      shadow(0.5, 0.5, 0.26) +
      cyl(0.5, 0.5, 0, 0.2, 0.3, "#8A5E3B", 0.16) +
      at(
        0.5,
        0.5,
        1.05,
        `${o.lamp ? '<circle r="34" fill="url(#glow)"/>' : ""}<path d="M0-17l5 11 12 1-9 8 3 12L0 9l-11 6 3-12-9-8 12-1z" fill="#FFD75E" stroke="#FFD75E" stroke-width="3" stroke-linejoin="round"/>`,
      ),
  },
  door: {
    n: "Door to friends",
    wall: 1,
    use: "door",
    draw: () =>
      face(
        0.25,
        0,
        1.45,
        3.7,
        `<rect width="100" height="100" fill="#fff"/><rect x="8" y="4" width="84" height="96" fill="#4F86A6"/><g fill="#3E6F8D"><rect x="20" y="12" width="60" height="34"/><rect x="20" y="54" width="60" height="34"/></g><rect x="28" y="17" width="44" height="24" fill="#FFE9B5"/><circle cx="79" cy="52" r="5" fill="#FFD36B"/>`,
      ),
  },
  window: {
    n: "Window",
    wall: 1,
    use: "window",
    draw: () =>
      face(
        0,
        1.7,
        1.9,
        2.5,
        `<rect width="100" height="100" fill="#fff"/><svg x="7" y="6" width="86" height="82" viewBox="0 0 100 100" preserveAspectRatio="none">${sky()}</svg><path d="M50 6v82M7 47h86" stroke="#fff" stroke-width="5"/><rect y="90" width="100" height="10" fill="#EDEDF0"/>`,
      ),
  },
  frame: {
    n: "Photo frame",
    wall: 1,
    use: "album",
    draw: (o) =>
      face(
        0.1,
        1.8,
        1.7,
        2.1,
        `<rect width="100" height="100" fill="#2B2B2B"/><rect x="6" y="6" width="88" height="88" fill="#fff"/><g transform="translate(14 14) scale(.72)">${o.mem ? pic(o.mem) : '<rect width="100" height="100" fill="#E4E4E6"/><path d="M50 32v36M32 50h36" stroke="#8E8E93" stroke-width="7" stroke-linecap="round"/>'}</g>`,
      ),
  },
  board: {
    n: "Plan board",
    wall: 1,
    use: "plans",
    draw: (o) =>
      face(
        0,
        1.8,
        1.9,
        2,
        `<rect width="100" height="100" fill="#8A5E3B"/><rect x="6" y="7" width="88" height="86" fill="#D9A273"/><g transform="rotate(-3 32 45)"><rect x="13" y="18" width="42" height="56" fill="#fff"/><rect x="13" y="18" width="42" height="15" fill="#D23A32"/><text x="34" y="64" text-anchor="middle" font-size="29" font-weight="700" fill="#2B2B2B" font-family="Inter,system-ui,sans-serif">${o.day || new Date().getDate()}</text></g><rect x="62" y="16" width="25" height="28" fill="#FFE08A" transform="rotate(4 74 30)"/><rect x="62" y="52" width="25" height="28" fill="#BFE3D0" transform="rotate(-5 74 66)"/><circle cx="74" cy="17" r="3" fill="#4F86A6"/><circle cx="74" cy="53" r="3" fill="#4F86A6"/>`,
      ),
  },
  poster: {
    n: "Sun poster",
    wall: 1,
    draw: () =>
      face(
        0.25,
        1.5,
        1.4,
        2.5,
        `<rect width="100" height="100" fill="#FFF7EA"/><circle cx="50" cy="42" r="27" fill="#E9745B"/><path d="M0 62c20-12 34 8 52-2s30-8 48 2v38H0z" fill="#4F86A6"/><path d="M0 78c20-10 34 6 52-2s30-6 48 2v22H0z" fill="#2F5F7C"/>`,
      ),
  },
  lights: {
    n: "String lights",
    wall: 1,
    draw: () => {
      const c = ["#FFD36B", "#F0588C", "#7FE0B0", "#8CCBF0", "#FFD36B"];
      const d = (i: number) => 4.7 - Math.sin((i / 4) * Math.PI) * 0.55;
      return (
        `<path d="M${P(0, 0, 4.8)}Q${P(1, 0, 3.7)} ${P(2, 0, 4.8)}" stroke="#4A4A52" stroke-width="1.500" fill="none"/>` +
        c.map((k, i) => at(0.1 + i * 0.45, 0, d(i), `<circle cy="5" r="8" fill="${k}" opacity=".3"/><circle class="bulb" cy="5" r="4" fill="${k}"/>`)).join("")
      );
    },
  },
};

/* ---------- character. origin = feet ---------- */
export const SKIN = ["#FBDCC0", "#F0C29B", "#D49A6A", "#A66F45", "#74492C"],
  HAIRC = ["#2A2224", "#5B3A29", "#B5703A", "#E3B35A", "#D8D8DE", "#C9485B"],
  TOPC = ["#E4574C", "#4F86A6", "#F2B84B", "#5FA861", "#FFFFFF", "#2B2B2B", "#F3A6B4"];
export const HAIRS = ["Bob", "Short", "Bun", "Long", "Curly", "Cap"],
  ACCS = ["None", "Glasses", "Headphones", "Scarf"];
export const MOODS: Record<string, string> = { calm: "Calm", happy: "Happy", excited: "Excited", thoughtful: "Thoughtful", tired: "Tired", missing: "Missing you" };
const mood = (m: string) =>
  (
    ({
      calm: `<circle cx="-6.500" r="1.900"/><circle cx="6.500" r="1.900"/><path d="M-3 6.500c2 1.700 4 1.700 6 0"/>`,
      happy: `<path d="M-9 0c1-3 4-3 5 0M4 0c1-3 4-3 5 0"/><path d="M-4 5c1 5 7 5 8 0z" fill="#8E2F2A"/>`,
      excited: `<circle cx="-6.500" r="2.500"/><circle cx="6.500" r="2.500"/><circle cx="-5.700" cy="-.8" r=".8" fill="#fff" stroke="none"/><circle cx="7.300" cy="-.8" r=".8" fill="#fff" stroke="none"/><path d="M-4.500 5c1 6 8 6 9 0z" fill="#8E2F2A"/>`,
      thoughtful: `<circle cx="-5" cy="-1" r="1.900"/><circle cx="8" cy="-1" r="1.900"/><path d="M-1 7h5M-9-5l5-1"/>`,
      tired: `<path d="M-9 0h5M4 0h5M-2 7h4"/>`,
      missing: `<circle cx="-6.500" r="2"/><circle cx="6.500" r="2"/><path d="M-3 7.500c2-1.800 4-1.800 6 0M-9-4.500l4-1.500M9-4.500l-4-1.500"/>`,
    }) as Record<string, string>
  )[m] || "";
export const person = (a: Look, m: string) => {
  const s = SKIN[a.s],
    h = HAIRC[a.hc],
    t = TOPC[a.t],
    dk = shade(t, 0.82),
    H = HAIRS[a.h];
  const back =
    (
      {
        Bob: `<path d="M-20-54c0-28 40-28 40 0v13c0 4-6 5-8 2h-24c-2 3-8 2-8-2z" fill="${h}"/>`,
        Long: `<path d="M-20-54c0-28 40-28 40 0v30c0 5-7 5-9 1h-22c-2 4-9 4-9-1z" fill="${h}"/>`,
        Bun: `<circle cy="-80" r="8" fill="${h}"/>`,
        Curly: `<g fill="${h}"><circle cx="-17" cy="-52" r="9"/><circle cx="17" cy="-52" r="9"/><circle cx="-14" cy="-66" r="10"/><circle cx="14" cy="-66" r="10"/><circle cy="-73" r="11"/></g>`,
      } as Record<string, string>
    )[H] || "";
  const front =
    (
      {
        Bob: `<path d="M-18-52c-1-26 37-26 36 0-6-2-9-6-10-10-6 6-18 8-26 10z" fill="${h}"/>`,
        Long: `<path d="M-18-50c-2-28 38-28 36 0-4-4-8-10-18-15-6 8-12 11-18 15z" fill="${h}"/>`,
        Short: `<path d="M-19-54c-2-24 38-26 38 0l-5-7-7 2-5-4-8 4-6-2z" fill="${h}"/>`,
        Bun: `<path d="M-18-54c0-25 36-25 36 0-8-1-14-5-18-9-4 4-10 8-18 9z" fill="${h}"/>`,
        Curly: `<g fill="${h}"><circle cx="-10" cy="-66" r="6"/><circle cy="-68" r="6"/><circle cx="10" cy="-66" r="6"/></g>`,
        Cap: `<path d="M-18-52c-1-3 0-6 1-8h34c1 2 2 5 1 8l-4-5h-28z" fill="${h}"/><path d="M-19-59c0-22 38-22 38 0z" fill="${dk}"/><path d="M6-61h20c1 4-2 5-6 5H6z" fill="${dk}"/>`,
      } as Record<string, string>
    )[H] || "";
  const acc =
    [
      ``,
      `<g fill="none" stroke="#2B2B2B" stroke-width="1.600"><circle cx="-6.500" cy="-49" r="5"/><circle cx="6.500" cy="-49" r="5"/><path d="M-1.500-49h3"/></g>`,
      `<path d="M-19-50c-2-30 40-30 38 0" fill="none" stroke="#2B2B2B" stroke-width="3.400"/><rect x="-23" y="-56" width="8" height="14" rx="4" fill="#2B2B2B"/><rect x="15" y="-56" width="8" height="14" rx="4" fill="#2B2B2B"/>`,
      `<path d="M-11-34c6 5 16 5 22 0l1 6c-7 5-17 5-24 0z" fill="#D23A32"/><path d="M5-29l6 0 1 14h-7z" fill="#D23A32"/>`,
    ][a.a] || "";
  return `${back}<path d="M-7-16h6V-1h-7zM1-16h6l1 15H1z" fill="#3B4256"/><path d="M-9-2h8v4h-9zM1-2h8l1 4H1z" fill="#2B2B2B"/>
  <path d="M-11-28l-6 13" stroke="${dk}" stroke-width="6.500" stroke-linecap="round"/><path class="arm" d="M11-28l6 13" stroke="${dk}" stroke-width="6.500" stroke-linecap="round"/><circle cx="-17.500" cy="-13" r="3" fill="${s}"/><circle cx="17.500" cy="-13" r="3" fill="${s}"/>
  <path d="M-11-30c0-6 22-6 22 0l2 17c-7 3-19 3-26 0z" fill="${t}"/><circle cy="-51" r="17.500" fill="${s}"/><g fill="#F28C82" opacity=".5"><circle cx="-11" cy="-44" r="3.200"/><circle cx="11" cy="-44" r="3.200"/></g>
  <g transform="translate(0 -49)" fill="#2B2B2B" stroke="#2B2B2B" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${mood(m).replace(/<path d="(?![^"]*z")/g, '<path fill="none" d="')}</g>${front}${acc}`;
};

/* ---------- putting a room together ---------- */
export const dims = (i: Item): Pt => {
  const t = ITEMS[i.k];
  const w = t.w ?? 1,
    d = t.d ?? 1;
  return i.r ? [d, w] : [w, d];
};
export const slotAt = (s = 0) => ({ left: s < 3, u: 0.45 + (s % 3) * 2.2 });
export const itemPos = (i: Item): Pt => {
  if (ITEMS[i.k].wall) {
    const s = slotAt(i.s);
    return s.left ? P(0, s.u) : P(s.u, 0);
  }
  return P(i.x ?? 0, i.y ?? 0);
};
export const drawItem = (i: Item, o: DrawInfo = {}) => {
  const t = ITEMS[i.k],
    f = t.wall ? slotAt(i.s).left : !!i.r;
  FLIP = f;
  const s = t.draw(o);
  FLIP = false;
  return f ? `<g transform="scale(-1 1)">${s}</g>` : s;
};
const behind = (b: Box, a: Box) => (b.x + b.w <= a.x || b.y + b.d <= a.y) && !(a.x + a.w <= b.x || a.y + a.d <= b.y);
export const sortDepth = <T extends Box>(list: T[]) => {
  const left = [...list],
    out: T[] = [];
  while (left.length) {
    let i = left.findIndex((a) => !left.some((b) => b !== a && behind(b, a)));
    if (i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
};
export const thumb = (k: string) => {
  const t = ITEMS[k],
    i: Item = { id: "t", k, x: 0, y: 0, s: 3 };
  const [w, d] = t.wall ? [2, 0.3] : [t.w ?? 1, t.d ?? 1],
    h = t.wall ? 5 : ({ rug: 0.2, mat: 0.2, bed: 1.6, sofa: 1.7, shelf: 3.4, plant: 3.6, lamp: 3.3, arcade: 3.3, guitar: 3.3, telescope: 2.6 } as Record<string, number>)[k] || 2;
  const x0 = -d * TX - 6,
    x1 = w * TX + 6,
    y0 = -h * TZ - 4,
    y1 = (w + d) * TY + 6;
  return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" aria-hidden="true">${drawItem(i, {})}</svg>`;
};

/** A memory as a square picture: the person's own photo, or one of the drawn samples. */
export const pic = (m: Picture) =>
  `<svg viewBox="0 0 100 100" width="100" height="100" preserveAspectRatio="xMidYMid slice">${m.img ? `<image href="${esc(m.img)}" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>` : SCENES[m.scene ?? "lake"] || SCENES.lake}</svg>`;
