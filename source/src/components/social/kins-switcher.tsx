"use client";

/*
 * The Kinsocial logo, top left, in a glass pill with a chevron: opens the Kins products switcher.
 * The same as in Kinsmusic (source/src/components/music/kins-switcher.tsx); keep the two alike.
 * Phones: a liquid glass bottom sheet. From 768px up: a glass dropdown under the pill.
 * No title and no Kinsocial item: it only lists the places you can go.
 */
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/format";
import { BottomSheet } from "./bottom-sheet";
import { GLASS } from "./glass";
import wordmark from "./kinsocial-wordmark-pill.png";

const PRODUCTS = [
  { name: "Kinsppl", href: "https://kinsppl.com/" },
  { name: "Kinsmusic", href: "https://music.kinsppl.com/" },
  { name: "Kinshop", href: "https://shop.kinsppl.com/" },
  { name: "Kinspuzzle", href: "https://puzzle.kinsppl.com/" },
  { name: "Kinscoin", href: "https://coin.kinsppl.com/" },
  { name: "Kinship", href: "https://kinship.kinsppl.com/" },
];

/** The Kinsocial wordmark, with letters the same size as the Kinsmusic one. */
export const Logo = ({ className }: { className?: string }) => <Image src={wordmark} alt="Kinsocial" className={cn("h-[27px] w-auto max-[349px]:h-[22px] md:h-[30px]", className)} priority />;

/*
 * Stand-in shapes until the real 3D logos arrive: soft, lit shapes that hint at each product.
 * Copied from Kinsmusic, with a music note added for Kinsmusic itself.
 */
function Shape({ name }: { name: string }) {
  const id = name.toLowerCase();
  const ball = (cx: number, cy: number, r: number, a: string, b: string, k: string) => (
    <>
      <defs>
        <radialGradient id={`${id}-${k}`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-${k})`} />
    </>
  );
  const grad = (k: string, a: string, b: string) => (
    <defs>
      <linearGradient id={`${id}-${k}`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor={a} />
        <stop offset="1" stopColor={b} />
      </linearGradient>
    </defs>
  );
  switch (name) {
    case "Kinsppl":
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {ball(22, 24, 11, "#8fb2ff", "#1d3f9a", "a")}
          {ball(40, 27, 9, "#c3d4ff", "#3b62c4", "b")}
          {grad("c", "#4f77e0", "#14307e")}
          <path d="M6 54c0-10 7.5-17 16-17s16 7 16 17z" fill={`url(#${id}-c)`} />
          <path d="M30 54c1-8 5.5-13.5 10-13.5S53 46 54 54z" fill="#5b80dc" opacity=".9" />
        </svg>
      );
    case "Kinshop":
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {grad("a", "#ff9fc3", "#b8285c")}
          <path d="M21 22v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#8f1f49" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="10" y="20" width="40" height="34" rx="9" fill={`url(#${id}-a)`} />
          <rect x="15" y="24" width="30" height="7" rx="3.5" fill="#fff" opacity=".35" />
        </svg>
      );
    case "Kinsmusic":
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {grad("a", "#5f86e8", "#0b2264")}
          <path d="M20 43V15.500c0-1.700 1.100-3.200 2.800-3.600l23-5.700c2.300-.6 4.200 1 4.200 3.300V37h-7V19.500l-16 4V43z" fill={`url(#${id}-a)`} />
          <path d="M22.500 15.200l24-6" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".4" />
          {ball(18, 45, 9.5, "#8fb2ff", "#14307e", "b")}
          {ball(41, 39, 9.5, "#8fb2ff", "#14307e", "c")}
        </svg>
      );
    case "Kinspuzzle":
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {grad("a", "#b3adff", "#4a40b0")}
          {/* A puzzle piece: a square with a knob on top and on the right. */}
          <path d="M10 18h12a6 6 0 1 1 12 0h12v12a6 6 0 1 1 0 12v12H10z" fill={`url(#${id}-a)`} stroke="#3c3489" strokeWidth="1" strokeLinejoin="round" />
          <path d="M14 22h8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".45" />
        </svg>
      );
    case "Kinship": // two people whose bodies join into one heart
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          <defs><radialGradient id={`${id}-a`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ffd0a1"/><stop offset="1" stopColor="#e8720c"/></radialGradient></defs><circle cx="17.5" cy="11.5" r="7.5" fill={`url(#${id}-a)`}/><defs><radialGradient id={`${id}-b`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ffb27a"/><stop offset="1" stopColor="#c2570c"/></radialGradient></defs><circle cx="42.5" cy="11.5" r="7.5" fill={`url(#${id}-b)`}/><defs><linearGradient id={`${id}-c`} gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="36" y2="56"><stop offset="0" stopColor="#ffb066"/><stop offset="1" stopColor="#e8720c"/></linearGradient></defs><defs><linearGradient id={`${id}-d`} gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="36" y2="56"><stop offset="0" stopColor="#ff9450"/><stop offset="1" stopColor="#b34700"/></linearGradient></defs><path d="M30 56C16 47.500 6 39.500 6 31c0-6.500 5-10.500 11-10.500 6 0 10.500 3.500 13 8.500z" fill={`url(#${id}-c)`}/><path d="M30 56c14-8.500 24-16.500 24-25 0-6.500-5-10.500-11-10.500-6 0-10.500 3.500-13 8.500z" fill={`url(#${id}-d)`}/><path d="M11 30c.5-3 2.500-4.700 5.500-5" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".5"/>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 60 60" className="size-full">
          {grad("a", "#b8730e", "#7a4806")}
          <ellipse cx="30" cy="33" rx="23" ry="23" fill={`url(#${id}-a)`} />
          {ball(30, 30, 23, "#ffe39a", "#d99a1e", "b")}
          <circle cx="30" cy="30" r="16.5" fill="none" stroke="#b9800f" strokeWidth="2" opacity=".7" />
          <text x="30" y="37" textAnchor="middle" fontSize="20" fontWeight="700" fill="#a46a08" fontFamily="Georgia, serif">
            k
          </text>
        </svg>
      );
  }
}

