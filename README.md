# Kinsocial

A room of your own, and friends who drop by. Live address: **https://social.kinsppl.com**

Built with the same tools and folders as [Kinsmusic](https://github.com/kinsppl/music): Next.js, React, TypeScript and Tailwind, exported as static files for GitHub Pages. The code is in `source/`. When a change to `source/` reaches `main`, GitHub builds the site and puts it online.

## Change it

1. In `source/`, run `npm install`, then `npm run dev`, and open http://localhost:3000
2. Before you push, run `npm run lint` and `npm run build`

## Where things are

| Place | What it holds |
|---|---|
| `src/app/kinsppl-ds.css`, `src/app/globals.css` | The Kinsppl design system, copied from Kinsmusic |
| `src/components/social/glass.ts` | The one liquid glass style. Keep it the same as in Kinsmusic |
| `src/components/dashboard/section-tabs.tsx` | The sliding tab capsule, shared with Kinsmusic (one addition: the red dot) |
| `src/components/social/top-bar.tsx`, `bottom-bar.tsx` | The top row and the frosted bar with the tabs |
| `src/components/social/kins-switcher.tsx` | The logo and the menu of Kinsppl products behind it, the same as in Kinsmusic |
| `src/components/social/room.tsx` | The room: objects, people, walking, dragging |
| `src/lib/social/art.ts` | Every drawing: objects, characters, room colours. All original |
| `src/lib/social/store.ts` | What is saved, and `canSee`, the one check for private things |
| `src/lib/social/actions.ts` | Everything a tap can do |
| `src/lib/social/data.ts` | The sample friends, rooms and starting content |

## What is not real yet

There is no server. Friends are sample people who answer by themselves, invites reach nobody, and a room is saved only in the browser it was made in. Quiet hours, the daily summary and Report do nothing yet. A real version needs accounts and a server, and the privacy check in `store.ts` must then also run on that server.
