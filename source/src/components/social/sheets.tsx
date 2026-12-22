"use client";

import {
  Book,
  CalendarDays,
  DoorOpen,
  Flag,
  Globe,
  Image as Photo,
  Lock,
  MessageCircle,
  Music,
  Pause,
  Play,
  Send,
  SquareArrowOutUpRight,
  UserRound,
  UsersRound,
  Waves,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { ago, cn, day, hour } from "@/lib/format";
import * as act from "@/lib/social/actions";
import { ACCS, HAIRC, HAIRS, ITEMS, MOODS, SCENES, SKIN, THEMES, TOPC } from "@/lib/social/art";
import { PEOPLE, PLACES } from "@/lib/social/data";
import { itemsOf } from "@/lib/social/room";
import { SONGS } from "@/lib/social/songs";
import {
  ANSWERS,
  closeSheet,
  diaryOf,
  friends,
  here,
  isBlocked,
  isFriend,
  isLink,
  isMine,
  memoriesOf,
  nameOf,
  notesOf,
  openSheet,
  personOf,
  plansOf,
  social,
  songOf,
  toast,
  ui,
  type Sheet,
} from "@/lib/social/store";
import type { Look, Visibility } from "@/lib/social/types";
import { BottomSheet } from "./bottom-sheet";
import { Catalogue } from "./edit-panel";
import {
  Card,
  Face,
  Head,
  MemoryTile,
  NoteRow,
  PickRoomVisibility,
  PickVisibility,
  Pill,
  PillGrid,
  PlanCard,
  Row,
  rowClass,
  Rows,
  Rsvp,
  SavedStar,
  SeenBy,
  Shot,
  Small,
  Swipe,
  Switch,
  Thing,
} from "./parts";
import { SITES } from "./top-bar";

/* Every bottom sheet in Kinsocial. The main button is always black, always last, at the bottom. */

const field = "kp-input h-[52px]! rounded-full! text-[16px]!";
const area = "kp-input h-[150px]! resize-none rounded-[20px]! px-[18px]! py-3.5! text-[16px]! leading-[23px]!";

const Main = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="b primary big flex-1">
    {children}
  </button>
);
const Second = ({ onClick, children, danger }: { onClick: () => void; children: ReactNode; danger?: boolean }) => (
  <button type="button" onClick={onClick} className={cn("b big", danger ? "neg" : "secondary")}>
    {children}
  </button>
);
const Close = () => <Main onClick={closeSheet}>Close</Main>;
const Cancel = () => <Second onClick={closeSheet}>Cancel</Second>;
/** A sheet with a form: Cancel and one main button. */
const FormSheet = ({ title, sub, go, onGo, children }: { title: string; sub?: string; go: string; onGo: () => void; children: ReactNode }) => (
  <BottomSheet
    title={title}
    sub={sub}
    onClose={closeSheet}
    actions={
      <>
        <Cancel />
        <Main onClick={onGo}>{go}</Main>
      </>
    }
  >
    {children}
  </BottomSheet>
);
const Info = ({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) => (
  <BottomSheet title={title} sub={sub} onClose={closeSheet} actions={actions}>
    {children}
  </BottomSheet>
);
const Label = ({ children }: { children: ReactNode }) => <b className="-mb-1.5 text-[14px] leading-5 font-semibold">{children}</b>;
const FriendRows = ({ ids, onPick, lines }: { ids: string[]; onPick: (id: string) => void; lines?: boolean }) => (
  <Rows>
    {ids.map((id) => (
      <Row key={id} lead={<Head id={id} />} label={nameOf(id)} sub={lines ? PEOPLE[id].line : undefined} onClick={() => onPick(id)} />
    ))}
  </Rows>
);
/** Swaps the open sheet for another one. */
const swap = (sheet: Sheet) => () => openSheet(sheet);

export function Sheets() {
  const { sheet } = ui.use();
  social.use();
  if (!sheet) return null;
  return <Content key={JSON.stringify(sheet)} sheet={sheet} />;
}

function Content({ sheet }: { sheet: Sheet }) {
  switch (sheet.k) {
    case "menu":
      return <Menu />;
    case "create":
      return <Create />;
    case "mood":
      return <SetMood />;
    case "look":
      return <SetLook />;
    case "newPlan":
      return <NewPlan title={sheet.title} place={sheet.place} />;
    case "newMemory":
      return <NewMemory plan={sheet.plan} />;
    case "newDiary":
      return <NewDiary />;
    case "door":
      return <Door />;
    case "song":
      return <Songs />;
    case "album":
      return <Album />;
    case "plans":
      return <Plans />;
    case "diary":
      return <Diary />;
    case "notes":
      return <Guestbook />;
    case "memory":
      return <MemorySheet id={sheet.id} />;
    case "plan":
      return <PlanSheet id={sheet.id} />;
    case "reply":
      return <Reply id={sheet.id} />;
    case "thing":
      return <ThingSheet id={sheet.id} />;
    case "list":
      return <ObjectList />;
    case "gift":
      return <GiftSheet who={sheet.who} />;
    case "more":
      return <More who={sheet.who} />;
    case "block":
      return <BlockSheet who={sheet.who} />;
    case "circle":
      return <Circle />;
    case "saved":
      return <SavedSheet />;
    case "invite":
      return <Invite />;
    case "copy":
      return <Copy text={sheet.text} />;
    case "newMessage":
      return (
        <Info title="Write to">
          <FriendRows ids={friends()} onPick={act.openChatWith} />
        </Info>
      );
    case "visibility":
      return (
        <Info title="Who can come in?">
          <PickRoomVisibility value={social.get().roomVis} onPick={(roomVis) => social.set({ roomVis })} />
        </Info>
      );
    case "asVisitor":
      return (
        <Info title="See it through whose eyes?">
          <Rows>
            <Row Icon={UsersRound} label="A friend in my circle" onClick={() => act.lookThrough("circle")} />
            <Row Icon={Globe} label="Anyone" onClick={() => act.lookThrough("public")} />
          </Rows>
        </Info>
      );
    case "reset":
      return (
        <Info
          title="Start again?"
          actions={
            <>
              <Cancel />
              <button type="button" onClick={act.startAgain} className="b neg big flex-1">
                Clear it
              </button>
            </>
          }
        >
          <p>This clears your room and everything you added.</p>
        </Info>
      );
  }
}

/* ------------------------------- Menu and create ------------------------------ */

/** The profile sheet, like Kinsmusic: this site first, then a swipeable row of the other Kinsppl sites. */
const Menu = () => (
  <Info title="Menu">
    <Rows>
      <Row Icon={UserRound} label="My look" onClick={swap({ k: "look" })} />
      <Row Icon={DoorOpen} label="Who can come in" onClick={swap({ k: "visibility" })} />
      <Row Icon={UsersRound} label="My circle" onClick={swap({ k: "circle" })} />
    </Rows>
    <nav aria-label="Kinsppl" className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 py-1">
      {SITES.map(({ name, href, bg, Icon }) => (
        <a key={name} href={href} className={cn("flex h-32 w-[118px] shrink-0 snap-start flex-col justify-between rounded-[20px] p-3 text-white active:opacity-80", bg)}>
          <span className="grid size-10 place-items-center rounded-full bg-white/20">
            <Icon className="size-[22px]" strokeWidth={1.9} aria-hidden />
          </span>
          <span className="text-[16px] leading-5 font-semibold">{name}</span>
        </a>
      ))}
    </nav>
  </Info>
);

const Create = () => (
  <Info title="Create">
    <Rows>
      <Row Icon={CalendarDays} label="Make a plan" onClick={swap({ k: "newPlan" })} />
      <Row Icon={Photo} label="Add a memory" onClick={swap({ k: "newMemory" })} />
      <Row Icon={Book} label="Write in my diary" onClick={swap({ k: "newDiary" })} />
      <Row Icon={Music} label="Change my song" onClick={swap({ k: "song" })} />
      <Row Icon={UserRound} label="Set mood" onClick={swap({ k: "mood" })} />
    </Rows>
  </Info>
);

/* ------------------------------------ Forms ----------------------------------- */

function SetMood() {
  const me = social.get().me;
  const [f, setF] = useState({ mood: me.mood, line: me.line, free: me.free });
  return (
    <FormSheet title="Set mood" go="Share mood" onGo={() => act.setMood({ ...f, line: f.line.trim() })}>
      <div className="grid grid-cols-3 gap-x-1.5 gap-y-3 split:grid-cols-6">
        {Object.entries(MOODS).map(([k, n]) => (
          <button
            key={k}
            type="button"
            aria-pressed={f.mood === k}
            onClick={() => setF({ ...f, mood: k })}
            className={cn("flex flex-col items-center gap-1.5 pt-1 text-[13px]", f.mood === k && "font-semibold")}
          >
            <Face look={me.av} mood={k} size={60} bg={f.mood === k ? "#fff" : "#E4E4E6"} className={f.mood === k ? "outline-[3px] outline-accent" : undefined} />
            {n}
          </button>
        ))}
      </div>
      <input value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} maxLength={44} placeholder="Say it in one line" aria-label="Your line" className={field} />
      <Label>Free to meet</Label>
      <PillGrid>
        {[
          ["", "Not shared"],
          ["Free tonight", "Tonight"],
          ["Free this weekend", "Weekend"],
        ].map(([v, n]) => (
          <Pill key={n} on={f.free === v} onClick={() => setF({ ...f, free: v })}>
            {n}
          </Pill>
        ))}
      </PillGrid>
    </FormSheet>
  );
}

