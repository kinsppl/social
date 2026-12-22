"use client";

import { ArrowLeft, Book, CalendarDays, DoorOpen, Eye, Globe, Image as Photo, List, Pause, Play, Search, Star, UsersRound, Waves } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ago } from "@/lib/format";
import { myData, openChatWith, sendMessage, surf, toggleSong, visit } from "@/lib/social/actions";
import { MOODS, THEMES } from "@/lib/social/art";
import { PEOPLE } from "@/lib/social/data";
import { exportPage } from "@/lib/social/export";
import { diaryOf, friends, isBlocked, isFriend, memoriesOf, nameOf, notesOf, openInvitations, openSheet, personOf, social, songOf, ui, visLabel } from "@/lib/social/store";
import type { Update } from "@/lib/social/types";
import { SocialTabBar, WriteBar } from "./bottom-bar";
import { Card, DemoNote, Empty, Head, HeadLink, NoteRow, Pill, PlanCard, Row, Rows, Section, Shot, Small, Swipe, Switch, TextButton, Title } from "./parts";
import { KinsSwitcher } from "./kins-switcher";
import { RoomPicture } from "./room";
import { ProfileCircle, TopBar } from "./top-bar";

/** Every screen that is not a room: the logo row, one column of cards, the tab bar. */
function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-[640px] flex-col gap-3.5 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(88px+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
        <TopBar left={<KinsSwitcher />} right={<ProfileCircle />} />
        {children}
      </main>
      <SocialTabBar />
    </>
  );
}

/* ---------------------------------- Activity --------------------------------- */

const Quote = ({ children }: { children?: ReactNode }) => <p className="text-[17px] leading-6 [overflow-wrap:anywhere]">{children}</p>;

function UpdateCard({ a }: { a: Update }) {
  const { playing } = ui.use();
  const { mem, plans } = social.get();
  const memory = mem.find((m) => m.id === a.mem);
  const plan = plans.find((p) => p.id === a.plan);
  const [what, body]: [string, ReactNode] = {
    mood: () => ["changed their mood", <Quote key="b">{a.x}</Quote>] as [string, ReactNode],
    diary: () => ["wrote in their diary", <Quote key="b">{a.x}</Quote>] as [string, ReactNode],
    join: () => ["moved in", <Quote key="b">A new room next to yours.</Quote>] as [string, ReactNode],
    yes: () => ["is coming", <Quote key="b">{a.x}</Quote>] as [string, ReactNode],
    plan: () => ["invited you", plan ? <PlanCard key="b" plan={plan} inside /> : null] as [string, ReactNode],
    song: () =>
      [
        "is playing",
        <button key="b" type="button" onClick={() => toggleSong(a.x ?? "")} className="b secondary compact self-start">
          {playing === a.x ? <Pause className="size-4" fill="currentColor" aria-hidden /> : <Play className="size-4" fill="currentColor" aria-hidden />} {songOf(a.x ?? "").n}
        </button>,
      ] as [string, ReactNode],
    mem: () =>
      [
        "hung a new photo",
        memory ? (
          <button key="b" type="button" onClick={() => openSheet({ k: "memory", id: memory.id })} className="text-start">
            <Shot m={memory} className="mb-2 aspect-[4/3] w-full" />
            {memory.c}
          </button>
        ) : null,
      ] as [string, ReactNode],
  }[a.k]();
  return (
    <article className="card flex flex-col gap-3 p-4">
      <header className="flex items-center gap-2.5">
        <HeadLink id={a.from} />
        <span className="min-w-0 flex-1">
          <b className="font-semibold">{nameOf(a.from)}</b> {what}
          <Small>{ago(a.t)}</Small>
        </span>
        <button type="button" onClick={() => visit(a.from)} className="b secondary compact">
          Visit
        </button>
      </header>
      {body}
    </article>
  );
}

export function ActivityView() {
  const s = social.use();
  const news = s.act.filter((a) => isFriend(a.from) && !isBlocked(a.from) && !s.fr[a.from]?.mute).sort((a, b) => b.t - a.t);
  return (
    <Page>
      <header>
        <Title>Activity</Title>
        <p className="text-muted">Newest first. Tap a face to walk in.</p>
      </header>
      {news.map((a) => (
        <UpdateCard key={a.id} a={a} />
      ))}
      <DemoNote>That is everything. Go see someone.</DemoNote>
    </Page>
  );
}

/* ---------------------------------- Explore ---------------------------------- */

const EXPERIENCES = [
  { n: "Night market walk", what: "Taste five stalls with a local", scene: "soup", place: "Kensington Market" },
  { n: "Song request night", what: "Pick a song, hear it live", scene: "stage", place: "Mel Lastman Square" },
  { n: "Picnic for strangers", what: "Bring one thing to share", scene: "picnic", place: "Trinity Bellwoods Park" },
];

