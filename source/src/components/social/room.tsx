"use client";

import { BookOpen, CalendarDays, DoorOpen, Image as Photo, MessageCircle, Music, type LucideIcon } from "lucide-react";
import { memo, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { dims, drawItem, ITEMS, itemPos, N, OX, OY, P, person, quad, shade, slotAt, sortDepth, THEMES, TX, TY, WALL } from "@/lib/social/art";
import { nudge, placeItem, rememberDrag, selectItem, tapItem, tapPerson } from "@/lib/social/actions";
import { blocks, fits, itemsOf, walk } from "@/lib/social/room";
import { memoriesOf, nameOf, personOf, plansOf, social, stage, ui, type Standing } from "@/lib/social/store";
import type { Item, Picture, Pt, Theme, Use } from "@/lib/social/types";
import { cn } from "@/lib/format";

/* Objects that open something wear a small round sign, so people can see what is tappable. */
const SIGNS: Partial<Record<Use, LucideIcon>> = { song: Music, album: Photo, plans: CalendarDays, diary: BookOpen, notes: MessageCircle, door: DoorOpen };
const LABELS: Record<Use, string> = {
  song: "Song",
  album: "Album",
  plans: "Plans",
  diary: "Diary",
  notes: "Guestbook",
  door: "Visit a friend",
  lamp: "Turn the lamp on or off",
  cat: "Pet the cat",
  window: "Look outside",
};
const SIGN_HEIGHT: Record<string, number> = { music: 2.6, mailbox: 2.8, diary: 2.3 };
const LIGHTS: Record<string, { up: number; r: number }> = { lamp: { up: 50, r: 120 }, lights: { up: 95, r: 62 }, starlight: { up: 10, r: 62 } };

/* --------------------------------- The shell -------------------------------- */

/** Walls, skirting and the wooden floor. */
function shell(th: Theme): string {
  let s = quad([P(0, 0, WALL), P(0, N, WALL), P(0, N), P(0, 0)], th.b) + quad([P(0, 0, WALL), P(N, 0, WALL), P(N, 0), P(0, 0)], th.a);
  s += quad([P(0, 0, 0.28), P(0, N, 0.28), P(0, N), P(0, 0)], shade(th.trim, 0.9)) + quad([P(0, 0, 0.28), P(N, 0, 0.28), P(N, 0), P(0, 0)], th.trim);
  for (let y = 0; y < N; y++) {
    s += quad([P(0, y), P(N, y), P(N, y + 1), P(0, y + 1)], y % 2 ? th.f : th.g);
    for (const x of [((y * 3) % 5) + 1.3, ((y * 3 + 3) % 6) + 0.8]) s += `<path d="M${P(x, y).join(" ")}L${P(x, y + 1).join(" ")}" stroke="#000" opacity=".12"/>`;
  }
  s += quad([P(0, N), P(N, N), P(N, N, -0.35), P(0, N, -0.35)], shade(th.g, 0.8));
  return s + quad([P(N, 0), P(N, N), P(N, N, -0.35), P(N, 0, -0.35)], shade(th.g, 0.65));
}
const Shell = memo(function Shell({ theme }: { theme: string }) {
  return <g dangerouslySetInnerHTML={{ __html: shell(THEMES[theme] ?? THEMES.peach) }} />;
});

/* --------------------------------- One object ------------------------------- */

function signPlace(item: Item): Pt {
  const type = ITEMS[item.k];
  if (type.wall) {
    const door = type.use === "door";
    return slotAt(item.s).left ? P(0, door ? 1.55 : 1.75, door ? 3.5 : 4) : P(1.75, 0, 4);
  }
  const [w, d] = dims(item);
  return P(w / 2, d / 2, SIGN_HEIGHT[item.k] ?? 2.6);
}

type ItemProps = { item: Item; lamp: boolean; mem?: Picture; day?: number; fresh?: number; editing?: boolean; picked?: boolean; plain?: boolean };

const RoomItem = memo(function RoomItem({ item, lamp, mem, day, fresh = 0, editing, picked, plain }: ItemProps) {
  const type = ITEMS[item.k];
  const [x, y] = itemPos(item);
  const Sign = type.use && !editing && !plain ? SIGNS[type.use] : undefined;
  const [sx, sy] = signPlace(item);
  const label = editing ? `${type.n}, select to move` : type.use ? LABELS[type.use] : type.n;
  return (
    <g
      className={cn("room-item", picked && "room-picked")}
      data-item={item.id}
      transform={`translate(${x} ${y})`}
      {...(plain
        ? {}
        : {
            role: "button",
            tabIndex: 0,
            "aria-label": label,
            onClick: (e) => {
              if (editing || type.flat) return; // a tap on a rug is a tap on the floor
              e.stopPropagation();
              tapItem(item);
            },
            onKeyDown: (e: KeyboardEvent) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              if (editing) selectItem(item.id);
              else tapItem(item);
            },
          })}
    >
      <g dangerouslySetInnerHTML={{ __html: drawItem(item, { lamp, mem, day }) }} />
      {Sign ? (
        <g transform={`translate(${sx} ${sy})`}>
          <circle r={11.5} fill="#fff" />
          <Sign x={-7} y={-7} width={14} height={14} color="#1a1a1a" strokeWidth={2.3} />
          {fresh ? (
            <>
              <circle cx={9} cy={-9} r={6.5} fill="#b02a1b" />
              <text x={9} y={-6} textAnchor="middle" fontSize={9} fontWeight={700} fill="#fff">
                {fresh}
              </text>
            </>
          ) : null}
        </g>
      ) : null}
    </g>
  );
});