function SetLook() {
  const me = social.get().me;
  const [av, setAv] = useState<Look>(me.av);
  const [n, setN] = useState(me.n);
  const colours: [keyof Look, string[], string][] = [
    ["s", SKIN, "Skin"],
    ["hc", HAIRC, "Hair colour"],
    ["t", TOPC, "Top"],
  ];
  return (
    <FormSheet
      title="Your look"
      go="Save look"
      onGo={() => {
        social.set((s) => ({ me: { ...s.me, av, n: n.trim() } }));
        closeSheet();
      }}
    >
      <Face look={av} mood={me.mood} size={128} bg={THEMES[me.theme].a} className="mx-auto" />
      <input value={n} onChange={(e) => setN(e.target.value)} maxLength={18} placeholder="Your name" aria-label="Your name" className={field} />
      <Swipe className="pb-2!">
        {HAIRS.map((x, i) => (
          <Pill key={x} on={av.h === i} onClick={() => setAv({ ...av, h: i })}>
            {x}
          </Pill>
        ))}
      </Swipe>
      {colours.map(([key, list, name]) => (
        <div key={key} role="group" aria-label={name} className="flex justify-between gap-1.5">
          {list.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-label={`${name} ${i + 1}`}
              aria-pressed={av[key] === i}
              onClick={() => setAv({ ...av, [key]: i })}
              className={cn("size-11 rounded-full border-[5px] border-app", av[key] === i && "outline-[3px] -outline-offset-[3px] outline-accent")}
              style={{ background: c }}
            />
          ))}
        </div>
      ))}
      <Swipe className="pb-2!">
        {ACCS.map((x, i) => (
          <Pill key={x} on={av.a === i} onClick={() => setAv({ ...av, a: i })}>
            {x}
          </Pill>
        ))}
      </Swipe>
    </FormSheet>
  );
}

