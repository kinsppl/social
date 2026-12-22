"use client";

import { Coins, Music, Palette, ShoppingBag, UserRound, UsersRound } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import logo from "./kinsppl-k-navy.png";
import { GLASS } from "./glass";
import { cn } from "@/lib/format";
import { openSheet } from "@/lib/social/store";

/*
 * The top row, laid out like Kinsmusic: the logo on the left, round glass buttons on the right and
 * the profile circle last. On a room it floats over the room; on the other screens it sits on the page.
 */

/** The other Kinsppl sites: the same tiles, colours and order as in the Kinsmusic profile sheet. */
export const SITES = [
  { name: "Kinsppl", href: "https://kinsppl.com/", bg: "bg-[#185FA5]", Icon: UsersRound },
  { name: "Kinshop", href: "https://shop.kinsppl.com/", bg: "bg-[#C2386B]", Icon: ShoppingBag },
  { name: "Kinsmusic", href: "https://music.kinsppl.com/", bg: "bg-[#0F6E56]", Icon: Music },
  { name: "Kinsdesign", href: "https://design.kinsppl.com/", bg: "bg-[#534AB7]", Icon: Palette },
  { name: "Kinscoin", href: "https://coin.kinsppl.com/", bg: "bg-[#A35A08]", Icon: Coins },
] as const;

export const Logo = () => (
  <span className="flex items-center gap-2 text-[19px] leading-6 font-semibold tracking-[-0.02em] text-[#0c2340]">
    <Image src={logo} alt="Kinsppl" className="h-7 w-auto" priority />
    Kinsocial
  </span>
);

const round = "grid size-11 shrink-0 place-items-center rounded-full sm:size-12";
export const GlassCircle = ({ label, onClick, children, className }: { label: string; onClick: () => void; children: ReactNode; className?: string }) => (
  <button type="button" aria-label={label} onClick={onClick} className={cn(GLASS, round, "[&>svg]:size-[22px]", className)}>
    {children}
  </button>
);
export const GlassPill = ({
  onClick,
  children,
  className,
  label,
  disabled,
}: {
  onClick: () => void;
  children: ReactNode;
  className?: string;
  label?: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(GLASS, "flex h-11 min-w-0 items-center gap-2 rounded-full px-4 text-[16px] leading-5 font-semibold disabled:opacity-50 sm:h-12 [&>svg]:shrink-0", className)}
  >
    {children}
  </button>
);

export const ProfileCircle = () => (
  <GlassCircle label="Menu" onClick={() => openSheet({ k: "menu" })}>
    <UserRound aria-hidden />
  </GlassCircle>
);

export const TopBar = ({ left, right, floating }: { left: ReactNode; right: ReactNode; floating?: boolean }) => (
  <header
    className={cn(
      "flex items-center justify-between gap-2 pt-[max(16px,env(safe-area-inset-top))]",
      floating && "pointer-events-none absolute inset-x-0 top-0 z-10 pr-4 pl-[max(1rem,env(safe-area-inset-left))] [&>*]:pointer-events-auto",
    )}
  >
    {left}
    <div className="flex items-center gap-1.5 sm:gap-2">{right}</div>
  </header>
);