/* ----------------------------------- People --------------------------------- */

const Body = memo(function Body({ id, look }: { id: string; look: string }) {
  void look; // redraw when the look or mood changes
  const p = personOf(id);
  return <g className="room-body" dangerouslySetInnerHTML={{ __html: person(p.av, p.mood) }} />;
});

function PersonHere({ who, plain }: { who: Standing; plain?: boolean }) {
  const [x, y] = P(who.x + 0.5, who.y + 0.5);
  const p = personOf(who.id);
  const tap = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    tapPerson(who.id);
  };
  return (
    <g
      className={cn(who.moving && "room-walking")}
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
      {...(plain
        ? {}
        : {
            role: "button",
            tabIndex: 0,
            "aria-label": nameOf(who.id),
            onClick: tap,
            onKeyDown: (e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), tap(e)),
          })}
    >
      <ellipse rx={17} ry={7} fill="#000" opacity={0.16} />
      <Body id={who.id} look={JSON.stringify([p.av, p.mood])} />
    </g>
  );
}

function Bubble({ who, text }: { who: Standing; text: string }) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const now = lines[lines.length - 1];
    if (now && `${now} ${word}`.length > 22) lines.push(word);
    else lines[lines.length - 1] = now ? `${now} ${word}` : word;
  }
  if (lines.length > 3) {
    lines.length = 3;
    lines[2] += "…";
  }
  const [x, y] = P(who.x + 0.5, who.y + 0.5);
  const w = Math.max(...lines.map((l) => l.length)) * 6.9 + 24;
  const h = lines.length * 16 + 14;
  const cx = Math.max(-OX + w / 2 + 8, Math.min(OX - w / 2 - 8, x)); // never past the edge of the screen
  const top = Math.max(y - 92 - h, -OY + 64);
  return (
    <g pointerEvents="none">
      <path d={`M${x - 7} ${top + h - 2}l7 9 7-9z`} fill="#fff" />
      <rect x={cx - w / 2} y={top} width={w} height={h} rx={lines.length > 1 ? 17 : h / 2} fill="#fff" />
      {lines.map((l, i) => (
        <text key={i} x={cx} y={top + 20 + i * 16} textAnchor="middle" fontSize={13} fontWeight={500} fill="#1a1a1a">
          {l}
        </text>
      ))}
    </g>
  );
}