function NewPlan({ title = "", place = PLACES[0] }: { title?: string; place?: string }) {
  const [f, setF] = useState(() => ({
    title,
    day: 1,
    hour: 19,
    place,
    who: friends()
      .filter((id) => social.get().fr[id].circle)
      .slice(0, 2),
  }));
  const days = Array.from({ length: 7 }, (_, i) => new Date(act.today() + i * 864e5));
  const hours = [10, 12, 15, 18, 19, 20];
  return (
    <FormSheet title="Make a plan" go="Send invites" onGo={() => (f.title.trim() ? act.makePlan({ ...f, title: f.title.trim() }) : toast("Give the plan a name first"))}>
      <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={40} placeholder="What shall we do?" aria-label="Plan name" className={field} />
      <Label>When</Label>
      <Swipe className="pb-1!">
        {days.map((d, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={f.day === i}
            onClick={() => setF({ ...f, day: i })}
            className={cn("kp-chip h-[62px]! w-[58px] rounded-2xl! px-0! text-center", f.day === i && "on")}
          >
            {i ? d.toLocaleDateString("en-CA", { weekday: "short" }) : "Today"}
            <b className="block text-[18px] leading-[22px] font-semibold">{d.getDate()}</b>
          </button>
        ))}
      </Swipe>
      <div className="grid grid-cols-6 gap-1.5 pb-2">
        {hours.map((h) => (
          <Pill key={h} on={f.hour === h} onClick={() => setF({ ...f, hour: h })} className="px-0! text-[14px]!">
            {h > 12 ? h - 12 : h} {h < 12 ? "am" : "pm"}
          </Pill>
        ))}
      </div>
      <Label>Where</Label>
      <Swipe className="pb-2!">
        {[f.place, ...PLACES.filter((p) => p !== place)]
          .filter((p, i, all) => all.indexOf(p) === i)
          .map((p) => (
            <Pill key={p} on={f.place === p} onClick={() => setF({ ...f, place: p })}>
              {p}
            </Pill>
          ))}
      </Swipe>
      <Label>Who</Label>
      <Swipe className="gap-4! pb-1!">
        {friends().map((id) => {
          const on = f.who.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setF({ ...f, who: on ? f.who.filter((x) => x !== id) : [...f.who, id] })}
              className="flex flex-col items-center gap-1.5 pt-1.5 text-[13px] leading-4"
            >
              <Head id={id} size={52} className={on ? "outline-[3px] outline-offset-2 outline-accent" : "opacity-45"} />
              {nameOf(id)}
            </button>
          );
        })}
      </Swipe>
    </FormSheet>
  );
}

