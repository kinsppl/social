"use client";

import { day } from "@/lib/format";
import { myData } from "./actions";
import { pic } from "./art";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** My room as one readable web page that opens without Kinsocial. */
export function exportPage(): string {
  const d = myData();
  const name = esc(d.room.n || "My room");
  return `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title>
<style>body{font:16px/1.5 system-ui;max-width:640px;margin:24px auto;padding:0 16px;color:#1a1a1a}svg{width:240px;height:240px;border-radius:14px}</style>
<h1>${name}</h1>
<h2>Memories</h2>${d.memories.map((m) => `<p>${pic(m)}<br>${esc(m.c)}, ${day(m.t)}</p>`).join("")}
<h2>Diary</h2>${d.diary.map((x) => `<p>${esc(x.x)}<br><small>${day(x.t)}</small></p>`).join("")}
<h2>Guestbook</h2>${d.guestbook.map((n) => `<p><b>${esc(n.from)}</b> ${esc(n.text)}</p>`).join("")}
<h2>Plans</h2>${d.plans.map((p) => `<p>${esc(p.title)}, ${day(Date.parse(p.at))}, ${esc(p.place)}</p>`).join("")}</html>`;
}
