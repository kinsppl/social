"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { SectionTabs } from "@/components/dashboard/section-tabs";
import { cn } from "@/lib/format";
import { go } from "@/lib/social/actions";
import { openInvitations, social, ui, type Tab } from "@/lib/social/store";

/** The frosted bar fixed to the bottom of the screen, the same one as Kinsmusic: the page shows softly through it. */
export function BottomBar({ children, beside }: { children: ReactNode; /** Only under the right column when the room stands on the left. */ beside?: boolean }) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-white/60 bg-[rgb(242_242_247/0.72)] pt-2 pr-[env(safe-area-inset-right)] pb-[max(8px,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] shadow-[0_-4px_24px_rgb(0_13_51/0.08)] backdrop-blur-md",
        beside && "split:left-[53.5%] split:pl-0",
      )}
    >
      <div className={cn("mx-auto flex w-full max-w-[560px] items-center gap-2.5 px-4", beside && "split:max-w-none")}>{children}</div>
    </div>
  );
}

const TABS: { key: Tab; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "activity", label: "Activity" },
  { key: "explore", label: "Explore" },
  { key: "inbox", label: "Inbox" },
  { key: "me", label: "Me" },
];

/** The five tabs: the capsule with the glass pill that slides to the chosen tab. */
export function SocialTabBar() {
  const { tab } = ui.use();
  const { unread } = social.use();
  const waiting = Object.values(unread).some(Boolean) || openInvitations().length > 0;
  return (
    <BottomBar>
      <nav aria-label="Main" className="flex w-full">
        <SectionTabs
          sections={TABS.map((t) => ({ ...t, Icon: null, soon: false, dot: t.key === "inbox" && waiting }))}
          active={tab}
          onSelect={(key) => {
            ui.set({ chat: null });
            go(key);
          }}
          className="mx-auto w-full p-1! [&>.liquid-glass]:top-1! [&>.liquid-glass]:bottom-1! [&>button]:h-10! [&>button]:flex-auto [&>button]:justify-center [&>button]:gap-1.5! [&>button]:px-2! [&>button]:text-[13.5px]! sm:[&>button]:text-[15px]!"
        />
      </nav>
    </BottomBar>
  );
}

/** One line to write and a send button: guestbook notes and messages. */
export function WriteBar({ placeholder, max, lead, onSend, beside }: { placeholder: string; max: number; lead?: ReactNode; onSend: (text: string) => void; beside?: boolean }) {
  const [text, setText] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };
  return (
    <BottomBar beside={beside}>
      {lead}
      <form onSubmit={send} className="flex min-w-0 flex-1 gap-2.5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={max}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="kp-input h-[52px]! min-w-0 flex-1 rounded-full! text-[16px]!"
        />
        <button aria-label="Send" className="kp-ib round52">
          <Send className="size-5" aria-hidden />
        </button>
      </form>
    </BottomBar>
  );
}