/** Makes a chosen photo small enough to keep in this browser. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const k = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * k);
  canvas.height = Math.round(bitmap.height * k);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

function NewMemory({ plan }: { plan?: string }) {
  const [f, setF] = useState(() => ({ c: social.get().plans.find((p) => p.id === plan)?.title ?? "", scene: "soup", img: "", vis: "circle" as Visibility }));
  return (
    <FormSheet title="Add a memory" go="Hang it up" onGo={() => act.keepMemory({ ...(f.img ? { img: f.img } : { scene: f.scene }), c: f.c.trim(), vis: f.vis }, plan)}>
      {f.img ? <Shot m={{ img: f.img }} className="aspect-[4/3] w-full" /> : null}
      <label className="b secondary big focus-within:outline-2 focus-within:outline-accent">
        <Photo className="size-5" aria-hidden /> {f.img ? "Change photo" : "Choose photo"}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file)
              shrink(file)
                .then((img) => setF((now) => ({ ...now, img })))
                .catch(() => toast("That picture could not be opened"));
          }}
        />
      </label>
      {f.img ? null : (
        <>
          <p className="text-muted">Or use a sample picture</p>
          <Swipe className="pb-1!">
            {Object.keys(SCENES).map((k) => (
              <button
                key={k}
                type="button"
                aria-label={k}
                aria-pressed={f.scene === k}
                onClick={() => setF({ ...f, scene: k })}
                className={cn("rounded-[16px] border-[3px]", f.scene === k ? "border-accent" : "border-transparent")}
              >
                <Shot m={{ scene: k }} className="size-[66px]" />
              </button>
            ))}
          </Swipe>
        </>
      )}
      <input value={f.c} onChange={(e) => setF({ ...f, c: e.target.value })} maxLength={60} placeholder="What do you want to remember?" aria-label="Caption" className={field} />
      <PickVisibility value={f.vis} onPick={(vis) => setF({ ...f, vis })} />
    </FormSheet>
  );
}

function NewDiary() {
  const [x, setX] = useState("");
  const [vis, setVis] = useState<Visibility>("private");
  return (
    <FormSheet title="Today" go="Keep it" onGo={() => (x.trim() ? act.writeDiary(x.trim(), vis) : toast("Write one line first"))}>
      <textarea value={x} onChange={(e) => setX(e.target.value)} maxLength={600} placeholder="How was it, really?" aria-label="Diary" className={area} />
      <PickVisibility value={vis} onPick={setVis} />
    </FormSheet>
  );
}

/* ------------------------------- Things in a room ------------------------------ */

