"use client";

import { ArrowLeft, Ellipsis, Eye, List, Pause, Pencil, Play, Plus, Undo2, Waves } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { THEMES } from "@/lib/social/art";
import { go, lookThrough, startEdit, surf, toggleSong, undo } from "@/lib/social/actions";
import { openSheet, personOf, roomClosed, social, songOf, ui } from "@/lib/social/store";
import { KinsSwitcher } from "./kins-switcher";
import { Thing } from "./parts";
import { Room } from "./room";
import { GlassCircle, GlassPill, ProfileCircle, TopBar } from "./top-bar";

/** The big coloured stage with the room on it, and the glass buttons that float over it. */
export function Hero({ owner, top }: { owner: string; /** Replaces the buttons at the top (first visit). */ top?: ReactNode }) {
  const { edit, as, playing } = ui.use();
  const me = personOf(owner);
  const theme = THEMES[edit?.theme ?? me.theme];
  const song = songOf(me.song);
  const on = playing === song.id;
  const closed = roomClosed();

  return (
    <div className="relative overflow-hidden split:grid split:h-dvh split:items-center" style={{ background: theme.bg }}>
      {top ?? <HeroTop owner={owner} />}
      {closed ? (
        <Thing k="door" className="mx-auto my-24 h-[210px]" />
      ) : (
        <div
          className={cn(
            "pt-[max(52px,calc(36px+env(safe-area-inset-top)))] pb-10 split:h-dvh split:py-3 split:[&>svg]:h-full!",
            owner === "me" && !top && !edit && "split:pb-[72px]", // clear of the tab bar
          )}
        >
          <Room owner={owner} />
        </div>
      )}
      {edit || closed || top ? null : (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-4 bottom-3.5 z-10 flex items-center justify-between gap-2.5 [&>*]:pointer-events-auto",
            owner === "me" && "split:bottom-[72px]",
          )}
        >
          <GlassPill onClick={() => toggleSong(song.id)} label={`${on ? "Stop" : "Play"} ${song.n}`} className="max-w-[70%]">
            {on ? <Pause className="size-4" fill="currentColor" aria-hidden /> : <Play className="size-4" fill="currentColor" aria-hidden />}
            <span className="truncate">{song.n}</span>
            {on ? <SoundBars /> : null}
          </GlassPill>
          {owner === "me" && !as ? (
            <GlassCircle label="Create" onClick={() => openSheet({ k: "create" })}>
              <Plus aria-hidden />
            </GlassCircle>
          ) : null}
        </div>
      )}
    </div>
  );
}

const SoundBars = () => (
  <span aria-hidden className="flex h-3.5 items-end gap-0.5">
    {[0.6, 0.45, 0.75].map((speed) => (
      <span key={speed} className="kp-dance h-full w-[3px] origin-bottom rounded-full bg-current" style={{ "--kp-dance-speed": `${speed}s` } as React.CSSProperties} />
    ))}
  </span>
);

function HeroTop({ owner }: { owner: string }) {
  const { edit, as } = ui.use();
  const { lit, me } = social.use();
  if (edit)
    return (
      <TopBar
        floating
        left={
          <GlassPill onClick={undo} disabled={!edit.past.length}>
            <Undo2 className="size-5" aria-hidden /> Undo
          </GlassPill>
        }
        right={
          <GlassPill onClick={() => openSheet({ k: "list" })}>
            <List className="size-5" aria-hidden /> List
          </GlassPill>
        }
      />
    );
  if (as)
    return (
      <TopBar
        floating
        left={
          <GlassPill onClick={() => lookThrough(null)}>
            <Eye className="size-5" aria-hidden /> Seen by {as === "circle" ? "my circle" : "anyone"}. Stop
          </GlassPill>
        }
        right={null}
      />
    );
  if (owner !== "me")
    return (
      <TopBar
        floating
        left={
          <GlassCircle label="Back" onClick={() => (history.length > 1 ? history.back() : go("home"))}>
            <ArrowLeft aria-hidden />
          </GlassCircle>
        }
        right={
          <>
            <GlassCircle label="Surf to another room" onClick={surf}>
              <Waves aria-hidden />
            </GlassCircle>
            <GlassCircle label="More" onClick={() => openSheet({ k: "more", who: owner })}>
              <Ellipsis aria-hidden />
            </GlassCircle>
          </>
        }
      />
    );
  return (
    <TopBar
      floating
      left={<KinsSwitcher onDark={!!lit?.me || me.theme === "night"} />}
      right={
        <>
          <GlassCircle label="Edit my room" onClick={startEdit}>
            <Pencil aria-hidden />
          </GlassCircle>
          <ProfileCircle />
        </>
      }
    />
  );
}
