"use client";

import { ChevronRight, Globe, LockKeyhole, MessageCircle, Star, UsersRound, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ago, cn, hour } from "@/lib/format";
import { answerPlan, isSaved, visit } from "@/lib/social/actions";
import { person, pic, THEMES, thumb } from "@/lib/social/art";
import { VIS } from "@/lib/social/data";
import { isMine, nameOf, openSheet, personOf } from "@/lib/social/store";
import type { Look, Memory, Mood, Note, Picture, Plan, Visibility } from "@/lib/social/types";

/* The small pieces every Kinsocial screen is built from. */

const Svg = ({ html, className }: { html: string; className?: string }) => <span aria-hidden className={className} dangerouslySetInnerHTML={{ __html: html }} />;

export function Face({ look, mood, size = 44, bg = "#C9CCD8", className }: { look: Look; mood: Mood; size?: number; bg?: string; className?: string }) {
  return (
    <svg
      viewBox="-29 -86 58 58"
      width={size}
      height={size}
      aria-hidden
      className={cn("block shrink-0 rounded-full", className)}
      style={{ background: bg }}
      dangerouslySetInnerHTML={{ __html: person(look, mood) }}
    />
  );
}
export function Head({ id, size, className }: { id: string; size?: number; className?: string }) {
  const p = personOf(id);
  return <Face look={p.av} mood={p.mood} size={size} bg={THEMES[p.theme].a} className={className} />;
}
/** A face that walks you into that person's room. */
export const HeadLink = ({ id, size }: { id: string; size?: number }) => (
  <button type="button" onClick={() => visit(id)} aria-label={`Visit ${nameOf(id)}`} className="shrink-0 rounded-full">
    <Head id={id} size={size} />
  </button>
);

/** The design system's neumorphic pill: picked presses in. */
export const Pill = ({ on, onClick, children, className }: { on?: boolean; onClick: () => void; children: ReactNode; className?: string }) => (
  <button type="button" aria-pressed={!!on} onClick={onClick} className={cn("lit-pill filter shrink-0 whitespace-nowrap", className)}>
    {children}
  </button>
);
/** Two or three equal pills side by side. */
export const PillGrid = ({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) => (
  <div className={cn("grid gap-x-2.5 gap-y-3 pb-1.5 [&>*]:px-1! [&>*]:text-[15px]! max-[350px]:[&>*]:text-[13px]!", cols === 2 ? "grid-cols-2" : "grid-cols-3")}>{children}</div>
);
/** A row that swipes sideways, edge to edge. */
export const Swipe = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pt-0.5 pb-3.5 [&>*]:shrink-0", className)}>{children}</div>
);

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("card w-full p-4", className)}>{children}</div>;
export const Small = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("block text-[13px] leading-[18px] font-normal text-muted", className)}>{children}</span>
);
export const Title = ({ children }: { children: ReactNode }) => <h1 className="text-[22px] leading-7 font-semibold tracking-[-0.01em]">{children}</h1>;
export const TextButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="b text self-start">
    {children}
  </button>
);

export function Section({ title, more, children }: { title: string; more?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="flex min-h-6 items-center justify-between text-[17px] leading-6 font-semibold">
        {title}
        {more}
      </h2>
      {children}
    </section>
  );
}
export const Empty = ({ text, action, onClick }: { text: string; action?: string; onClick?: () => void }) => (
  <Card className="flex flex-col text-muted">
    <p>{text}</p>
    {action && onClick ? <TextButton onClick={onClick}>{action}</TextButton> : null}
  </Card>
);
export const DemoNote = ({ children = "Demo: friends are sample people and answer by themselves." }: { children?: string }) => (
  <p className="py-2 text-center text-[13px] leading-[18px] text-muted">{children}</p>
);

/* ----------------------------------- Rows ----------------------------------- */

export const Rows = ({ children }: { children: ReactNode }) => <div className="card divide-y divide-line-soft px-4 py-1">{children}</div>;
export const rowClass = "flex min-h-14 w-full items-center gap-3 py-2 text-start";
export function Row({
  Icon,
  lead,
  label,
  sub,
  value,
  onClick,
}: {
  Icon?: LucideIcon;
  lead?: ReactNode;
  label: string;
  sub?: string;
  value?: string | number;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={rowClass}>
      {Icon ? <Icon className="size-5 shrink-0" aria-hidden /> : lead}
      <span className="min-w-0 flex-1">
        {label}
        {sub ? <Small>{sub}</Small> : null}
      </span>
      {value || value === 0 ? <Small className="whitespace-nowrap">{value}</Small> : null}
      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
    </button>
  );
}
export function Switch({ on, label, sub, lead, onClick }: { on: boolean; label: string; sub?: string; lead?: ReactNode; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className={rowClass}>
      {lead}
      <span className="min-w-0 flex-1">
        {label}
        {sub ? <Small>{sub}</Small> : null}
      </span>
      <span aria-hidden className={cn("h-[30px] w-[50px] shrink-0 rounded-full p-0.5 transition-colors", on ? "bg-accent" : "bg-ios-gray")}>
        <span className={cn("block size-[26px] rounded-full bg-white transition-transform", on && "translate-x-5")} />
      </span>
    </button>
  );
}