const title = (mine: string, theirs: string) => (here() === "me" ? mine : `${nameOf(here())}'s ${theirs}`);

const Door = () => (
  <Info
    title="Whose door?"
    actions={
      <>
        <Second onClick={act.surf}>
          <Waves className="size-5" aria-hidden /> Surf
        </Second>
        <Close />
      </>
    }
  >
    <FriendRows ids={friends().filter((id) => id !== here())} onPick={act.visit} lines />
  </Info>
);

function Songs() {
  const { playing } = ui.use();
  const [url, setUrl] = useState("");
  const owner = here();
  const mine = isMine(owner);
  const current = personOf(owner).song;
  const list = mine ? [...SONGS, ...(social.get().links ?? [])] : [songOf(current)];
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (url.trim() && act.addSongLink(url.trim())) setUrl("");
  };
  return (
    <Info title={title("My song", "song")}>
      <Rows>
        {list.map((s) => (
          <div key={s.id} className={rowClass}>
            {isLink(s) ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.n}`} className="kp-ib light">
                <SquareArrowOutUpRight className="size-[18px]" aria-hidden />
              </a>
            ) : (
              <button type="button" onClick={() => act.toggleSong(s.id)} aria-label={`${playing === s.id ? "Stop" : "Play"} ${s.n}`} className="kp-ib light">
                {playing === s.id ? <Pause className="size-[18px]" fill="currentColor" aria-hidden /> : <Play className="size-[18px]" fill="currentColor" aria-hidden />}
              </button>
            )}
            <span className="min-w-0 flex-1">
              {s.n}
              <Small>{isLink(s) ? "Opens where it lives" : `Original, by ${s.by}`}</Small>
            </span>
            {mine ? (
              <Pill on={current === s.id} onClick={() => act.setMySong(s.id)} className="h-10! text-[15px]!">
                {current === s.id ? "Mine" : "Use"}
              </Pill>
            ) : (
              <button
                type="button"
                aria-label="Save song"
                aria-pressed={act.isSaved(s.id)}
                onClick={() => act.toggleSaved({ id: s.id, k: "song", n: s.n })}
                className="kp-ib light"
              >
                <SavedStar id={s.id} />
              </button>
            )}
          </div>
        ))}
      </Rows>
      {mine ? (
        <form onSubmit={add} className="flex items-center gap-2.5">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            inputMode="url"
            placeholder="Paste a song link"
            aria-label="Song link"
            autoComplete="off"
            className={cn(field, "min-w-0 flex-1")}
          />
          <button className="b secondary compact">Add</button>
        </form>
      ) : null}
    </Info>
  );
}

function Album() {
  const list = memoriesOf(here());
  return (
    <Info
      title={title("My album", "album")}
      actions={
        isMine(here()) ? (
          <>
            <Second onClick={swap({ k: "newMemory" })}>Add</Second>
            <Close />
          </>
        ) : undefined
      }
    >
      {list.length ? (
        <div className="grid grid-cols-2 gap-3.5">
          {list.map((m) => (
            <MemoryTile key={m.id} m={m} />
          ))}
        </div>
      ) : (
        <p>{isMine(here()) ? "Your photos hang on the wall here." : "Nothing here for you to see yet."}</p>
      )}
    </Info>
  );
}

function Plans() {
  const list = plansOf(here());
  return (
    <Info
      title={title("My plans", "plans")}
      actions={
        isMine(here()) ? (
          <>
            <Second onClick={swap({ k: "newPlan" })}>New plan</Second>
            <Close />
          </>
        ) : undefined
      }
    >
      {list.length ? list.map((p) => <PlanCard key={p.id} plan={p} />) : <p>Nothing planned.</p>}
    </Info>
  );
}

function Diary() {
  const mine = isMine(here());
  const list = diaryOf(here());
  return (
    <Info
      title={title("My diary", "diary")}
      actions={
        mine ? (
          <>
            <Second onClick={swap({ k: "newDiary" })}>Write</Second>
            <Close />
          </>
        ) : undefined
      }
    >
      {list.length ? (
        list.map((d) => (
          <Card key={d.id}>
            <p>{d.x}</p>
            <Small>{ago(d.t)}</Small>
            {mine ? <SeenBy vis={d.vis} /> : null}
          </Card>
        ))
      ) : (
        <p>{mine ? "Nothing written yet." : "This diary is closed."}</p>
      )}
    </Info>
  );
}

function Guestbook() {
  const list = notesOf(here());
  return (
    <Info title="Guestbook">
      {list.length ? (
        <Card className="flex flex-col gap-5">
          {list.map((n) => (
            <NoteRow key={n.id} note={n} />
          ))}
        </Card>
      ) : (
        <p>No notes yet.</p>
      )}
    </Info>
  );
}

function MemorySheet({ id }: { id: string }) {
  const m = social.get().mem.find((x) => x.id === id);
  if (!m) return null;
  const mine = isMine(m.owner);
  return (
    <Info
      title={m.c}
      actions={
        mine ? (
          <>
            <Second danger onClick={() => act.deleteMemory(id)}>
              Delete
            </Second>
            <Close />
          </>
        ) : (
          <>
            <Second onClick={() => act.toggleSaved({ id, k: "mem", n: m.c })}>
              <SavedStar id={id} /> {act.isSaved(id) ? "Saved" : "Save"}
            </Second>
            <Close />
          </>
        )
      }
    >
      <Shot m={m} className="aspect-[4/3] w-full" />
      <p className="text-muted">
        {nameOf(m.owner)}, {ago(m.t)}
      </p>
      {mine ? <PickVisibility value={m.vis} onPick={(v) => act.setMemoryVis(id, v)} /> : null}
    </Info>
  );
}

function PlanSheet({ id }: { id: string }) {
  const p = social.get().plans.find((x) => x.id === id);
  if (!p) return null;
  return (
    <Info
      title={p.title}
      actions={
        p.host === "me" ? (
          <>
            <Second danger onClick={() => act.cancelPlan(id)}>
              Cancel plan
            </Second>
            <Main onClick={() => act.planHappened(id)}>It happened</Main>
          </>
        ) : (
          <>
            <Second onClick={() => act.openChatWith(p.host)}>Message</Second>
            <Close />
          </>
        )
      }
    >
      <p>
        {day(p.at)}, {hour(p.at)}
        <br />
        {p.place}
      </p>
      <Rows>
        {Object.entries(p.rsvp).map(([who, v]) => (
          <div key={who} className={rowClass}>
            <Head id={who} size={40} />
            <span className="flex-1">
              {nameOf(who)}
              {who === p.host ? <Small>Host</Small> : null}
            </span>
            {who === p.host ? null : <Small>{ANSWERS[v]}</Small>}
          </div>
        ))}
      </Rows>
      {p.host !== "me" ? <Rsvp plan={p} /> : null}
    </Info>
  );
}

function Reply({ id }: { id: string }) {
  const note = social.get().notes.find((n) => n.id === id);
  const [x, setX] = useState(note?.re ?? "");
  if (!note) return null;
  return (
    <Info title={`Reply to ${nameOf(note.from)}`}>
      <p className="text-[17px] leading-6">{note.x}</p>
      <form
        className="flex gap-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (x.trim()) act.replyToNote(id, x.trim());
        }}
      >
        <input
          value={x}
          onChange={(e) => setX(e.target.value)}
          maxLength={140}
          autoComplete="off"
          placeholder="Write back"
          aria-label="Write back"
          className={cn(field, "min-w-0 flex-1")}
        />
        <button aria-label="Send" className="kp-ib round52">
          <Send className="size-5" aria-hidden />
        </button>
      </form>
    </Info>
  );
}

const STORIES: Record<string, string> = {
  plant: "Still alive, somehow.",
  sofa: "Everyone falls asleep here.",
  shelf: "The good ones are on the bottom shelf.",
  bed: "Never made before noon.",
  tea: "Two cups. Always two.",
  guitar: "Three chords so far.",
  arcade: "High score: 48,200.",
  telescope: "For finding the way home.",
};

function ThingSheet({ id }: { id: string }) {
  const owner = here();
  const item = itemsOf(owner).find((i) => i.id === id);
  const [mean, setMean] = useState(item?.mean ?? "");
  if (!item) return null;
  const gift = item.from ? `A gift from ${item.from === "me" ? "you" : nameOf(item.from)}.` : "";
  const keep = (e: FormEvent) => {
    e.preventDefault();
    social.set((s) => ({ me: { ...s.me, items: s.me.items.map((i) => (i.id === id ? { ...i, mean: mean.trim() } : i)) } }));
    closeSheet();
    toast("Your guests can read it when they tap it");
  };
  return (
    <Info title={ITEMS[item.k].n}>
      <Thing k={item.k} className="h-[150px] w-full" />
      {isMine(owner) ? (
        <form onSubmit={keep} className="flex items-center gap-2.5">
          <input
            value={mean}
            onChange={(e) => setMean(e.target.value)}
            maxLength={80}
            autoComplete="off"
            placeholder="What does it mean to you?"
            aria-label="What it means"
            className={cn(field, "min-w-0 flex-1")}
          />
          <button className="b secondary compact">Keep</button>
        </form>
      ) : (
        <p>{item.mean || gift || (owner !== "me" && STORIES[item.k]) || "It just looks nice here."}</p>
      )}
    </Info>
  );
}

const ObjectList = () => (
  <Info title="Everything in my room" sub="Choose one, then use the arrow keys or tap a square.">
    <Rows>
      {itemsOf("me").map((i) => (
        <Row
          key={i.id}
          lead={<Thing k={i.k} className="size-11" />}
          label={ITEMS[i.k].n}
          onClick={() => {
            act.selectItem(i.id);
            closeSheet();
            requestAnimationFrame(() => document.querySelector<SVGGElement>(`[data-item="${i.id}"]`)?.focus());
          }}
        />
      ))}
    </Rows>
  </Info>
);

const GiftSheet = ({ who }: { who: string }) => (
  <Info title={`A gift for ${nameOf(who)}`} sub="Free. It goes straight into the room.">
    <Catalogue kinds={Object.keys(ITEMS).filter((k) => ITEMS[k].gift || k === "plant" || k === "tea")} verb="Give" onPick={(k) => act.giveGift(who, k)} />
  </Info>
);

/* ------------------------------------ People ---------------------------------- */

function More({ who }: { who: string }) {
  const f = social.get().fr[who];
  return (
    <Info title={nameOf(who)}>
      <Rows>
        {isFriend(who) ? (
          <>
            <Row Icon={MessageCircle} label="Send a message" onClick={() => act.openChatWith(who)} />
            <Switch on={!!f?.circle} label="In my circle" sub="Can see what I share with my circle" onClick={() => act.toggleFriend(who, "circle")} />
            <Switch on={!!f?.mute} label="Mute updates" sub={`${nameOf(who)} will not know`} onClick={() => act.toggleFriend(who, "mute")} />
            <Row Icon={DoorOpen} label="Remove friend" onClick={() => act.removeFriend(who)} />
          </>
        ) : null}
        <Row
          Icon={Flag}
          label="Report"
          onClick={() => {
            closeSheet();
            toast("Thank you. In the real app, a person reads this.");
          }}
        />
        <Row Icon={Lock} label="Block" onClick={swap({ k: "block", who })} />
      </Rows>
    </Info>
  );
}

const BlockSheet = ({ who }: { who: string }) => (
  <Info
    title={`Block ${nameOf(who)}?`}
    actions={
      <>
        <Cancel />
        <button type="button" onClick={() => act.block(who)} className="b neg big flex-1">
          Block
        </button>
      </>
    }
  >
    <p>You will not see each other anywhere in Kinsocial.</p>
  </Info>
);

const Circle = () => (
  <Info title="My circle" sub="Changes are silent. Nobody is told.">
    <Rows>
      {friends().map((id) => (
        <Switch key={id} on={!!social.get().fr[id].circle} label={nameOf(id)} lead={<Head id={id} size={40} />} onClick={() => act.toggleFriend(id, "circle")} />
      ))}
      {Object.keys(social.get().fr)
        .filter(isBlocked)
        .map((id) => (
          <div key={id} className={rowClass}>
            <Head id={id} size={40} />
            <span className="flex-1">
              {nameOf(id)}
              <Small>Blocked</Small>
            </span>
            <button type="button" onClick={() => act.unblock(id)} className="b secondary compact">
              Unblock
            </button>
          </div>
        ))}
    </Rows>
  </Info>
);

function SavedSheet() {
  const { saved } = social.get();
  return (
    <Info title="Saved">
      {saved.length ? (
        <Rows>
          {saved.map((x) => (
            <Row key={x.id} Icon={x.k === "mem" ? Photo : Music} label={x.n} onClick={() => (x.k === "mem" ? openSheet({ k: "memory", id: x.id }) : act.toggleSong(x.id))} />
          ))}
        </Rows>
      ) : (
        <p>Tap the star on a photo or a song to keep it here.</p>
      )}
    </Info>
  );
}

function Invite() {
  const { me, fr } = social.get();
  if (fr.juno)
    return (
      <Info title="Invite a friend">
        <p>In the real app, this makes a private link to your room. In this demo, Juno has already moved in.</p>
      </Info>
    );
  return (
    <FormSheet title="Invite a friend" sub="No contact list needed. In this demo, Juno gets it." go="Send invite" onGo={act.sendInvite}>
      <Card className="flex flex-col items-center gap-2 p-[22px] text-center">
        <Head id="me" size={72} />
        <b className="font-semibold">{me.n || "A friend"} left the door open for you</b>
        <Small>They see what your circle sees. You can close it any time.</Small>
      </Card>
    </FormSheet>
  );
}

function Copy({ text }: { text: string }) {
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => toast("Copied"))
      .catch(() => toast("Press and hold the text to copy"));
  return (
    <Info
      title="Your copy"
      sub="Saving a file is not possible here, so copy it instead."
      actions={
        <>
          <Second onClick={copy}>Copy</Second>
          <Close />
        </>
      }
    >
      <textarea readOnly value={text} aria-label="Your data" className={area} />
    </Info>
  );
}