/* ---------------------------------- The room -------------------------------- */

const box = (item: Item) => {
  const [w, d] = dims(item);
  return { key: item.id, x: item.x ?? 0, y: item.y ?? 0, w, d, item, who: undefined as Standing | undefined };
};
const standing = (who: Standing) => ({ key: `person-${who.id}`, x: Math.round(who.x), y: Math.round(who.y), w: 1, d: 1, item: undefined as Item | undefined, who });

function Frame({ children, className, label, ...rest }: { children: ReactNode; className?: string; label: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-8 0 436 392" role="group" aria-label={label} className={className} {...rest}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#FFE7A0" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFE7A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g data-floor transform={`translate(${OX} ${OY})`}>
        {children}
      </g>
    </svg>
  );
}

/** A small still picture of someone's room, for Explore. */
export function RoomPicture({ owner, at }: { owner: string; at: Pt }) {
  const items = itemsOf(owner);
  const mem = memoriesOf(owner)[0];
  const draw = (i: Item) => <RoomItem key={i.id} item={i} lamp={false} mem={mem} plain />;
  return (
    <Frame label={`${personOf(owner).n}'s room`} className="mt-[-10px] block h-[236px] w-full">
      <Shell theme={personOf(owner).theme} />
      {items.filter((i) => ITEMS[i.k].wall).map(draw)}
      {items.filter((i) => ITEMS[i.k].flat).map(draw)}
      {sortDepth([...items.filter(blocks).map(box), standing({ id: owner, x: at[0], y: at[1] })]).map((b) =>
        b.item ? draw(b.item) : b.who ? <PersonHere key={b.key} who={b.who} plain /> : null,
      )}
    </Frame>
  );
}

/** Where a tap or finger is, in room space. */
function pointIn(svg: SVGSVGElement, e: { clientX: number; clientY: number }): Pt {
  const floor = svg.querySelector<SVGGElement>("[data-floor]");
  const m = floor?.getScreenCTM()?.inverse();
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  return [p.x, p.y];
}
const toCell = ([x, y]: Pt): Pt => [(x / TX + y / TY) / 2, (y / TY - x / TX) / 2];