export function ExploreView() {
  const [find, setFind] = useState("");
  const { filter } = ui.use();
  social.use();
  const q = find.toLowerCase();
  const rooms = Object.keys(PEOPLE).filter((id) => PEOPLE[id].pub && !isBlocked(id) && `${PEOPLE[id].n} ${PEOPLE[id].about}`.toLowerCase().includes(q));
  const things = EXPERIENCES.filter((x) => `${x.n} ${x.what} ${x.place}`.toLowerCase().includes(q));
  return (
    <Page>
      <Title>Explore</Title>
      <label className="relative block">
        <Search className="pointer-events-none absolute top-1/2 left-[18px] size-5 -translate-y-1/2" aria-hidden />
        <input
          value={find}
          onChange={(e) => setFind(e.target.value)}
          placeholder="Find a room or a thing to do"
          aria-label="Search"
          autoComplete="off"
          className="kp-input h-[52px]! rounded-full! ps-12! text-[16px]!"
        />
      </label>
      <Swipe className="pb-2!">
        {["All", "Rooms", "Experiences"].map((x) => (
          <Pill key={x} on={filter === x} onClick={() => ui.set({ filter: x })}>
            {x}
          </Pill>
        ))}
      </Swipe>
      {!q && filter !== "Experiences" ? (
        <button type="button" onClick={surf} className="flex items-center gap-3 rounded-[20px] bg-[#3f7391] p-[18px] text-start text-white active:opacity-80">
          <span className="flex-1">
            <b className="block text-[20px] leading-[26px] font-semibold">Surf</b>
            Step through a friend&apos;s door and see where it leads.
          </span>
          <Waves className="size-[30px] shrink-0" aria-hidden />
        </button>
      ) : null}
      {filter !== "Experiences" && rooms.length ? (
        <Section title="Open rooms">
          {rooms.map((id) => (
            <button key={id} type="button" onClick={() => visit(id)} className="card overflow-hidden text-start">
              <span className="pointer-events-none block h-[222px] overflow-hidden" style={{ background: THEMES[PEOPLE[id].theme].bg }}>
                <RoomPicture owner={id} at={PEOPLE[id].at} />
              </span>
              <span className="block px-4 pt-3 pb-3.5">
                <b className="font-semibold">{PEOPLE[id].n}</b>
                <Small>{PEOPLE[id].about}</Small>
              </span>
            </button>
          ))}
        </Section>
      ) : null}
      {filter !== "Rooms" && things.length ? (
        <Section title="Things to do nearby">
          {things.map((x) => (
            <Card key={x.n} className="flex items-center gap-3">
              <Shot m={{ scene: x.scene }} className="size-[68px] shrink-0" />
              <div className="min-w-0 flex-1">
                <b className="font-semibold">{x.n}</b>
                <Small>{x.what}</Small>
                <Small>{x.place}</Small>
              </div>
              <button type="button" onClick={() => openSheet({ k: "newPlan", title: x.n, place: x.place })} className="b secondary compact">
                Plan it
              </button>
            </Card>
          ))}
        </Section>
      ) : null}
      {q && !rooms.length && !things.length ? <Empty text="Nothing by that name." /> : null}
      <DemoNote>Sample rooms and experiences. People choose to be listed here.</DemoNote>
    </Page>
  );
}

/* ----------------------------------- Inbox ----------------------------------- */

export function InboxView() {
  const s = social.use();
  const { chat, filter } = ui.use();
  if (chat) return <Chat id={chat} />;
  const show = (x: string) => filter === "All" || filter === x;
  const rows: { t: number; key: string; body: ReactNode }[] = [];
  if (show("Invitations")) openInvitations().forEach((p) => rows.push({ t: s.act.find((a) => a.plan === p.id)?.t ?? p.at, key: p.id, body: <PlanCard plan={p} /> }));
  if (show("Notes"))
    notesOf("me").forEach((n) =>
      rows.push({
        t: n.t,
        key: n.id,
        body: (
          <Card>
            <NoteRow note={n} />
          </Card>
        ),
      }),
    );
  if (show("Messages"))
    Object.entries(s.th).forEach(([id, list]) => {
      const last = list.at(-1);
      if (!last || isBlocked(id)) return;
      rows.push({
        t: last.t,
        key: id,
        body: (
          <button type="button" onClick={() => openChatWith(id)} className="card flex w-full items-center gap-3 p-4 text-start">
            <Head id={id} size={48} />
            <span className="min-w-0 flex-1">
              <b className="font-semibold">{nameOf(id)}</b>
              <Small className="truncate">
                {last.me ? "You: " : ""}
                {last.x}
              </Small>
            </span>
            {s.unread[id] ? <span role="img" aria-label="New" className="size-2.5 rounded-full bg-bad" /> : <Small>{ago(last.t)}</Small>}
          </button>
        ),
      });
    });
  rows.sort((a, b) => b.t - a.t);
  return (
    <Page>
      <Title>Inbox</Title>
      <Swipe className="pb-2!">
        {["All", "Notes", "Messages", "Invitations"].map((x) => (
          <Pill key={x} on={filter === x} onClick={() => ui.set({ filter: x })}>
            {x}
          </Pill>
        ))}
      </Swipe>
      {rows.length ? rows.map((r) => <div key={r.key}>{r.body}</div>) : <Empty text="You have answered everyone." />}
      <TextButton onClick={() => openSheet({ k: "newMessage" })}>Start a message</TextButton>
    </Page>
  );
}

