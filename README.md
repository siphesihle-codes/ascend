# Ascend — Junior to Principal in 5 Years

A boot.dev-style installable **PWA** that turns a 5-year roadmap into a gamified, mastery-focused
course. Built for the **React/TypeScript + .NET / Azure** stack, grounded in the
**Unaided-First Protocol**.

## What's inside

- **8 courses**: two prerequisite intros (7-Day Codebase Mastery, Weekend Fundamentals Rebuild)
  + the Unaided-First Protocol + Years 1–5, mapped to your roadmap quarter by quarter.
- **~55 digestible lessons**, each split into short chunks, with checkpoint quizzes and an
  unaided exercise carrying a timebox.
- **Embedded YouTube videos** (curated, canonical sources) where a visual explanation earns its
  place — async internals (Stephen Toub), expression trees, Cosmos partitioning (Mark Brown),
  SQL plans (Brent Ozar), OAuth (Nate Barbettini), TanStack Query (TkDodo), DDIA (Kleppmann),
  staff engineering (Tanya Reilly), and more.
- **Gamification**: XP per lesson + quiz, rank progression **Junior I → Principal**, and a daily
  **streak**.
- **Spaced repetition**: quiz misses become Leitner cards (1 → 3 → 7 → 14 → 30 day intervals) that
  resurface in a **Review** queue so mastery stays permanent.
- **Offline / installable**: real service worker + manifest via `vite-plugin-pwa`. Progress is
  saved to `localStorage`.
- **Lesson gating**: lessons unlock in order, so the sequence (which is load-bearing in the plan)
  is respected.

## Run it

```bash
pnpm install
pnpm dev         # http://localhost:5173
```

Build for production (and to verify the PWA):

```bash
pnpm build
pnpm preview
```

Then in the browser you can "Install" it as an app. Deploy the `dist/` folder to Vercel, Netlify,
Azure Static Web Apps, or any static host.

## Project structure

```
src/
  data/           the curriculum (protocol + year1..year5), pure TS data
  components/     Dashboard, CourseView, LessonView, Quiz, Review, Video
  store.ts        XP / ranks / streak / spaced-repetition, localStorage persistence
  markdown.tsx    tiny markdown renderer for lesson chunks
  types.ts        shared types
```

## Editing the curriculum

Everything is data. To add or change a lesson, edit the relevant file in `src/data/`. A lesson is:

```ts
{
  id: "y1q1-9",          // must be unique; gating uses course order
  title: "…",
  xp: 60,
  chunks: [{ title, md, video? }],
  quiz: [{ q, options, answer, explain }],
  exercise?: { task, timeboxMin }
}
```

The `md` field supports `##`/`###` headings, `**bold**`, `*italic*`, `` `code` ``, fenced code
blocks, `-`/`1.` lists, and `[links](url)`.

## Notes

- All videos embed via `youtube-nocookie.com`.
- No backend — this is a client-only PWA; your progress lives in the browser. Clearing site data
  resets it (there's a Reset link on the dashboard too).
