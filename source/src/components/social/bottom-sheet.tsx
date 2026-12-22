"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

/**
 * The bottom sheet, the same one as Kinsmusic: it slides up on phones and is a centred card from
 * tablets up. It is a native dialog, so Escape closes it and the keyboard stays inside while it is
 * open. `actions` is the row of buttons that always stays at the bottom, main button last.
 */
export function BottomSheet({
  title,
  sub,
  actions,
  children,
  onClose,
  glass,
}: {
  /** See-through liquid glass, for menus on top of the page. Its title is only read aloud. */ glass?: boolean;
  title: string;
  sub?: string;
  actions?: ReactNode;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    const from = document.activeElement as HTMLElement | null;
    el.showModal();
    // Focus the sheet itself, not its first button, so no focus box shows; keyboard users still tab from there.
    el.focus({ preventScroll: true });
    document.body.style.overflow = "hidden";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    return () => {
      document.body.style.overflow = "";
      if (from?.isConnected && from !== document.body) from.focus({ preventScroll: true });
    };
  }, []);

  // When the phone keyboard opens, keep the sheet sitting right on top of it.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = dialog.current;
    if (!vv || !el) return;
    const follow = () => {
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const covered = wide ? 0 : Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.bottom = covered ? `${covered}px` : "";
      el.style.maxHeight = covered ? `${Math.round(vv.height * 0.94)}px` : "";
    };
    vv.addEventListener("resize", follow);
    vv.addEventListener("scroll", follow);
    follow();
    return () => {
      vv.removeEventListener("resize", follow);
      vv.removeEventListener("scroll", follow);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-label={title}
      onClose={onClose}
      // A tap on the dimmed area outside the sheet closes it.
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
      className={cn(
        "fixed inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[28px] p-0 text-ink shadow-[0_-8px_40px_rgb(0_0_0/0.25)] outline-none md:inset-0 md:m-auto md:h-fit md:max-h-[88dvh] md:max-w-[560px] md:rounded-[28px]",
        glass ? "kp-glass-sheet backdrop:bg-black/25" : "bg-app backdrop:bg-black/45",
      )}
    >
      <SheetHeader onClose={onClose} glass={glass} />
      <div className="flex flex-col gap-3.5 px-4 pt-2">
        {glass ? null : (
          <header>
            <h2 className="text-[20px] leading-[26px] font-semibold">{title}</h2>
            {sub ? <p className="text-[15px] leading-[21px] text-muted">{sub}</p> : null}
          </header>
        )}
        {children}
        <div
          className={cn(
            "sticky bottom-0 z-10 -mx-4 flex gap-2.5 px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]",
            !glass && "bg-gradient-to-t from-app via-app to-transparent",
          )}
        >
          {actions ?? (
            <button type="button" onClick={onClose} className="b primary big flex-1">
              Close
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

/**
 * The top of every bottom sheet: the grabber bar, and the X. Dragging down
 * anywhere on it moves the sheet with the finger; letting go far enough (or with a quick flick)
 * closes it, otherwise it springs back. This follows Apple's sheets: people expect to swipe down to dismiss.
 */
export function SheetHeader({ onClose, glass }: { onClose: () => void; glass?: boolean }) {
  const drag = useRef<{ y: number; t: number; dy: number; el: HTMLElement } | null>(null);
  const settle = (el: HTMLElement, to: string, done?: () => void) => {
    el.style.transition = "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
    el.style.transform = to;
    window.setTimeout(() => {
      el.style.transition = "";
      if (done) done();
      el.style.transform = "";
    }, 230);
  };
  return (
    <div
      data-top-bar
      className={cn("sticky top-0 z-10 flex touch-none items-center justify-center px-4 pt-3 pb-2 select-none", !glass && "bg-app/90 backdrop-blur-md")}
      onPointerDown={(e) => {
        const el = e.currentTarget.closest("dialog");
        if (!el || (e.target as HTMLElement).closest("button")) return;
        drag.current = { y: e.clientY, t: performance.now(), dy: 0, el };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        d.dy = Math.max(0, e.clientY - d.y);
        d.el.style.transition = "none";
        d.el.style.transform = `translateY(${d.dy}px)`;
      }}
      onPointerUp={() => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        const fast = d.dy / Math.max(1, performance.now() - d.t) > 0.5;
        if (d.dy > 110 || (fast && d.dy > 30)) settle(d.el, "translateY(100%)", onClose);
        else settle(d.el, "translateY(0)");
      }}
      onPointerCancel={() => {
        const d = drag.current;
        drag.current = null;
        if (d) settle(d.el, "translateY(0)");
      }}
    >
      <span aria-hidden className={cn("h-1.5 w-10 rounded-full", glass ? "bg-white/45" : "bg-black/20")} />
      <button type="button" onClick={onClose} aria-label={"Close"} className={cn("absolute top-2 end-3 grid size-9 cursor-pointer place-items-center active:opacity-60", glass ? "text-white" : "text-ink")}>
        <X className="size-5" aria-hidden />
      </button>
    </div>
  );
}
