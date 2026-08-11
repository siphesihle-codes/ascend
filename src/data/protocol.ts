import type { Course } from "../types";

export const protocol: Course = {
  id: "protocol",
  order: 0,
  title: "Operating System: The Unaided-First Protocol",
  tagline:
    "How this program works. Why AI-assisted juniors plateau, and the protocol that guarantees you won't. Complete this before Year 1.",
  level: "Start here",
  accent: "#e3b341",
  modules: [
    {
      id: "p-m1",
      title: "The Method",
      subtitle: "The rules that every exercise in the next five years runs on",
      lessons: [
        {
          id: "p1",
          title: "Why AI-heavy juniors plateau",
          xp: 30,
          chunks: [
            {
              title: "Competence debt",
              md: `AI coding tools create a specific failure mode in early-career engineers: **competence debt**. You ship features that work, but the understanding that would normally accumulate from writing them yourself never lands. Interest comes due the first time something breaks in a way the model can't pattern-match — a deadlock under load, a stale cache that only reproduces in production, a token that validates when it shouldn't.

The uncomfortable rule this program is built on: **you cannot evaluate output above your own level of understanding.** If Copilot writes your middleware, your ceiling is Copilot's ceiling. Seniors and principals are paid precisely for the judgment that survives when the tooling is wrong.

## What "undeniable competence" means here

- You can reproduce, explain, and fix a bug with only a debugger, traces, and logs.
- You can hand-build a toy version of any mechanism you rely on: middleware pipelines, DI containers, query builders, JWT validation.
- You can predict behavior before running code: execution plans, RU charges, allocation costs, race windows.
- You can write the standard others follow, and defend it under review.`
            },
            {
              title: "AI as a lever, not a crutch",
              md: `This is not an anti-AI program — you'll use AI daily at work, and Year 3 makes you the person who builds agentic systems safely. The distinction that matters:

- **Crutch**: "solve this for me" before you've formed a hypothesis. Skill atrophies; debt compounds.
- **Lever**: "here is my attempt and my reasoning — critique it" after an unaided attempt. Skill compounds; the AI becomes a reviewer that scales your learning.

The protocol in the next lesson enforces the lever mode mechanically, so willpower is never the load-bearing element.`
            }
          ],
          quiz: [
            {
              q: "Why does the program insist you attempt every exercise unaided before touching AI?",
              options: [
                "Because AI-generated code is usually wrong",
                "Because you can't evaluate output above your own level of understanding — unaided ability is the ceiling on everything else",
                "Because employers ban AI tools",
                "To make exercises take longer and feel harder"
              ],
              answer: 1,
              explain:
                "The point isn't that AI is bad — it's that review quality, debugging, architecture, and (in Year 3) agent evals are all capped by what you can do and judge alone. The unaided attempt is how that ceiling rises."
            },
            {
              q: "You're stuck on an exercise at the timebox. What does the protocol say to do FIRST?",
              options: [
                "Ask AI to solve it so you can compare answers",
                "Skip it and come back later",
                "Write down your best hypothesis about why you're stuck, then consult AI as a reviewer",
                "Search for the solution and adapt it"
              ],
              answer: 2,
              explain:
                "Writing the hypothesis before consulting anything is the step that converts a failed attempt into training data for your own head. Then AI critiques your attempt — it never hands you a solution cold."
            }
          ]
        },
        {
          id: "p2",
          title: "The Unaided-First Protocol",
          xp: 30,
          chunks: [
            {
              title: "The four steps",
              md: `Every exercise in this app — katas, hand-builds, labs, design sessions — runs on the same protocol:

1. **Attempt fully unaided.** No AI, no Copilot, no searching for solutions. Set the stated timebox. Keep a running log as you work: what you believe, what you tried, what surprised you.
2. **At the timebox, if stuck:** write your best hypothesis about *why* you're stuck before consulting anything.
3. **Only then use AI — as a reviewer.** "Here is my attempt and my reasoning, critique it." Never "solve this."
4. **Write a three-sentence postmortem:** what you missed, what pattern it maps to, what you'll try first next time.

The log is not optional. It's your quarterly checkpoint evidence, and it's the difference between "I did some exercises" and a measurable trend line of unaided capability.`
            },
            {
              title: "The log format",
              md: `Keep one log file (Obsidian, plain markdown, anything durable). Per exercise:

\`\`\`
## 2026-08-03 — LRU cache hand-build (45m timebox)
Belief: doubly-linked list + hashmap, O(1) both ops
Tried: dict of nodes, head/tail sentinels
Surprised: eviction order broke when re-accessing head
Stuck hypothesis: my move-to-front doesn't unlink first
Postmortem: missed unlink-before-insert; maps to
"mutate-then-reinsert" pattern; next time draw the
pointer diagram before coding.
\`\`\`

Thirty seconds of writing per exercise. Over a quarter it becomes the dataset that tells you whether your unaided percentage is actually rising.`
            }
          ],
          quiz: [
            {
              q: "What is the correct prompt shape when you finally do consult AI under the protocol?",
              options: [
                "\"Solve this problem for me step by step\"",
                "\"Here is my attempt and my reasoning — critique it\"",
                "\"Give me a hint but not the answer\"",
                "\"Write tests for this so I can check my solution\""
              ],
              answer: 1,
              explain:
                "Reviewer mode keeps you the author. Even hint-mode leaks the solution shape. Attempt + reasoning + critique is the only mode that strengthens the muscle being trained."
            }
          ],
          exercise: {
            task: `Create your log file now (e.g. \`unaided-log.md\` in your notes vault). Write the header template and backfill one entry for the most recent bug you fixed at work: belief, what you tried, what surprised you, postmortem. This file is referenced by every future exercise in this app.`,
            timeboxMin: 15
          }
        },
        {
          id: "p3",
          title: "The weekly cadence: 13 hours",
          xp: 30,
          chunks: [
            {
              title: "Where the hours go",
              md: `The program assumes **13+ hours/week** on top of the day job (~650 hours/year). A default week in Year 1:

- **4h — Manual debugging dojo** (permanent habit): one real bug from work, debugged with only debugger + traces + logs, root cause written before any AI.
- **6h — Deep track** (the current quarter's main material: C# internals, SQL, hand-builds…).
- **3h — DSA katas**: 2–3 problems, 45-minute unaided timebox each, alternating TypeScript and C# weekly.

Protect the dojo above everything. It converts your actual job into training data, and its postmortems are the artifacts that make promotions legible.

## Non-negotiables

- Katas and the dojo never pause — not for certs, not for capstones, not (in Year 3+) for agent-building work. If they feel hard in Year 4, that's checkpoint data, not a scheduling problem.`
            }
          ],
          quiz: [
            {
              q: "Which activity is explicitly permanent and never paused for other work?",
              options: [
                "Certification prep",
                "The debugging dojo and DSA katas",
                "Capstone projects",
                "Conference talk preparation"
              ],
              answer: 1,
              explain:
                "The dojo and katas are the vital signs of unaided capability. Everything else flexes around them — by Year 4 they should feel like warmups, and if they don't, that's diagnostic."
            }
          ],
          exercise: {
            task: `Block the 13 hours in your actual calendar now: a recurring dojo block, deep-track blocks, and kata slots. Recurring events, not intentions. Screenshot or export the week and drop it in your log.`,
            timeboxMin: 20
          }
        },
        {
          id: "p4",
          title: "The quarterly checkpoint",
          xp: 30,
          chunks: [
            {
              title: "Five axes, thirty minutes, written",
              md: `Every quarter, score yourself in writing on five axes:

1. **Unaided capability** — from the logs: what % of problems fell inside the timebox without AI? On track: trending up (rough guide: 40% end of Y1, 70% end of Y2, near-total in-domain by Y3). Off track: flat, or you stopped logging.
2. **Artifacts** — count postmortems, memos, standards, RFCs. Y1: 2+ postmortems/quarter. Y2+: 1+ memo/standard/quarter. Y4+: 1 RFC-weight doc/quarter.
3. **Scope at work** — who reviews whom? Y2: peers request your review in your specialty. Y3: designs survive review. Y4: you influence work you don't touch. Two flat quarters = ask for scope or reassess where scope will come from.
4. **Curriculum progress** — one quarter of slip is noise; two is a re-plan.
5. **The teach test** — explain one thing you learned this quarter to a teammate or a recorded rubber duck, no notes. Can't? You memorized it; requeue it.

Ahead of schedule looks like axes 1–3 all green and work handing you scope faster than planned — in that case compress the next year rather than adding content.`
            }
          ],
          quiz: [
            {
              q: "You can't explain this quarter's key topic without notes. Per the checkpoint, what happened?",
              options: [
                "You need better notes",
                "You memorized it rather than learned it — requeue the topic",
                "The topic was too advanced for your level",
                "Nothing — explaining from memory is an unrealistic bar"
              ],
              answer: 1,
              explain:
                "The teach test is the cheapest reliable detector of shallow learning. Teaching publicly (Year 5) is the same test at maximum stakes — this is the training version."
            }
          ],
          exercise: {
            task: `Create \`checkpoints.md\` next to your unaided log with the five axes as headings and the first quarterly date scheduled in your calendar. Write your honest baseline today — including a guess at your current unaided percentage.`,
            timeboxMin: 30
          }
        }
      ]
    }
  ]
};