function Grid({ compact }: { compact?: boolean }) {
  return (
    // Three a row; the last row is centred.
    <nav aria-label="Kins products" className="flex flex-wrap justify-center gap-x-2 gap-y-1">
      {PRODUCTS.map((p) => (
        <a key={p.name} href={p.href} className="flex w-[calc((100%-16px)/3)] flex-col items-center gap-2 rounded-[18px] px-1 py-2.5 hover:bg-black/[0.04] active:opacity-60">
          <span aria-hidden className={cn(compact ? "size-12" : "size-[60px]", "block drop-shadow-[0_6px_8px_rgb(0_0_0/0.22)]")}>
            <Shape name={p.name} />
          </span>
          <span className="text-[14px] leading-[18px] font-semibold text-ink">{p.name}</span>
        </a>
      ))}
    </nav>
  );
}

const WIDE = "(min-width: 768px)";
const watchWidth = (fn: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

export function KinsSwitcher() {
  const wide = useSyncExternalStore(
    watchWidth,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  // Where the dropdown goes, or null while closed. It is pinned to the screen, outside the room, so nothing covers it.
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setAt(null);

  useEffect(() => {
    if (!at || !wide) return;
    const away = (e: PointerEvent) => {
      const to = e.target as Node;
      if (!pill.current?.contains(to) && !panel.current?.contains(to)) setAt(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAt(null);
      pill.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [at, wide]);

  return (
    <>
      <button
        ref={pill}
        type="button"
        aria-haspopup={wide ? "true" : "dialog"}
        aria-expanded={!!at}
        aria-label="Kinsocial. Kins products"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setAt(at ? null : { top: r.bottom + 10, left: r.left });
        }}
        className={cn(GLASS, "flex h-11 shrink-0 items-center gap-1.5 rounded-full ps-3.5 pe-2.5 active:opacity-70 md:h-12 max-[349px]:gap-[3px] max-[349px]:ps-2.5 max-[349px]:pe-1.5")}
      >
        <Logo />
        <ChevronDown aria-hidden className="size-[18px] text-[#000d33]/70" strokeWidth={2.4} />
      </button>
      {at && wide
        ? createPortal(
            <div ref={panel} style={at} className="kp-glass-sheet fixed z-[60] w-[360px] rounded-[24px] bg-[rgb(248_248_252/0.9)]! p-3">
              <Grid compact />
            </div>,
            document.body,
          )
        : null}
      {at && !wide
        ? createPortal(
            <BottomSheet glass title="Kins products" onClose={close}>
              <Grid />
            </BottomSheet>,
            document.body,
          )
        : null}
    </>
  );
}
