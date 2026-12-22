"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { addItem, endEdit, putAway, setTheme, turnItem } from "@/lib/social/actions";
import { ITEMS, THEMES } from "@/lib/social/art";
import { ui } from "@/lib/social/store";
import { cn } from "@/lib/format";
import { BottomBar } from "./bottom-bar";
import { Section, Thing, Title } from "./parts";

/** Decorating: tools for the chosen object, the free catalogue and the room colours. */
export function EditPanel() {
  const { edit } = ui.use();
  const picked = edit?.items.find((i) => i.id === edit.sel);
  const type = picked && ITEMS[picked.k];
  return (
    <>
      <div className="flex flex-col gap-[18px] px-4 pt-[18px] pb-[calc(110px+env(safe-area-inset-bottom))] split:px-6 split:pt-7">
        <header>
          <Title>{type ? type.n : "Make it yours"}</Title>
          <p className="text-muted">{type ? (type.wall ? "Drag it along the wall." : "Drag it, or tap a light square.") : "Tap an object to move it."}</p>
        </header>
        {type ? (
          <div className="flex gap-2.5">
            {type.wall ? null : (
              <button type="button" onClick={turnItem} className="b secondary compact">
                <RotateCcw className="size-[18px]" aria-hidden /> Turn
              </button>
            )}
            <button type="button" onClick={putAway} className="b secondary compact">
              <Trash2 className="size-[18px]" aria-hidden /> Put away
            </button>
          </div>
        ) : null}
        <Section title="Objects">
          <p className="text-muted">All free. Use each one as often as you like.</p>
          <Catalogue kinds={Object.keys(ITEMS)} verb="Add" onPick={addItem} />
        </Section>
        <Section title="Room colours">
          <div className="grid grid-cols-4 gap-x-2 gap-y-3">
            {Object.entries(THEMES).map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={edit?.theme === k}
                onClick={() => setTheme(k)}
                className="flex flex-col items-center gap-1.5 text-center text-[12px] leading-[15px]"
              >
                <span
                  className={cn("size-14 rounded-full", edit?.theme === k && "outline-[3px] outline-offset-2 outline-accent")}
                  style={{ background: `linear-gradient(transparent 64%, ${t.f} 64%), linear-gradient(120deg, ${t.b} 50%, ${t.a} 50%)` }}
                />
                {t.n}
              </button>
            ))}
          </div>
        </Section>
      </div>
      <BottomBar beside>
        <button type="button" onClick={() => endEdit(false)} className="b secondary big">
          Cancel
        </button>
        <button type="button" onClick={() => endEdit(true)} className="b primary big flex-1">
          Save room
        </button>
      </BottomBar>
    </>
  );
}

/** Object tiles, for decorating and for gifts. */
export const Catalogue = ({ kinds, verb, onPick }: { kinds: string[]; verb: string; onPick: (k: string) => void }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5">
    {kinds.map((k) => (
      <button
        key={k}
        type="button"
        onClick={() => onPick(k)}
        aria-label={`${verb} ${ITEMS[k].n}`}
        className="flex flex-col items-center gap-1.5 rounded-[18px] bg-surface px-1.5 py-2.5 text-center text-[13px] leading-4 active:opacity-60"
      >
        <Thing k={k} className="h-[72px] w-full" />
        {ITEMS[k].n}
      </button>
    ))}
  </div>
);
