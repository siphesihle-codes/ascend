import type { Course } from "../types";

// Prerequisite intro course. The 5-year plan "follows on from" this one.
export const weekend: Course = {
  id: "weekend",
  order: -1,
  title: "Prereq — Weekend Fundamentals Rebuild",
  tagline:
    "Two days to reset the React/TypeScript and .NET fundamentals that AI-assisted coding quietly eroded. Saturday is .NET; Sunday is React/TS. Every concept here reappears — deeper — in the 5-year plan.",
  level: "Do this second",
  accent: "#58a6ff",
  modules: [
    /* ---------------- Saturday: .NET ---------------- */
    {
      id: "wk-sat",
      title: "Saturday — .NET Core Fundamentals",
      subtitle: "Hosting, DI, async, and data access — the four things you rely on every day",
      lessons: [
        {
          id: "wk-s1",
          title: "The isolated worker model & hosting",
          xp: 40,
          chunks: [
            {
              title: "Where your code actually runs",
              md: `The platform runs **.NET isolated-worker Azure Functions**: your code runs in its own process, separate from the Functions host, communicating over RPC. This matters because it changes what you control:

- **You own \`Program.cs\`** — you build the host, register services, and configure the middleware pipeline yourself (unlike the old in-process model). This is why the platform *has* a custom middleware pipeline to begin with.
- **No synchronization context** in the worker — which is why \`.Result\` doesn't deadlock here (but still starves the thread pool; Year 2 Q1).
- **Explicit middleware** via \`IFunctionsWorkerMiddleware\`, registered in \`Program.cs\`, running as an onion around your function.

Understand the startup sequence: \`HostBuilder\` → configure services (DI) → configure the worker/middleware → run. Every request then flows host → worker → middleware chain → your function.`,
              video: {
                youtubeId: "T95wb9j28zQ",
                title: "What is the Azure Functions isolated worker model for .NET?"
              }
            }
          ],
          quiz: [
            {
              q: "Why does the isolated-worker model mean the platform has an explicit, self-built middleware pipeline?",
              options: [
                "Isolated worker forbids middleware",
                "In isolated worker YOU build the host and configure the worker in Program.cs, so cross-cutting concerns (auth, logging, errors) are wired as your own IFunctionsWorkerMiddleware chain",
                "The Functions host injects it automatically",
                "Middleware only exists in ASP.NET, not Functions"
              ],
              answer: 1,
              explain:
                "Owning Program.cs means owning the pipeline. That's the whole reason AuthenticationMiddleware.cs and friends exist as explicit, registered middleware — and why the Year 1 hand-built pipeline maps so directly onto the real thing."
            }
          ],
          exercise: {
            task: `From an empty folder, scaffold a minimal .NET 8 isolated-worker Function app with one HTTP trigger and one custom middleware that logs the request. Run it locally, hit the endpoint, and confirm the middleware wraps the function. In your log, describe the startup sequence in three sentences from memory.`,
            timeboxMin: 90
          }
        },
        {
          id: "wk-s2",
          title: "Dependency injection & lifetimes",
          xp: 40,
          chunks: [
            {
              title: "Singleton, Scoped, Transient — and the trap",
              md: `DI is how every service in the platform gets its dependencies. The three lifetimes:

- **Singleton** — one instance for the whole process lifetime.
- **Scoped** — one instance per request/invocation scope.
- **Transient** — a new instance every time it's resolved.

The trap that causes real bugs: a **captive dependency** — inject a shorter-lived service (Scoped) into a longer-lived one (Singleton), and the singleton captures it forever, silently promoting its lifetime. One "per-request" object, now shared across every request and thread.

Two more real hazards to internalize now: a **Singleton holding a startup-fetched secret** breaks on rotation (the value never refreshes), and a **Singleton holding a raw \`HttpClient\`** contributes to socket/DNS problems. You'll audit the real registrations for exactly these in Year 1.`,
              video: {
                youtubeId: "ToFqISWq4is",
                title: "Should my Services be Transient, Scoped, or Singleton?"
              }
            }
          ],
          quiz: [
            {
              q: "A Singleton service takes a Scoped service in its constructor. What actually happens?",
              options: [
                "The DI container refreshes the scoped service each request",
                "Captive dependency: the singleton captures ONE scoped instance for the whole process — shared across all requests and threads, with stale-state and concurrency consequences",
                "It throws at startup always",
                "Nothing; lifetimes don't interact"
              ],
              answer: 1,
              explain:
                "The held object's effective lifetime becomes the holder's. A 'per-request' service pinned inside a singleton is neither per-request nor safe — Microsoft's container validates this in dev, and your Year 1 mini-container will too."
            }
          ],
          exercise: {
            task: `In a console app, register services of each lifetime and prove their behavior: resolve a Scoped service twice in one scope (same instance) and across two scopes (different), a Transient twice (different), a Singleton across scopes (same). Then deliberately inject a Scoped into a Singleton and observe the captured instance. Log what you saw.`,
            timeboxMin: 90
          }
        },
        {
          id: "wk-s3",
          title: "async/await, correctly",
          xp: 40,
          chunks: [
            {
              title: "await is not a thread, and .Result is a trap",
              md: `\`async\`/\`await\` is compiled into a **state machine** — at each \`await\`, if the awaitable isn't done, the method *returns* and a continuation resumes later. For true I/O, no thread waits at all ("there is no thread"); completion comes back from the OS.

The rules that keep you out of production incidents:

- **Async all the way** — an \`async\` method should be awaited, not blocked on. \`GetConfigurationAsync().Result\` blocks a thread doing nothing.
- **\`.Result\` / \`.Wait()\` / \`.GetAwaiter().GetResult()\`** deadlock under a synchronization context and starve the thread pool without one — both bad, differently.
- **\`ConfigureAwait(false)\`** in library code avoids capturing a context you don't need.

The auth middleware's \`.Result\` on its config fetch is this exact anti-pattern in the real codebase — you'll fix it in Year 2. Today, just be able to *see* it.`,
              video: {
                youtubeId: "R-z2Hv-7nxk",
                title: "Writing async/await from scratch in C# — Stephen Toub & Scott Hanselman"
              }
            }
          ],
          quiz: [
            {
              q: "During \`await\` on a pure I/O call, which thread is waiting for the result?",
              options: [
                "The calling thread, blocked efficiently",
                "None — the state machine returns and the continuation is scheduled when the OS signals completion; no managed thread is consumed while waiting",
                "A dedicated I/O thread",
                "The garbage collector thread"
              ],
              answer: 1,
              explain:
                "\"There is no thread.\" That's precisely why blocking with .Result is wasteful — it parks a real thread to wait for something that needed no thread, converting free async into thread-pool pressure."
            }
          ],
          exercise: {
            task: `Write a small program with an async method that does real I/O (an HTTP call or Task.Delay). Call it correctly (awaited) and incorrectly (.Result) and, if you can, demonstrate the difference under concurrency (e.g. 100 concurrent calls each way, compare latency). Log the mechanism in your own words.`,
            timeboxMin: 90
          }
        },
        {
          id: "wk-s4",
          title: "LINQ, IQueryable, and Dapper basics",
          xp: 40,
          chunks: [
            {
              title: "Where does this query run?",
              md: `The single most important LINQ question: **does this run in memory or in the database?**

- **\`IEnumerable<T>\`** LINQ takes \`Func\` delegates and runs **in memory** — the data is already loaded.
- **\`IQueryable<T>\`** LINQ takes **\`Expression\`** trees and is **translated** (to SQL, or by the platform's QueryBuilder) — the filtering happens at the source. Call \`.ToList()\` too early and you drag the whole table into memory, then filter — a classic performance bug.

**Dapper** is the platform's lightweight data access: you write the SQL, Dapper maps rows to objects. Learn the essentials — parameterized queries (never string-concatenate values — injection + plan-cache), \`Query<T>\`, multi-mapping for joins (\`splitOn\`), and \`QueryMultiple\` to batch round trips.

The expression-tree machinery behind \`IQueryable\` is something you'll *build a toy version of* in Year 1 — for now, just know which LINQ you're holding and where it executes.`
            }
          ],
          quiz: [
            {
              q: "Why must Dapper (and all SQL) use parameters instead of string-concatenating values into the query?",
              options: [
                "Parameters are shorter to type",
                "Two reasons: SQL-injection safety, and plan-cache reuse — the same parameterized text reuses one cached execution plan instead of bloating the cache with single-use plans",
                "Concatenation doesn't compile",
                "Parameters are required by C#"
              ],
              answer: 1,
              explain:
                "Untrusted values must never become SQL syntax, and SQL Server keys its plan cache on query text — so parameterization buys both security and performance. Your Year 1 toy query builder enforces this by emitting @p0, @p1…"
            },
            {
              q: "You call .ToList() on an IQueryable and THEN apply .Where(). What went wrong?",
              options: [
                "Nothing; order doesn't matter",
                "ToList() materializes the full result from the database into memory; the Where() now filters in memory instead of in SQL — potentially loading a whole table to keep a few rows",
                "Where() can't run on a List",
                "It runs the query twice"
              ],
              answer: 1,
              explain:
                "The boundary between IQueryable (translated to SQL) and IEnumerable (in-memory) is where the work moves from database to app. Materializing too early is a common, invisible performance bug."
            }
          ],
          exercise: {
            task: `Write two tiny experiments: (1) an IEnumerable vs IQueryable filter and note which executes where; (2) a Dapper query against any local DB using parameters, plus a multi-mapping join with splitOn. Log the "where does it run" answer for each.`,
            timeboxMin: 90
          }
        }
      ]
    },
    /* ---------------- Sunday: React / TypeScript ---------------- */
    {
      id: "wk-sun",
      title: "Sunday — React & TypeScript Fundamentals",
      subtitle: "Rendering, hooks, types that pay rent, and server state done right",
      lessons: [
        {
          id: "wk-u1",
          title: "How React actually renders",
          xp: 40,
          chunks: [
            {
              title: "Render, commit, and why things re-render",
              md: `React's model, precisely: a component **renders** (runs its function to produce a description of UI), React **reconciles** that against the previous output, and **commits** only the differences to the DOM. Rendering ≠ touching the DOM — most renders change nothing.

A component re-renders when:

- Its **state** changes (\`useState\` setter),
- Its **parent** re-renders (by default, regardless of props — this surprises people),
- Its **context** value changes.

Crucially, **props changing does not by itself trigger a re-render** — a parent re-rendering does, which usually coincides with new props. And passing a **new object/array/function literal** each render breaks referential equality, defeating \`memo\`/\`useMemo\` downstream. Understanding this is the whole basis of React performance and of not shooting yourself in the foot with unnecessary work.`,
              video: {
                youtubeId: "u_hjMGfYVGs",
                title: "React Re-render Explained"
              }
            }
          ],
          quiz: [
            {
              q: "A child component re-renders even though its props look identical. Most likely why?",
              options: [
                "React is buggy",
                "Its parent re-rendered — by default a child re-renders when its parent does, regardless of whether props changed",
                "The DOM changed",
                "State can't be the cause"
              ],
              answer: 1,
              explain:
                "Parent renders cascade to children by default. React.memo opts a child out of re-rendering when its props are referentially equal — which is why passing fresh object/function literals each render silently defeats it."
            }
          ],
          exercise: {
            task: `Build a tiny app with a parent and two children. Add a console.log render marker to each. Trigger a state change in the parent and observe both children re-render. Then wrap a child in React.memo and pass it a stable vs a fresh-literal prop; observe the difference. Log what you saw.`,
            timeboxMin: 75
          }
        },
        {
          id: "wk-u2",
          title: "Hooks & the state model",
          xp: 40,
          chunks: [
            {
              title: "useState, useEffect, useRef — and the rules",
              md: `The core hooks and their honest jobs:

- **\`useState\`** — state that, when changed, triggers a re-render. Setters are **asynchronous** within a handler (you won't see the new value on the next line) and can take an updater function (\`setN(n => n + 1)\`) to avoid stale-closure bugs.
- **\`useEffect\`** — synchronize with something *outside* React (subscriptions, timers, non-React APIs). Its **dependency array** decides when it re-runs; the **cleanup** function prevents leaks. The modern guidance: most data fetching should NOT be a hand-rolled \`useEffect\` — that's what TanStack Query is for (next lesson).
- **\`useRef\`** — a mutable box that **doesn't** trigger re-renders; for DOM nodes and values that persist across renders without causing them.

The **stale closure** is the bug to understand: an effect or callback captures the state value from the render it was created in (Year 1's C# closure lesson, in JavaScript form). The dependency array and updater functions are how you avoid it.`
            }
          ],
          quiz: [
            {
              q: "Inside a click handler you call setCount(count + 1) three times. Count goes up by 1, not 3. Why, and the fix?",
              options: [
                "React batches and drops calls; there's no fix",
                "All three read the same captured count from this render (stale closure) so they all set the same value; fix with the updater form setCount(c => c + 1)",
                "setState is broken",
                "You must use useRef instead"
              ],
              answer: 1,
              explain:
                "count is fixed for this render; count + 1 is the same value all three times. The updater form receives the latest queued value, so three updaters increment three times. Same capture-by-value lesson as C# closures."
            },
            {
              q: "What distinguishes useRef from useState?",
              options: [
                "useRef is faster",
                "Mutating a ref does NOT trigger a re-render (it's a persistent mutable box); changing state does. Use refs for DOM nodes and cross-render values you don't want to render on",
                "useRef can only hold DOM nodes",
                "They're interchangeable"
              ],
              answer: 1,
              explain:
                "State is for values the UI reflects (changes → render); refs are for values you need to persist without rendering. Choosing wrong causes either missing updates (used a ref) or render storms (used state)."
            }
          ],
          exercise: {
            task: `Build a counter that demonstrates the stale-closure bug (three setCount(count+1) → +1) then fix it with the updater form. Add a useEffect with a timer and a cleanup, and a useRef holding the interval id. Log the difference between state and ref in your own words.`,
            timeboxMin: 75
          }
        },
        {
          id: "wk-u3",
          title: "TypeScript that pays rent",
          xp: 40,
          chunks: [
            {
              title: "Make illegal states unrepresentable",
              md: `The highest-leverage TypeScript habit for your work: model data so **wrong states can't be typed**.

- **Discriminated unions** over optional-field bags. Instead of \`{ data?, error?, loading? }\` (8 combinations, ~3 valid), use \`{ status:'loading' } | { status:'success', data } | { status:'error', error }\`. The compiler then forces you to handle each case, and **narrowing** on \`status\` gives typed access to \`data\`/\`error\` for free.
- **\`unknown\` over \`any\`** at boundaries (API responses): \`any\` disables the type checker; \`unknown\` forces you to validate before use.
- **Generics** for reusable, type-preserving functions and components — a typed \`useFetch<T>\` returns \`T\`, not \`any\`.

You'll drill the deeper type-system machinery (conditional types, \`infer\`, mapped types, template literals) via type-challenges in Year 2. Today, just make discriminated unions and \`unknown\`-at-boundaries reflexive.`,
              video: {
                youtubeId: "xk_PbxR7G8A",
                title: "Advanced TypeScript: Let's Learn Generics — Matt Pocock"
              }
            }
          ],
          quiz: [
            {
              q: "Why is { status:'loading' } | { status:'success', data } | { status:'error', error } better than { data?, error?, loading? }?",
              options: [
                "It's shorter",
                "It makes illegal states unrepresentable — you can't type 'success with no data' or 'loading and error at once' — and narrowing on status gives typed access with compiler-enforced case handling",
                "Optional fields don't work in React",
                "Unions render faster"
              ],
              answer: 1,
              explain:
                "The optional-bag permits meaningless combinations the union forbids. This single habit eliminates a whole category of UI bugs and is the #1 TypeScript reflex the program builds — reinforced heavily in Year 2."
            },
            {
              q: "At an API boundary, why prefer typing a response as unknown over any?",
              options: [
                "unknown is faster",
                "any silently disables type checking downstream; unknown forces you to validate/narrow the value before using it, keeping the boundary honest",
                "They behave identically",
                "unknown can't be narrowed"
              ],
              answer: 1,
              explain:
                "any is a hole in the type system that propagates. unknown says 'we don't know yet — prove it before you use it', which is exactly the discipline you want where untrusted external data enters."
            }
          ],
          exercise: {
            task: `Refactor a real { data?, error?, loading? }-style type from any codebase into a discriminated union and update one consumer to narrow on the discriminant. Separately, type one API call's response as unknown and add a minimal validation before use. Log both before/after.`,
            timeboxMin: 75
          }
        },
        {
          id: "wk-u4",
          title: "Server state with TanStack Query",
          xp: 40,
          chunks: [
            {
              title: "staleTime, gcTime, and invalidation",
              md: `Fetched data is **server state** — it lives on a server, can go stale, and is shared across components. TanStack Query manages it so you stop hand-rolling \`useEffect\` fetches. The concepts that actually matter:

- **\`staleTime\`** — how long fetched data is considered **fresh** (no refetch). It's a *freshness* policy; it never removes data.
- **\`gcTime\`** (formerly cacheTime) — how long **inactive** data stays cached before garbage collection. It's an *eviction* policy. Confusing these two is the source of most cache bugs — including the platform's IndexedDB persistence staleness bug you'll study in Year 1.
- **Query keys** — hierarchical arrays (\`['accounts', id, 'tickets']\`); invalidation targets key prefixes, so key structure *is* your invalidation granularity.
- **Invalidation** — after a mutation, \`invalidateQueries\` marks matching queries stale so they refetch. This is how a change reaches every screen showing that data.

Get this right and you never copy fetched data into Redux (the anti-pattern Year 4 pays down).`,
              video: {
                youtubeId: "8-RTNnn9GR8",
                title: "React Query: The Bad Parts — TkDodo (React Day Berlin)"
              }
            }
          ],
          quiz: [
            {
              q: "staleTime vs gcTime — which is which?",
              options: [
                "Both control how long data is cached",
                "staleTime = how long data is considered fresh (freshness/refetch policy); gcTime = how long inactive data survives in cache before eviction (eviction policy)",
                "staleTime evicts data; gcTime refreshes it",
                "They're aliases for the same setting"
              ],
              answer: 1,
              explain:
                "staleTime never removes anything — it decides whether to refetch. gcTime decides when to drop inactive data from memory. The Year 1 IndexedDB staleness bug is exactly what happens when persisted data is 'fresh' by staleTime after hydration and never refetches."
            },
            {
              q: "Why do hierarchical query keys matter beyond naming taste?",
              options: [
                "They compress better",
                "Invalidation targets key prefixes, so the key hierarchy defines what invalidation granularity is possible — ['accounts', id] can invalidate everything under that account at once",
                "React requires arrays for keys",
                "They prevent typos only"
              ],
              answer: 1,
              explain:
                "Key structure is cache architecture. A mutation invalidating ['accounts', id] refreshes all related queries because they share that prefix — impossible with flat, ad-hoc string keys. Year 2's server-state standard formalizes this."
            }
          ],
          exercise: {
            task: `Build a small app with one TanStack Query hook (a list) and one mutation that adds to it. Use a hierarchical query key, set an explicit staleTime, and invalidate the list key on mutation success so the UI updates. In your log, explain staleTime vs gcTime in your own words, tied to the invalidation you just wrote.`,
            timeboxMin: 90
          }
        }
      ]
    }
  ]
};