function Chat({ id }: { id: string }) {
  const list = social.use().th[id] ?? [];
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void end.current?.scrollIntoView({ block: "end" });
  }, [list.length]);
  return (
    <>
      <main className="mx-auto flex w-full max-w-[640px] flex-col gap-3.5 px-4 pb-[calc(96px+env(safe-area-inset-bottom))]">
        <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-app/90 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-2 backdrop-blur-md">
          <button type="button" onClick={() => ui.set({ chat: null })} aria-label="Back" className="kp-ib light">
            <ArrowLeft className="size-5" aria-hidden />
          </button>
          <HeadLink id={id} />
          <h1 className="flex-1 text-[20px] leading-[26px] font-semibold">{nameOf(id)}</h1>
          <button type="button" onClick={() => visit(id)} className="b secondary compact">
            Visit
          </button>
        </header>
        <div className="flex flex-col gap-2">
          {list.length ? (
            list.map((m) => (
              <div key={m.t} className={`kp-bubble text-[16px]! leading-[22px]! [overflow-wrap:anywhere] ${m.me ? "me" : "them"}`}>
                {m.x}
              </div>
            ))
          ) : (
            <div className="kp-sys">Say hello.</div>
          )}
        </div>
        <div ref={end} className="scroll-mb-[110px]" />
      </main>
      <WriteBar key={id} placeholder={`Message ${nameOf(id)}`} max={300} onSend={(text) => sendMessage(id, text)} />
    </>
  );
}

/* ------------------------------------- Me ------------------------------------ */

export function MeView() {
  const s = social.use();
  return (
    <Page>
      <header className="flex items-center gap-3">
        <button type="button" onClick={() => openSheet({ k: "look" })} aria-label="Change your look" className="rounded-full">
          <Head id="me" size={76} />
        </button>
        <div className="min-w-0 flex-1">
          <Title>{s.me.n || "Your name"}</Title>
          <p className="text-muted">{MOODS[personOf("me").mood]}</p>
        </div>
        <button type="button" onClick={() => openSheet({ k: "look" })} className="b secondary compact">
          Edit
        </button>
      </header>
      <Section title="Who sees what">
        <Rows>
          <Row Icon={DoorOpen} label="My room" value={visLabel(s.roomVis)} onClick={() => openSheet({ k: "visibility" })} />
          <Row Icon={Eye} label="See my room as a visitor" onClick={() => openSheet({ k: "asVisitor" })} />
          <Row Icon={UsersRound} label="My circle" value={`${friends().filter((id) => s.fr[id].circle).length} friends`} onClick={() => openSheet({ k: "circle" })} />
        </Rows>
      </Section>
      <Section title="Mine">
        <Rows>
          <Row Icon={CalendarDays} label="Calendar" onClick={() => openSheet({ k: "plans" })} />
          <Row Icon={Star} label="Saved" value={s.saved.length || undefined} onClick={() => openSheet({ k: "saved" })} />
          <Row Icon={Photo} label="Album" value={memoriesOf("me").length} onClick={() => openSheet({ k: "album" })} />
          <Row Icon={Book} label="Diary" value={diaryOf("me").length} onClick={() => openSheet({ k: "diary" })} />
        </Rows>
      </Section>
      <Section title="Quiet">
        <Rows>
          <Switch on={s.quiet} label="Quiet hours" sub="10 pm to 8 am" onClick={() => social.set({ quiet: !s.quiet })} />
          <Switch on={s.digest} label="One summary a day" sub="In place of many alerts" onClick={() => social.set({ digest: !s.digest })} />
          <Switch on={s.tell} label="Tell friends when I visit" sub="Off: visits stay private" onClick={() => social.set({ tell: !s.tell })} />
        </Rows>
      </Section>
      <Section title="Take it with you">
        <Rows>
          <Row Icon={Globe} label="Save as a web page" onClick={() => saveFile("kinsocial.html", "text/html", exportPage())} />
          <Row Icon={List} label="Save as data" onClick={() => saveFile("kinsocial.json", "application/json", JSON.stringify(myData(), null, 2))} />
        </Rows>
      </Section>
      <TextButton onClick={() => openSheet({ k: "reset" })}>Start the demo again</TextButton>
      <DemoNote />
    </Page>
  );
}

/** Saves a file. Inside a frame that blocks downloads (a preview), shows the text to copy instead. */
function saveFile(name: string, type: string, text: string) {
  if (window.self !== window.top) return openSheet({ k: "copy", text });
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