/* --------------------------------- Pictures --------------------------------- */

export const Shot = ({ m, className }: { m: Picture; className?: string }) => <Svg html={pic(m)} className={cn("kp-photo block", className)} />;
export const Thing = ({ k, className }: { k: string; className?: string }) => <Svg html={thumb(k)} className={cn("block [&>svg]:size-full", className)} />;
export const SavedStar = ({ id }: { id: string }) => <Star className="size-[18px]" fill={isSaved(id) ? "currentColor" : "none"} aria-hidden />;

export const MemoryTile = ({ m, className }: { m: Memory; className?: string }) => (
  <button type="button" onClick={() => openSheet({ k: "memory", id: m.id })} className={cn("text-start text-[13px] leading-[17px]", className)}>
    <Shot m={m} className="mb-[7px] aspect-square w-full" />
    {m.c}
  </button>
);

/* ------------------------------ Who can see it ------------------------------ */

export const VIS_ICONS: Record<Visibility, LucideIcon> = { private: LockKeyhole, circle: UsersRound, public: Globe };
export function SeenBy({ vis }: { vis: Visibility }) {
  const Icon = VIS_ICONS[vis];
  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-muted">
      <Icon className="size-[13px]" aria-hidden /> {VIS[vis][0]}
    </span>
  );
}
export const PickVisibility = ({ value, onPick }: { value: Visibility; onPick: (v: Visibility) => void }) => (
  <PillGrid>
    {(Object.keys(VIS) as Visibility[]).map((v) => (
      <Pill key={v} on={value === v} onClick={() => onPick(v)}>
        {VIS[v][0]}
      </Pill>
    ))}
  </PillGrid>
);
/** The bigger version, with a line of explanation: who can come into my room. */
export const PickRoomVisibility = ({ value, onPick }: { value: Visibility; onPick: (v: Visibility) => void }) => (
  <div className="flex flex-col gap-2">
    {(Object.keys(VIS) as Visibility[]).map((v) => {
      const Icon = VIS_ICONS[v];
      return (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)} className={cn("kp-place gap-3.5! px-4! py-3!", value === v && "on")}>
          <Icon className="size-5" aria-hidden />
          <span>
            <b className="block font-semibold">{VIS[v][0]}</b>
            <Small>{v === "private" ? "Nobody else can enter" : VIS[v][1]}</Small>
          </span>
        </button>
      );
    })}
  </div>
);

/* ------------------------------ Plans and notes ----------------------------- */

export const Rsvp = ({ plan }: { plan: Plan }) => (
  <PillGrid>
    {(
      [
        ["yes", "Going"],
        ["maybe", "Maybe"],
        ["no", "Can't"],
      ] as const
    ).map(([v, label]) => (
      <Pill key={v} on={plan.rsvp.me === v} onClick={() => answerPlan(plan.id, v)}>
        {label}
      </Pill>
    ))}
  </PillGrid>
);

export function PlanCard({ plan, inside }: { plan: Plan; inside?: boolean }) {
  const going = Object.keys(plan.rsvp).filter((id) => plan.rsvp[id] === "yes");
  const when = new Date(plan.at);
  return (
    <article className={cn("flex w-full flex-col gap-3.5", inside ? "rounded-2xl bg-app p-3" : "card p-4")}>
      <button type="button" onClick={() => openSheet({ k: "plan", id: plan.id })} className="flex items-center gap-3 text-start">
        <span className={cn("grid h-[52px] w-12 shrink-0 place-content-center rounded-[14px] text-center text-[12px] leading-[14px]", inside ? "bg-surface" : "bg-app")}>
          <b className="text-[20px] leading-[22px] font-semibold">{when.getDate()}</b>
          {when.toLocaleDateString("en-CA", { month: "short" })}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block font-semibold">{plan.title}</b>
          <Small>
            {hour(plan.at)} at {plan.place}
          </Small>
        </span>
        <span className="flex pl-2">
          {going.slice(0, 3).map((id) => (
            <Head key={id} id={id} size={28} className="-ml-2 border-2 border-white" />
          ))}
        </span>
      </button>
      {plan.host !== "me" ? <Rsvp plan={plan} /> : null}
    </article>
  );
}

export function NoteRow({ note }: { note: Note }) {
  return (
    <div className="flex items-start gap-2.5">
      <HeadLink id={note.from} size={40} />
      <div className="min-w-0 flex-1">
        <b className="font-semibold">{nameOf(note.from)}</b> <Small className="inline!">{ago(note.t)}</Small>
        <p className="[overflow-wrap:anywhere]">{note.x}</p>
        {note.re ? <p className="mt-1.5 rounded-[14px] bg-app px-3 py-2 [overflow-wrap:anywhere]">{note.re}</p> : null}
      </div>
      {note.room === "me" && isMine("me") ? (
        <button type="button" onClick={() => openSheet({ k: "reply", id: note.id })} aria-label={`Reply to ${nameOf(note.from)}`} className="kp-ib light">
          <MessageCircle className="size-[18px]" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