export function Room({ owner }: { owner: string }) {
  const s = social.use();
  const { edit, as } = ui.use();
  const { people, bubble } = stage.use();
  const drag = useRef<{ item: Item; dx: number; dy: number; before: { items: Item[]; theme: string }; moved: boolean } | null>(null);

  const theme = edit?.theme ?? personOf(owner).theme;
  const items = itemsOf(owner);
  const picked = items.find((i) => i.id === edit?.sel);
  const lamp = !!s.lit?.[owner];
  const mem = memoriesOf(owner)[0];
  const plan = plansOf(owner)[0];
  const day = plan && new Date(plan.at).getDate();
  const fresh = owner === "me" && !as ? s.notes.filter((n) => n.room === "me" && n.t > s.seenNotes).length : 0;
  const draw = (i: Item) => (
    <RoomItem
      key={i.id}
      item={i}
      lamp={lamp}
      editing={!!edit}
      picked={picked?.id === i.id}
      mem={i.k === "frame" ? mem : undefined}
      day={i.k === "board" ? day : undefined}
      fresh={i.k === "mailbox" ? fresh : 0}
    />
  );
  const speaker = people.find((p) => p.id === bubble?.id);

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (!edit) return;
    const at = pointIn(e.currentTarget, e);
    const id = (e.target as Element).closest<SVGGElement>("[data-item]")?.dataset.item;
    const item = edit.items.find((i) => i.id === id);
    const floorTap = !item || (item.id !== picked?.id && ITEMS[item.k].flat && picked && !ITEMS[picked.k].flat);
    if (floorTap) {
      if (!picked || ITEMS[picked.k].wall) return;
      const [x, y] = toCell(at).map(Math.floor);
      if (fits(edit.items, picked, x, y)) placeItem(picked.id, { x, y });
      else if (x < 0 || y < 0 || x >= N || y >= N) selectItem(null);
      return;
    }
    const [ix, iy] = itemPos(item);
    drag.current = { item, dx: at[0] - ix, dy: at[1] - iy, before: { items: edit.items, theme: edit.theme }, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (picked?.id !== item.id) selectItem(item.id);
  }
  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d || !edit) return;
    const at = pointIn(e.currentTarget, e);
    const x = at[0] - d.dx;
    const y = at[1] - d.dy;
    if (ITEMS[d.item.k].wall) {
      const near = [0, 1, 2, 3, 4, 5]
        .map((slot) => ({ slot, far: Math.hypot(...(itemPos({ ...d.item, s: slot }).map((v, n) => v - [x, y][n]) as Pt)) }))
        .sort((a, b) => a.far - b.far)[0].slot;
      if (near === d.item.s || edit.items.some((i) => i.s === near && i.id !== d.item.id)) return;
      d.item = { ...d.item, s: near };
    } else {
      const [cx, cy] = toCell([x, y]).map(Math.round);
      if ((cx === d.item.x && cy === d.item.y) || !fits(edit.items, d.item, cx, cy)) return;
      d.item = { ...d.item, x: cx, y: cy };
    }
    d.moved = true;
    placeItem(d.item.id, d.item, false);
  }
  function onPointerUp() {
    if (drag.current?.moved) rememberDrag(drag.current.before);
    drag.current = null;
  }
  function onClick(e: React.MouseEvent<SVGSVGElement>) {
    if (edit || !people.length) return;
    const [x, y] = toCell(pointIn(e.currentTarget, e)).map(Math.floor);
    if (x >= 0 && y >= 0 && x < N && y < N) walk("me", x, y);
  }
  function onKeyDown(e: KeyboardEvent) {
    const by = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, Pt>)[e.key];
    if (!by || !picked) return;
    e.preventDefault();
    nudge(...by);
  }

  return (
    <Frame
      label={owner === "me" ? "My room" : `${personOf(owner).n}'s room`}
      className={cn("room block h-auto max-h-[66vh] w-full split:max-h-full", edit && "room-editing")}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <Shell theme={theme} />
      {edit
        ? Array.from({ length: N * N }, (_, n) => {
            const x = n % N;
            const y = Math.floor(n / N);
            const free = picked && !ITEMS[picked.k].wall && fits(items, picked, x, y);
            return (
              <polygon
                key={n}
                points={[P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)].join(" ")}
                fill={free ? "#fff" : "none"}
                fillOpacity={0.38}
                stroke="#fff"
                strokeOpacity={0.7}
              />
            );
          })
        : null}
      {items.filter((i) => ITEMS[i.k].wall).map(draw)}
      {items.filter((i) => ITEMS[i.k].flat).map(draw)}
      {sortDepth([...items.filter(blocks).map(box), ...(edit ? [] : people.map(standing))]).map((b) =>
        b.item ? draw(b.item) : b.who ? <PersonHere key={b.key} who={b.who} /> : null,
      )}
      {lamp && !edit ? (
        <g pointerEvents="none">
          <rect x={-3000} y={-3000} width={6000} height={6000} fill="#141B3A" opacity={0.42} />
          {items
            .filter((i) => LIGHTS[i.k])
            .map((i) => {
              const [x, y] = itemPos(i);
              const side = i.k === "lights" ? (slotAt(i.s).left ? -30 : 30) : 0;
              return <circle key={i.id} cx={x + side} cy={y - LIGHTS[i.k].up} r={LIGHTS[i.k].r} fill="url(#glow)" />;
            })}
        </g>
      ) : null}
      {speaker && bubble && !edit ? <Bubble who={speaker} text={bubble.x} /> : null}
    </Frame>
  );
}
