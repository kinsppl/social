"use client";

import { moveIn, pickStarter, setMySong, stopMusic, toggleSong } from "@/lib/social/actions";
import { MOODS } from "@/lib/social/art";
import { STARTERS } from "@/lib/social/data";
import { say } from "@/lib/social/room";
import { SONGS } from "@/lib/social/songs";
import { social, ui } from "@/lib/social/store";
import { cn } from "@/lib/format";
import { Hero } from "./hero";
import { Logo } from "./kins-switcher";
import { Pill, PickRoomVisibility, PillGrid, Title } from "./parts";
import { GlassPill, TopBar } from "./top-bar";

/** The first visit: four short steps, and Skip always works. */
export function Onboarding() {
  const s = social.use();
  const { me, step } = s;
  const setMe = (change: Partial<typeof me>) => social.set({ me: { ...me, ...change } });

  const steps = [
    {
      title: "Pick a room",
      sub: "You can change everything later.",
      go: "Choose room",
      body: (
        <PillGrid cols={2}>
          {Object.entries(STARTERS).map(([k, r]) => (
            <Pill key={k} on={(s.starter ?? "cosy") === k} onClick={() => pickStarter(k)}>
              {r.n}
            </Pill>
          ))}
        </PillGrid>
      ),
    },
    {
      title: "Who lives here?",
      sub: "Tap your character to change the look.",
      go: "Move in",
      body: (
        <>
          <input
            value={me.n}
            onChange={(e) => setMe({ n: e.target.value })}
            maxLength={18}
            placeholder="Your name"
            aria-label="Your name"
            autoComplete="given-name"
            className="kp-input h-[52px]! rounded-full! text-[16px]!"
          />
          <PillGrid>
            {["happy", "calm", "thoughtful", "excited", "tired", "missing"].map((m) => (
              <Pill key={m} on={me.mood === m} onClick={() => setMe({ mood: m })}>
                {MOODS[m]}
              </Pill>
            ))}
          </PillGrid>
        </>
      ),
    },
    {
      title: "What is playing?",
      sub: "Guests hear it only when they tap play.",
      go: "Set the mood",
      body: (
        <PillGrid cols={2}>
          {SONGS.slice(0, 4).map((x) => (
            <Pill
              key={x.id}
              on={me.song === x.id}
              onClick={() => {
                setMySong(x.id);
                if (ui.get().playing !== x.id) toggleSong(x.id);
              }}
            >
              {x.n}
            </Pill>
          ))}
        </PillGrid>
      ),
    },
    {
      title: "Who can come in?",
      sub: "Your diary always starts private.",
      go: "Open my door",
      body: <PickRoomVisibility value={s.roomVis} onPick={(roomVis) => social.set({ roomVis })} />,
    },
  ];
  const now = steps[step];
  const next = () => {
    stopMusic();
    setMe({ n: me.n.trim() });
    if (step === steps.length - 1) return moveIn();
    social.set({ step: step + 1 });
    if (step === 0) say("me", "Is this home?", 3500);
  };

  return (
    <main className="flex min-h-dvh flex-col split:grid split:h-dvh split:grid-cols-[1.15fr_1fr]">
      <div className="grid flex-1 [&>div]:grid [&>div]:items-center">
        <Hero owner="me" top={<TopBar floating left={<Logo />} right={<GlassPill onClick={moveIn}>Skip</GlassPill>} />} />
      </div>
      <div className="relative z-10 -mt-7 flex flex-col gap-4 rounded-t-[28px] bg-app px-4 pt-5 pb-[max(18px,env(safe-area-inset-bottom))] split:mt-0 split:h-dvh split:justify-[safe_center] split:overflow-y-auto split:rounded-none split:py-4 split:pr-[max(1.5rem,env(safe-area-inset-right))] split:pl-6 lg:px-10!">
        <div role="img" aria-label={`Step ${step + 1} of ${steps.length}`} className="flex gap-1.5">
          {steps.map((x, i) => (
            <span key={x.title} className={cn("h-1 flex-1 rounded-full", i <= step ? "bg-accent" : "bg-chip")} />
          ))}
        </div>
        <header>
          <Title>{now.title}</Title>
          <p className="text-muted">{now.sub}</p>
        </header>
        {now.body}
        <div className="flex gap-2.5">
          {step ? (
            <button type="button" onClick={() => social.set({ step: step - 1 })} className="b secondary big">
              Back
            </button>
          ) : null}
          <button type="button" onClick={next} className="b primary big flex-1">
            {now.go}
          </button>
        </div>
      </div>
    </main>
  );
}
