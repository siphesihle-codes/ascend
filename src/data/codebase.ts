import type { Course } from "../types";

// Prerequisite intro course. The 5-year plan "follows on from" this one.
export const codebase: Course = {
  id: "codebase",
  order: -2,
  title: "Prereq — 7-Day Codebase Mastery",
  tagline:
    "Onboard to the Provide platform (or any large unfamiliar codebase) in one focused week. End the week able to trace any user action from React click to Cosmos write — the exact capability the Principal bar demands, rehearsed on day one.",
  level: "Do this first",
  accent: "#3fb950",
  modules: [
    {
      id: "cb-week",
      title: "The Seven Days",
      subtitle: "One theme per day, each ending in a written or drawn artifact you keep",
      lessons: [
        {
          id: "cb-d1",
          title: "Day 1 — Map the territory",
          xp: 40,
          chunks: [
            {
              title: "Structure before detail",
              md: `You cannot read a large codebase linearly — you'd drown. You read it **top-down, breadth-first**: understand the shape before any single file. Day 1 builds the map.

Do these in order:

1. **Inventory the repos.** List every repository and, in one sentence each, what it *is* (ProvideAPI, MS-Common, ProvideSharedAccessControlMiddleware, the front end, the Bicep/infra, ChatAPI…). Note which are **services** vs **shared libraries** vs **infra** — shared libraries are the high-blast-radius ones you'll respect later.
2. **Find the entry points.** For each service: where does execution *begin*? \`Program.cs\` for the Functions host; \`main.tsx\`/router for the front end. Entry points are the roots of every trace you'll ever do.
3. **Get it running locally.** The single highest-value Day 1 outcome: the emulator stack up, the front end talking to a local Function, one request succeeding. A codebase you can *run and break* teaches you 10× faster than one you only read.

Resist reading implementation today. You're drawing the country's borders, not its streets.`,
              video: {
                youtubeId: "JAwUn2-WBEs",
                title: "Understanding Large and Unfamiliar Codebases — Mike Shah"
              }
            },
            {
              title: "The dependency sketch",
              md: `Close the day by sketching the **service dependency graph** from what you've found: which service calls which, which shared libraries everyone consumes, where the gateway (APIM) sits, where the data stores (Cosmos, SQL) attach.

It will be wrong in places — that's the point. A wrong map you can correct beats no map. Every later day fills in and fixes it, and by Day 7 you redraw it from memory as the graduation test.

Keep the sketch in your log. Date it "Day 1 — first draft."`
            }
          ],
          quiz: [
            {
              q: "Why read a large codebase breadth-first (structure) before depth-first (a single feature's implementation)?",
              options: [
                "Depth-first is always a waste of time",
                "Without a structural map you can't tell where any file sits in the whole, so detail has nowhere to attach — you memorize lines instead of understanding systems",
                "Breadth-first is faster to type",
                "It's the only way version control works"
              ],
              answer: 1,
              explain:
                "The map gives every later detail a home. Reading AuthenticationMiddleware.cs means something once you know it's in a shared library every service consumes; in isolation it's just code."
            },
            {
              q: "What's the highest-value single outcome of Day 1?",
              options: [
                "Reading every file in the main service",
                "Getting the stack running locally so you can run it and break it",
                "Memorizing the folder names",
                "Rewriting the README"
              ],
              answer: 1,
              explain:
                "A runnable, breakable local stack is a feedback loop. Every subsequent day's tracing, breakpoints, and experiments depend on it — which is why it's the Day 1 priority, not passive reading."
            }
          ],
          exercise: {
            task: `Get the emulator stack running end to end locally (front end → local Function → local data). Then produce two artifacts in your log: (1) the one-sentence-per-repo inventory tagged service/library/infra, (2) the first-draft service dependency sketch dated "Day 1". Timebox the reading; spend the surplus on getting it running.`,
            timeboxMin: 180
          }
        },
        {
          id: "cb-d2",
          title: "Day 2 — Trace one request end to end",
          xp: 40,
          chunks: [
            {
              title: "One thread, all the way through",
              md: `Pick the simplest real user action — a page that loads one entity, say the current user profile. Today you follow that **single request** through every layer, breakpoint by breakpoint:

- **React**: the component mounts → the TanStack Query hook fires → the fetch leaves the browser (watch it in the Network tab).
- **Gateway**: APIM receives it, applies inbound policy (subscription key? \`validate-jwt\`?), forwards.
- **Function**: the isolated worker entry, then each middleware in order, then the function body.
- **Data**: the repository call, the actual Cosmos/SQL query, the bytes coming back.
- **Return**: the response unwinding back out through middleware, across the gateway, into the query cache, into a render.

Attach the debugger on the backend; use React DevTools + Network on the front. **Draw the sequence diagram as you go**, then redraw it from memory tomorrow.`
            },
            {
              title: "The trace is the backbone",
              md: `This one trace is the backbone every other day hangs off:

- Day 3 zooms into the middleware segment.
- Day 4 zooms into the data segment.
- Day 5 zooms into the React/cache segment.

So invest here. When something is unclear, write the *question* in your log rather than rabbit-holing — you'll answer it on the day that owns that layer. A good trace produces a to-do list of precise questions, not a pile of half-understood code.`
            }
          ],
          quiz: [
            {
              q: "Why trace ONE simple request through all layers before studying any layer deeply?",
              options: [
                "To find bugs immediately",
                "The end-to-end thread is the skeleton every deep dive attaches to — you learn how the layers connect before what each contains, so later detail has structure",
                "Simple requests have no middleware",
                "It's required to run the app"
              ],
              answer: 1,
              explain:
                "Connections before contents. Knowing the request's full path means Day 3's middleware study and Day 4's data study slot into a whole you already hold, instead of floating free."
            }
          ],
          exercise: {
            task: `Trace one entity-load request end to end with debugger + Network + React DevTools. Draw the full sequence diagram (React → APIM → middleware → function → data → back). Log every "why does it…" question you hit, tagged with the layer that owns it — that's your reading list for Days 3–5.`,
            timeboxMin: 150
          }
        },
        {
          id: "cb-d3",
          title: "Day 3 — The auth & middleware pipeline",
          xp: 40,
          chunks: [
            {
              title: "The onion, examined",
              md: `Zoom into the middleware segment from yesterday's trace. Read each \`IFunctionsWorkerMiddleware\` in registration order and answer, per middleware:

- What does it read from / write to the \`FunctionContext\`?
- Can it **short-circuit** (return without calling \`next\`)? Auth should — verify unauthenticated requests never reach the function body.
- What does it do on the **unwind** (after \`next\` returns), and how are exceptions handled?

Pay special attention to \`AuthenticationMiddleware.cs\` in ProvideSharedAccessControlMiddleware — it's the one you'll critique in depth in Year 1. Today you only need to understand *what it does*; the *what's wrong with it* comes later. But note anything that smells: a \`.Result\`, a per-request allocation, a validation flag set to \`false\`. Curiosity logged now becomes findings later.`
            },
            {
              title: "How identity actually arrives",
              md: `Follow the token: where does the JWT come from (MSAL on the front end), how does it travel (Authorization header), who validates it (APIM? the middleware? both?), and how does a validated identity become the \`[Permission]\` checks the function body relies on?

You don't need to master OAuth today (Year 2 does that). You need the *shape*: token in → validation → claims/permissions on the context → authorization decisions downstream. That shape is the safety substrate the whole platform — and eventually the ChatAPI agent — rides on.`
            }
          ],
          quiz: [
            {
              q: "A middleware 'short-circuits'. In pipeline terms, what does that mean and where is it correct?",
              options: [
                "It throws an exception to stop processing",
                "It returns without calling next() — correct for auth, which must stop an unauthenticated request before it reaches the function body",
                "It skips the next middleware but still runs the function",
                "It runs next() twice for safety"
              ],
              answer: 1,
              explain:
                "Not calling next() ends the descent; the response unwinds through the outer layers. Auth writing a 401 and returning is the canonical short-circuit — the function body never executes."
            }
          ],
          exercise: {
            task: `Document the middleware pipeline: an ordered table of each middleware — what it reads/writes on the context, whether it can short-circuit, its unwind/exception behavior. Follow the token from MSAL to the [Permission] check. Note (don't yet fix) anything that smells in AuthenticationMiddleware.cs.`,
            timeboxMin: 120
          }
        },
        {
          id: "cb-d4",
          title: "Day 4 — The data layer",
          xp: 40,
          chunks: [
            {
              title: "Two stores, two mental models",
              md: `Zoom into the data segment. The platform uses **both** Cosmos and SQL Server (via Dapper) — learn where each is used and why:

- **Cosmos**: which aggregates live here, what the **partition keys** are, and what the common query shapes cost. You'll go deep in Year 2; today, just find the containers and their partition keys and note which queries are point reads vs cross-partition.
- **SQL / Dapper**: which repositories call stored procedures, how rows map to objects (multi-mapping), where \`QueryMultiple\` batches round trips. Find one repository method and read its SQL.

The question to answer for each store: **what access pattern was it chosen for?** Cosmos for scale/partitioned reads; SQL for relational/transactional work. Mismatches (relational joins forced onto Cosmos, or high-scale point reads forced onto SQL) are where performance incidents hide.`
            },
            {
              title: "Find one N+1",
              md: `A concrete hunt to make the layer real: look for a place where a query runs **inside a loop** — a repository method called once per item in a collection. That's an **N+1**: one query becomes N, invisible in the code, lethal in the profiler.

You may or may not find one today, but the *habit* of scanning for per-item queries is one of the highest-value review reflexes you can build, and it's exactly what the Year 1 expression-tree work sharpens. Log any candidate.`
            }
          ],
          quiz: [
            {
              q: "When examining a Cosmos container on Day 4, the single most important thing to identify is:",
              options: [
                "The number of documents",
                "The partition key — it determines which queries are cheap point/single-partition reads vs expensive cross-partition fan-outs",
                "The document JSON formatting",
                "The container's creation date"
              ],
              answer: 1,
              explain:
                "Partition key is ~90% of Cosmos cost and performance. Knowing it lets you predict, for any query, whether it's a cheap point read or a fan-out that bills every partition — the Year 2 skill, previewed."
            },
            {
              q: "What is an N+1 query and why is it dangerous?",
              options: [
                "A query with N+1 columns; it's just verbose",
                "One query per item in a loop (N queries) instead of one batched query — invisible in the code, but multiplies database round trips and can cripple a page under real data volumes",
                "A query that returns N+1 rows",
                "A deliberately redundant query for caching"
              ],
              answer: 1,
              explain:
                "The loop hides the cost: the repo method looks like one call, but runs per-item. It performs fine on 3 test rows and falls over on 3,000 production rows — which is why scanning for per-item queries is a core review reflex."
            }
          ],
          exercise: {
            task: `Map the data layer: list Cosmos containers with their partition keys and one common query shape each (cheap or fan-out?), and trace one Dapper repository method to its SQL. Hunt for one N+1 candidate and log it. One page total.`,
            timeboxMin: 120
          }
        },
        {
          id: "cb-d5",
          title: "Day 5 — Front-end architecture",
          xp: 40,
          chunks: [
            {
              title: "Server state vs client state",
              md: `Zoom into the React/cache segment. The platform's front end has three kinds of state, and the whole architecture makes sense once you separate them:

- **Server state** — anything fetched: lives (or should live) in **TanStack Query**. Find the query hooks, note the **query keys** and any \`staleTime\`/\`gcTime\`/persistence config. The IndexedDB persister is here — the source of a real staleness bug you'll study in Year 1.
- **Client state** — cross-cutting UI state: **Redux**. Note what's in it, and flag anything that's actually *fetched data misplaced into Redux* (the anti-pattern Year 4's retirement plan pays down).
- **Ephemeral state** — component \`useState\`.

Then find the **Form Builder / Renderer** — the json-logic-driven dynamic form engine. You don't need to master it; just locate its schema contract and how a rule drives visibility/validation.`,
              video: {
                youtubeId: "u_hjMGfYVGs",
                title: "React Re-render Explained"
              }
            },
            {
              title: "How a change reaches the screen",
              md: `Close the loop from Day 2's return path: a mutation fires → the server state changes → which **query keys get invalidated** → which components re-render. Understanding invalidation is understanding the front end's data flow.

If you can answer "when I edit this entity, how does the list showing it update?" you understand the platform's server-state discipline well enough to build on it — and you're primed for the Year 2 design standard that formalizes it.`
            }
          ],
          quiz: [
            {
              q: "You find fetched API data copied into a Redux slice. Why is that the anti-pattern the platform is trying to move away from?",
              options: [
                "Redux is deprecated",
                "It forks one source of truth into two lifecycles — the Redux copy misses TanStack Query's refetches/invalidations and becomes the stale one",
                "Redux can't store objects",
                "It uses too much memory"
              ],
              answer: 1,
              explain:
                "Server state belongs in the cache that manages its freshness. A hand-maintained Redux copy has no refetch/invalidation policy and drifts stale — exactly the class of bug the Year 4 Redux-retirement plan removes."
            }
          ],
          exercise: {
            task: `Document the front-end state map: list the main TanStack Query hooks with their keys and freshness config, what lives in Redux (flagging any misplaced server state), and locate the Form Builder's schema contract. Trace one mutation → invalidation → re-render path.`,
            timeboxMin: 120
          }
        },
        {
          id: "cb-d6",
          title: "Day 6 — Cross-cutting concerns",
          xp: 40,
          chunks: [
            {
              title: "The invisible infrastructure",
              md: `The systems that touch every request but belong to no single feature:

- **Telemetry**: App Insights wiring, and the **correlation id** (\`MS-Correlation-id\`) that threads a user action across services. Find how it's set and propagated — it's the tool you'll live in during every future incident.
- **Configuration & secrets**: where config comes from (app settings, Key Vault), and whether secrets are fetched via **managed identity** or captured at startup (the rotation hazard you'll analyze in Year 2).
- **CI/CD & infra**: the pipelines, the Bicep (\`infra/main.bicep\` in kb-function is the model), and — critically — **staging slots and swaps** (the fa-snow-api stale-slot incident is a Year 3 case study).
- **Shared libraries**: MS-Common and the middleware library — the highest-blast-radius change surface, which Year 4 teaches you to release safely.`
            },
            {
              title: "Where the bodies are buried",
              md: `Ask a teammate (or read closed incidents in Azure DevOps): **what breaks most often, and where are the sharp edges?** Every codebase has institutional knowledge that isn't written down — the service that's fragile, the migration half-done, the config that bites newcomers.

Write these down. Knowing the platform's *known failure modes* on Day 6 makes you useful in incidents months before you'd otherwise be — and it seeds your debugging-dojo material for Year 1.`
            }
          ],
          quiz: [
            {
              q: "Why is the correlation id (MS-Correlation-id) worth finding on Day 6?",
              options: [
                "It's required to compile",
                "It threads one user action across every service hop in App Insights — it's the primary tool for tracing and debugging distributed incidents later",
                "It encrypts requests",
                "It's the primary key in Cosmos"
              ],
              answer: 1,
              explain:
                "One id, many hops. Without correlation you're matching timestamps across services and guessing; with it you pivot to the whole story of a request. Year 3 makes propagating it a required standard."
            }
          ],
          exercise: {
            task: `Document the cross-cutting layer: how correlation ids flow, where config/secrets come from (managed identity vs startup capture — flag captures), the CI/CD + slot-swap setup, and the shared libraries. Interview a teammate or read closed incidents for the top three known failure modes and log them.`,
            timeboxMin: 120
          }
        },
        {
          id: "cb-d7",
          title: "Day 7 — Prove it",
          xp: 60,
          chunks: [
            {
              title: "Draw the whole thing from memory",
              md: `Graduation. Two tests:

1. **Redraw the full architecture from memory** — every service, shared library, the gateway, both data stores, the front-end state layers, the telemetry backbone. Then compare against your Day 1 sketch and the corrections from Days 2–6. The gap between Day 1 and Day 7 *is* your week's learning, made visible.

2. **Fix one small real bug** end to end — a genuine ticket or a closed bug you reproduce. Front end to data if possible. Nothing proves you've mastered the map like successfully changing the territory.

The bar: you can **trace any user action from React click to Cosmos write from memory**. That's not a coincidence — it's the exact Year-5 Principal-bar capability, and rehearsing it in week one tells you where the map is still thin.`
            },
            {
              title: "The onboarding doc you wish you'd had",
              md: `Final artifact: write the **onboarding doc for the next new hire** — the architecture overview, the run-it-locally steps, the sharp edges, the known failure modes. Two benefits: it cements your own understanding (teaching is the strongest test), and it's an immediate, visible contribution that earns credibility from week one.

This is a preview of the whole program's thesis: understanding you build unaided, then make legible to others, is what real seniority looks like. You'll do the grown-up version of this in Years 4–5 as standards and RFCs. Here it's an onboarding doc — same muscle, smaller scope.`
            }
          ],
          quiz: [
            {
              q: "The Day 7 bar — 'trace any user action from React click to Cosmos write from memory' — is notable because…",
              options: [
                "It's an unrealistic stretch goal",
                "It's the exact Year-5 Principal-bar capability, rehearsed in week one so you can see where your understanding is still thin",
                "It only applies to senior engineers",
                "It's impossible without AI"
              ],
              answer: 1,
              explain:
                "Same capability, different fidelity. Doing it now at onboarding fidelity reveals the thin spots to fill; doing it at Principal fidelity in Year 5 is the graduation of the whole program."
            },
            {
              q: "Why is writing the next-hire onboarding doc part of the exercise, not busywork?",
              options: [
                "Documentation is legally required",
                "Teaching cements your own understanding (the strongest test that you actually learned it) and is a visible contribution that builds credibility immediately",
                "It replaces the need to fix a bug",
                "It's only for managers"
              ],
              answer: 1,
              explain:
                "Explaining the system exposes exactly the parts you don't understand. The doc is both a learning tool and a week-one contribution — the small-scale version of the standards-and-RFCs work that defines Staff+."
            }
          ],
          exercise: {
            task: `Graduation: (1) redraw the full architecture from memory and diff against your week's notes; (2) fix one small real bug end to end; (3) write the next-hire onboarding doc (architecture, run-locally, sharp edges, known failure modes). Confirm you can narrate a full React-click → Cosmos-write trace unaided — record it if you can.`,
            timeboxMin: 180
          }
        }
      ]
    }
  ]
};
