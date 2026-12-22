"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { syncRoute, stopMusic, waitForKnock } from "@/lib/social/actions";
import { social, ui } from "@/lib/social/store";
import { Logo } from "./kins-switcher";
import { Onboarding } from "./onboarding";
import { FriendView, HomeView } from "./room-view";
import { Sheets } from "./sheets";
import { ActivityView, ExploreView, InboxView, MeView } from "./views";

const never = () => () => {};
const SCREENS = { home: HomeView, activity: ActivityView, explore: ExploreView, inbox: InboxView, me: MeView };

/** Kinsocial. Your room is kept in this browser, so nothing personal is in the page the server sends: just the logo. */
export function App() {
  const inBrowser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  if (inBrowser) return <Screens />;
  return (
    <main className="grid min-h-dvh place-items-center">
      <Logo className="h-[46px]! md:h-[53px]!" />
    </main>
  );
}

function Screens() {
  const { onb } = social.use();
  const { tab, visit } = ui.use();

  useEffect(() => {
    syncRoute();
    if (!social.get().onb) waitForKnock(9000);
    const quiet = () => document.hidden && stopMusic();
    window.addEventListener("hashchange", syncRoute);
    document.addEventListener("visibilitychange", quiet);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      document.removeEventListener("visibilitychange", quiet);
    };
  }, []);

  const Screen = SCREENS[tab];
  return (
    <>
      {onb ? <Onboarding /> : visit ? <FriendView key={visit} owner={visit} /> : <Screen />}
      <Sheets />
      <Toast />
    </>
  );
}

/** A short message at the top. It is a popover, so it also shows above an open sheet. */
function Toast() {
  const { toast } = ui.use();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (toast) el.showPopover();
  }, [toast]);
  return (
    <div
      ref={box}
      popover="manual"
      role="status"
      className="pointer-events-none fixed inset-auto top-[calc(70px+env(safe-area-inset-top))] left-1/2 m-0 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-3xl border-0 bg-accent px-5 py-3 text-center leading-5 font-medium text-white"
    >
      {toast}
    </div>
  );
}
