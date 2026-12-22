"use client";

import { Gift, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { ago } from "@/lib/format";
import { askToBeFriends, signGuestbook, visit } from "@/lib/social/actions";
import { MOODS } from "@/lib/social/art";
import { diaryOf, friends, isFriend, isMine, memoriesOf, nameOf, notesOf, openSheet, personOf, plansOf, roomClosed, social, ui } from "@/lib/social/store";
import { SocialTabBar, WriteBar } from "./bottom-bar";
import { EditPanel } from "./edit-panel";
import { Hero } from "./hero";
import { Card, DemoNote, Empty, Head, MemoryTile, NoteRow, PlanCard, Section, SeenBy, Small, Swipe, TextButton, Title } from "./parts";

/** The room on top (on the left on wide screens), everything about it underneath. */
export const RoomLayout = ({ hero, children }: { hero: ReactNode; children: ReactNode }) => (
  <main className="split:grid split:h-dvh split:grid-cols-[1.15fr_1fr]">
    {hero}
    <div className="split:h-dvh split:overflow-y-auto">{children}</div>
  </main>
);

export function HomeView() {
  const { edit } = ui.use();
  return (
    <>
      <RoomLayout hero={<Hero owner="me" />}>{edit ? <EditPanel /> : <About owner="me" />}</RoomLayout>
      {edit ? null : <SocialTabBar />}
    </>
  );
}

export function FriendView({ owner }: { owner: string }) {
  const name = nameOf(owner);
  return (
    <>
      <RoomLayout hero={<Hero owner={owner} />}>
        <About owner={owner} />
      </RoomLayout>
      <WriteBar
        key={owner}
        beside
        placeholder={`Leave ${name} a note`}
        max={140}
        onSend={(text) => signGuestbook(owner, text)}
        lead={
          <button type="button" onClick={() => openSheet({ k: "gift", who: owner })} aria-label="Give a gift" className="kp-ib light round52">
            <Gift className="size-[22px]" aria-hidden />
          </button>
        }
      />
    </>
  );
}

function About({ owner }: { owner: string }) {
  const s = social.use();
  const { as } = ui.use();
  const mine = isMine(owner);
  const person = personOf(owner);
  const wrap = "flex flex-col gap-[18px] px-4 pt-[18px] pb-[calc(96px+env(safe-area-inset-bottom))] split:pr-[max(1.5rem,env(safe-area-inset-right))] split:pl-6 split:pt-7";

  if (roomClosed())
    return (
      <div className={wrap}>
        <Title>This room is closed</Title>
        <p className="text-muted">{as === "circle" ? "Your circle" : "Strangers"} would see only the door.</p>
      </div>
    );

  const plans = plansOf(owner);
  const memories = memoriesOf(owner);
  const diary = diaryOf(owner);
  const notes = notesOf(owner);
  const past = mine ? s.plans.find((p) => p.done && !p.kept && p.rsvp.me === "yes") : undefined;
  const asked = !!s.fr[owner]?.ask;
  const free = person.free && `, ${person.free[0].toLowerCase()}${person.free.slice(1)}`;

  return (
    <div className={wrap}>
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <Title>{owner === "me" ? (s.me.n ? `${s.me.n}'s room` : "My room") : `${person.n}'s room`}</Title>
          <p className="text-muted">
            {MOODS[person.mood]}
            {free}
          </p>
        </div>
        {mine ? (
          <button type="button" onClick={() => openSheet({ k: "mood" })} className="b secondary compact">
            Set mood
          </button>
        ) : owner !== "me" && !isFriend(owner) ? (
          <button type="button" disabled={asked} onClick={() => askToBeFriends(owner)} className="b secondary compact disabled:opacity-50">
            {asked ? "Asked" : "Add friend"}
          </button>
        ) : null}
      </header>

      {mine ? (
        <Swipe className="gap-4! text-[13px] leading-4">
          {friends().map((id) => (
            <button key={id} type="button" onClick={() => visit(id)} className="flex flex-col items-center gap-1.5">
              <Head id={id} size={60} />
              {nameOf(id)}
            </button>
          ))}
          <button type="button" onClick={() => openSheet({ k: "invite" })} className="flex flex-col items-center gap-1.5">
            <span className="grid size-[60px] place-items-center rounded-full bg-surface">
              <Plus className="size-[22px]" aria-hidden />
            </span>
            Invite
          </button>
        </Swipe>
      ) : null}

      {past ? (
        <Card className="flex flex-col gap-1">
          <b className="font-semibold">How was {past.title}?</b>
          <Small>Keep it on your wall as a photo.</Small>
          <button type="button" onClick={() => openSheet({ k: "newMemory", plan: past.id })} className="b primary mt-2.5">
            Add memory
          </button>
        </Card>
      ) : null}

      {plans.length || mine ? (
        <Section title="Plans">
          {plans.length ? (
            plans.map((p) => <PlanCard key={p.id} plan={p} />)
          ) : (
            <Empty text="Nothing planned yet." action="Make a plan" onClick={() => openSheet({ k: "newPlan" })} />
          )}
        </Section>
      ) : null}

      {memories.length || mine ? (
        <Section title="Memories">
          {memories.length ? (
            <Swipe className="items-start pb-0.5!">
              {memories.map((m) => (
                <MemoryTile key={m.id} m={m} className="w-[136px]" />
              ))}
            </Swipe>
          ) : (
            <Empty text="Your photos hang on the wall here." action="Add a memory" onClick={() => openSheet({ k: "newMemory" })} />
          )}
        </Section>
      ) : null}

      {diary.length || mine ? (
        <Section title="Diary" more={mine ? <TextButton onClick={() => openSheet({ k: "newDiary" })}>Write</TextButton> : null}>
          {diary.slice(0, 2).map((d) => (
            <Card key={d.id}>
              <p>{d.x}</p>
              <Small>{ago(d.t)}</Small>
              {mine ? <SeenBy vis={d.vis} /> : null}
            </Card>
          ))}
        </Section>
      ) : null}

      <Section title="Guestbook" more={mine && notes.length > 3 ? <TextButton onClick={() => openSheet({ k: "notes" })}>See all</TextButton> : null}>
        {notes.length ? (
          <Card className="flex flex-col gap-5">
            {notes.slice(0, mine ? 3 : 6).map((n) => (
              <NoteRow key={n.id} note={n} />
            ))}
          </Card>
        ) : (
          <Empty text={owner === "me" ? "No notes yet." : "Be the first to write here."} />
        )}
      </Section>

      {mine ? (
        <Card className="flex items-center gap-3.5">
          <b className="text-[34px] leading-[38px] font-light">{s.visits}</b>
          <span>
            visits this week
            <Small>Only you can see this number.</Small>
          </span>
        </Card>
      ) : null}
      <DemoNote />
    </div>
  );
}
