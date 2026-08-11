import type { Course } from "../types";

// Year 1 — Rebuild the Foundation (Junior → Mid). Months 0–6 = junior → intermediate sprint.
export const year1: Course = {
  id: "year1",
  order: 1,
  title: "Year 1 — Rebuild the Foundation",
  tagline:
    "Earn back the fundamentals outsourced to AI. Junior → Mid: debugging, C# under the hood, DSA, SQL, and hand-building the platform's four cleverest mechanisms. Months 0–6 take you junior → intermediate.",
  level: "Junior → Mid",
  accent: "#58a6ff",
  modules: [
    /* ================= Q1 ================= */
    {
      id: "y1q1",
      title: "Q1 — Debugging & C# Mechanics",
      subtitle: "The debugging dojo becomes a permanent habit; C# stops being magic",
      lessons: [
        {
          id: "y1q1-1",
          title: "Hypothesis-driven debugging",
          xp: 60,
          chunks: [
            {
              title: "Symptom → hypotheses → prediction → test",
              md: `Most juniors debug by *staring and poking* — change something, rerun, hope. The method that scales to production incidents is closer to science:

1. **State the symptom precisely.** "Login breaks" is not a symptom. "POST /provide/user returns 200 but the UI shows stale display name after reload" is.
2. **Rank hypotheses** by plausibility × cheapness-to-test. Write them down — the writing forces them to be concrete.
3. **Derive a testable prediction** from the top hypothesis: "if the IndexedDB cache is winning over the network response, then clearing site data will fix one reload only."
4. **Run the test, eliminate, repeat.** Every eliminated hypothesis is progress even when the bug survives.

The dojo rule: **no AI until a written root cause exists.** Your tools are the debugger, App Insights traces, and logs. AI afterwards is welcome to critique the postmortem.`
            },
            {
              title: "Why closed bugs are a goldmine",
              md: `Your weekly dojo material: your own tickets, or *closed* bugs spelunked from Azure DevOps. Closed bugs are ideal training because the answer key exists — reproduce the bug locally against the emulator stack, root-cause it yourself, then compare against the actual fix commit.

- Match: confidence data.
- Mismatch where the real fix is better: exactly the gap the dojo exists to close.
- Mismatch where *your* analysis is better: it happens sooner than you think, and it's the first sign of the reviewer you're becoming.`
            }
          ],
          quiz: [
            {
              q: "What must exist before you're allowed to consult AI about a dojo bug?",
              options: [
                "A minimal reproduction",
                "A written root cause",
                "Approval from a senior",
                "A failing unit test"
              ],
              answer: 1,
              explain:
                "The dojo trains root-cause reasoning, so the root cause — right or wrong — must be written first. AI then critiques your reasoning instead of replacing it."
            },
            {
              q: "Which is the best-formed debugging hypothesis?",
              options: [
                "\"Something is wrong with the cache\"",
                "\"The frontend is buggy\"",
                "\"The persisted IndexedDB cache is restored after the fresh network response resolves, so the stale value wins the write race on reload\"",
                "\"It works on my machine, so it's environmental\""
              ],
              answer: 2,
              explain:
                "A useful hypothesis names a mechanism and implies a testable prediction (e.g. delay hydration and the bug disappears). Vague blame has no test."
            }
          ],
          exercise: {
            task: `Start the dojo this week. Pick one real bug (yours or a closed one from Azure DevOps), reproduce it locally, and run the four-step loop with a written log: symptom, ranked hypotheses, predictions, tests, root cause. Only then compare with the real fix and write the 3-sentence postmortem.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q1-2",
          title: "Step through the middleware chain",
          xp: 60,
          chunks: [
            {
              title: "One request, end to end, in the debugger",
              md: `Attach the debugger to a running isolated-worker Azure Function and follow **one request** through the entire middleware chain — no skipping. You're mapping the real execution order: worker entry → each \`IFunctionsWorkerMiddleware\` in registration order → binding → your function body → the unwind path back out.

Watch specifically for:

- Where the pipeline can **short-circuit** (auth failure should never reach the function body — verify it doesn't).
- What each middleware puts on the \`FunctionContext\` for later middlewares to read.
- What happens to exceptions on the unwind — who catches, who logs, who rewrites the response.

Afterwards, **draw the sequence diagram from memory**. The from-memory constraint is the exercise; drawing while looking is transcription, not understanding.`
            }
          ],
          quiz: [
            {
              q: "Why draw the middleware sequence diagram from memory instead of while stepping?",
              options: [
                "Memory drawings are neater",
                "Because recall-then-verify reveals what you actually internalized; copying reveals nothing",
                "To save debugger time",
                "Because the debugger view is misleading"
              ],
              answer: 1,
              explain:
                "Retrieval practice: the gaps in your from-memory diagram are precisely the parts of the pipeline you don't yet own. Verify against a second stepping pass."
            },
            {
              q: "In an isolated-worker Functions app, middleware executes…",
              options: [
                "In alphabetical order by class name",
                "In the order registered on the worker, wrapping the function like nested layers",
                "In parallel for performance",
                "Only when an exception occurs"
              ],
              answer: 1,
              explain:
                "Registration order defines the onion: first registered = outermost layer, seeing the request first and the response last. Short-circuiting means not calling the next delegate."
            }
          ],
          exercise: {
            task: `Do the stepping session against your local emulator stack, then draw the full sequence diagram from memory (middlewares, function, unwind, exception path). Compare against a second pass and log every gap you found.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q1-3",
          title: "Case study: the persisted-cache staleness bug",
          xp: 60,
          chunks: [
            {
              title: "When IndexedDB wins a race it should lose",
              md: `The platform persists TanStack Query's cache to IndexedDB so reloads feel instant. The bug: intercept \`/provide/user\` in devtools, change the response, reload — and watch the **old** IndexedDB value overwrite the fresh network data in the UI.

Reproduce it, then explain the exact mechanism in writing. You're looking for the interaction of:

- **Hydration timing** — the persister restores the cached client asynchronously; queries may already be in flight.
- **staleTime vs gcTime** — a restored query within \`staleTime\` is treated as fresh, so no refetch fires at all.
- **maxAge of the persister** — how old a snapshot is still allowed to hydrate.

This one bug teaches the entire server-state model: freshness is a *policy you configure*, not a property the library guarantees.`,
              video: {
                youtubeId: "PtHRZqh3LHI",
                title: "React Query tips from the maintainer (TkDodo)"
              }
            }
          ],
          quiz: [
            {
              q: "A query restored from the IndexedDB persister shows stale data and never refetches. Most likely cause?",
              options: [
                "IndexedDB is corrupted",
                "The restored entry is within staleTime, so TanStack Query treats it as fresh and skips the refetch",
                "The network request failed silently",
                "React rendered before the DOM was ready"
              ],
              answer: 1,
              explain:
                "Persisted entries carry their timestamps. If dataUpdatedAt is within staleTime after hydration, the query is 'fresh' by definition and no refetch is triggered — the policy did exactly what it was configured to do."
            },
            {
              q: "What is gcTime (formerly cacheTime) in TanStack Query?",
              options: [
                "How long data is considered fresh",
                "How long unused query data stays in memory before being garbage-collected",
                "The interval between background refetches",
                "The maximum age of the persisted snapshot"
              ],
              answer: 1,
              explain:
                "staleTime governs freshness (refetch policy); gcTime governs eviction of inactive queries. Conflating them is the root of most cache bugs — including this one interacting with the persister's maxAge."
            }
          ],
          exercise: {
            task: `Reproduce the staleness bug locally: intercept the user endpoint in devtools, reload, observe IndexedDB winning. Write one page explaining the mechanism (hydration timing + staleTime + maxAge), and propose the minimal config change that fixes it. Unaided first; then check your explanation against the TanStack docs.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q1-4",
          title: "Tracing production incidents with correlated telemetry",
          xp: 60,
          chunks: [
            {
              title: "\"Staging works, prod 404s\"",
              md: `Take one real "works in staging, 404s in prod" style incident and trace it **end to end** through App Insights: the failing request, its operation Id, every dependency call it fanned out to, and the exact hop where behavior diverged.

The skills being built:

- **Correlation**: one user action = one operation Id threading through APIM → Function → downstream service. Learn to pivot on it in Kusto (\`union requests, dependencies, exceptions | where operation_Id == "..."\`).
- **Divergence hunting**: staging-vs-prod differences are always one of config, identity, routing, data, or deployment slot. Enumerate and eliminate in that order — slot-swap leftovers and stale app settings are chronic offenders in Functions.
- **Evidence discipline**: the trace timeline is your source of truth, not the deploy log or anyone's memory of what shipped.`
            }
          ],
          quiz: [
            {
              q: "What makes distributed traces navigable across APIM → Function → downstream services?",
              options: [
                "Matching timestamps",
                "A shared correlation/operation Id propagated across every hop",
                "Identical URL paths",
                "App Insights sampling"
              ],
              answer: 1,
              explain:
                "Correlation IDs (W3C traceparent / operation_Id, plus headers like MS-Correlation-id) stitch the hops into one story. Without propagation you're matching timestamps and guessing — which is why Year 3 makes propagation a required standard."
            }
          ],
          exercise: {
            task: `Pick one prod-vs-staging incident (live or historical). Build the full correlated timeline in App Insights, identify the divergent hop, and write the incident narrative: symptom, trace evidence, root cause, fix, prevention. This doubles as one of your quarterly postmortem artifacts.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q1-5",
          title: "C# under the hood I: closures and captured variables",
          xp: 60,
          chunks: [
            {
              title: "The compiler is writing classes behind your back",
              md: `Read the relevant *C# in Depth* chapters, then prove the claims to yourself in a console app — that's the pattern for this whole track: **one chapter, one experiment, one claim proven**.

Closures first, because they bite in real code:

\`\`\`csharp
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i));   // captures the VARIABLE
foreach (var a in actions) a();             // prints 333? 012?
\`\`\`

In modern C#, \`for\` shares one \`i\` across iterations (prints \`333\`), while \`foreach\` gets a fresh iteration variable each pass. The compiler lowers captures into hidden **display classes** — a lambda capturing a local means an allocation and a shared mutable cell.

Paste the snippet into **sharplab.io** and read the lowered C#. Seeing the display class once permanently changes how you read lambdas in hot paths — and explains a family of "why does every callback see the last value" bugs in both C# and JavaScript.`
            }
          ],
          quiz: [
            {
              q: "What does a C# lambda actually capture?",
              options: [
                "A snapshot of the variable's value at lambda creation",
                "The variable itself — a reference to a shared mutable cell (a compiler-generated display class field)",
                "A deep copy of all reachable state",
                "Nothing unless you use the ref keyword"
              ],
              answer: 1,
              explain:
                "Captures are by-variable, not by-value. That's why the for-loop prints 333: three lambdas share one hoisted i. It's also why capturing loop state into async work is a classic race."
            },
            {
              q: "Why should you care that captures allocate a display class?",
              options: [
                "It doesn't matter; the JIT removes it",
                "In hot paths (per-request middleware, tight loops) hidden allocations become GC pressure you never see in the source",
                "Display classes are not thread-safe by default",
                "Both the allocation cost and the shared-mutable-state hazard are real"
              ],
              answer: 3,
              explain:
                "Two distinct costs: allocation pressure in hot paths, and the correctness hazard of multiple lambdas mutating one captured cell — possibly across threads."
            }
          ],
          exercise: {
            task: `Write the console experiment: the for/foreach capture difference, plus a version that fixes the for-loop by copying to a local inside the loop. Then inspect both on sharplab.io and paste the display-class snippet into your log with a two-sentence explanation.`,
            timeboxMin: 45
          }
        },
        {
          id: "y1q1-6",
          title: "C# under the hood II: async state machines",
          xp: 60,
          chunks: [
            {
              title: "await is a compiler rewrite, not a thread",
              md: `Every \`async\` method is compiled into a **state machine struct**: your method body becomes \`MoveNext()\`, each \`await\` becomes a state transition, and locals get hoisted into fields. When the awaitable isn't complete, the machine registers a continuation and *returns* — no thread blocks, no thread "waits". For true I/O, **there is no thread** parked on the operation at all; completion comes back via the OS (IOCP on Windows) and the continuation is scheduled.

Prove it on sharplab.io: write a two-await method and read the generated \`IAsyncStateMachine\`. Identify the state field, hoisted locals, and the \`AsyncTaskMethodBuilder\`.

This is the foundation for Year 2's concurrency work — deadlocks, \`.Result\`, and thread-pool starvation only make sense once you've seen the machine.`,
              video: {
                youtubeId: "R-z2Hv-7nxk",
                title: "Deep .NET: Writing async/await from scratch with Stephen Toub & Scott Hanselman"
              }
            }
          ],
          quiz: [
            {
              q: "During \`await someHttpCall()\` on a pure I/O operation, which thread waits for the response?",
              options: [
                "The thread that called await, blocked efficiently",
                "A dedicated I/O thread from the thread pool",
                "None — the state machine returns; OS completion (e.g. IOCP) later schedules the continuation",
                "The finalizer thread"
              ],
              answer: 2,
              explain:
                "\"There is no thread.\" The request is handed to the OS/driver; no managed thread is consumed while waiting. That's exactly why blocking with .Result (which DOES park a thread) is such a waste — Year 2 Q1 territory."
            },
            {
              q: "What does each await in an async method become after compilation?",
              options: [
                "A call to Thread.Sleep with a callback",
                "A state transition in a compiler-generated state machine whose MoveNext() resumes after the awaitable completes",
                "A lock around the awaited expression",
                "A new background thread"
              ],
              answer: 1,
              explain:
                "The method is rewritten into MoveNext() on a state machine; locals become fields (with capture-like lifetime consequences), and the builder wires continuations."
            }
          ],
          exercise: {
            task: `On sharplab.io, lower an async method with two awaits and a local variable used across them. In your log, identify: the state field's values across transitions, where the local went, and what schedules MoveNext again. Then explain — in three sentences, from memory — why no thread is consumed during the awaits.`,
            timeboxMin: 60
          }
        },
        {
          id: "y1q1-7",
          title: "C# under the hood III: boxing, structs, and memory",
          xp: 60,
          chunks: [
            {
              title: "Where your allocations actually come from",
              md: `Three claims to prove with console experiments + sharplab:

- **Boxing**: assigning a struct to \`object\` or a non-generic interface variable copies it to the heap. \`int i = 5; object o = i;\` allocates. So does calling \`GetType()\` on a struct, string-concatenating a struct without ToString, or using non-generic collections.
- **Generics defeat boxing**: \`List<int>\` stores unboxed ints; \`ArrayList\` boxes every one. Constrained generic calls (\`where T : IComparable<T>\`) avoid the box that interface dispatch would cost.
- **Structs copy by value**: passing a large struct copies it every time; mutating a struct returned by a property mutates a *copy* (the classic "why didn't my change stick" bug).

Measure one of them: sum 10M ints via \`List<int>\` vs \`ArrayList\` with \`BenchmarkDotNet\` or even a Stopwatch + GC.GetAllocatedBytesForCurrentThread. The numbers make the abstraction permanent.`
            }
          ],
          quiz: [
            {
              q: "Which of these boxes an int?",
              options: [
                "Storing it in a List<int>",
                "Passing it to a method taking object",
                "Adding it to another int",
                "Passing it as a generic T with no interface constraint"
              ],
              answer: 1,
              explain:
                "object (and non-generic interfaces) force the value onto the heap with a type header. Generic type parameters keep values unboxed — that's the point of generics."
            },
            {
              q: "You mutate a struct obtained from a property getter and the change doesn't persist. Why?",
              options: [
                "Structs are immutable by default",
                "The getter returned a copy — you mutated the copy, not the stored value",
                "The JIT optimized the write away",
                "Properties can't return structs"
              ],
              answer: 1,
              explain:
                "Value semantics: every return/assignment copies. This is why mutable structs are a code smell and why readonly struct exists."
            }
          ],
          exercise: {
            task: `Run the List<int> vs ArrayList measurement (time + allocated bytes) and record the numbers in your log. Then find one real boxing site in any backend repo (hint: logging calls, LINQ over value types, older non-generic APIs) and note what it would cost per request.`,
            timeboxMin: 60
          }
        },
        {
          id: "y1q1-8",
          title: "DSA reboot: holding a problem in your head",
          xp: 60,
          chunks: [
            {
              title: "NeetCode 150, the mastery way",
              md: `Start NeetCode 150 in order — arrays & hashing, two pointers, sliding window first. This is **not** interview grinding; it's rebuilding the muscle of holding a problem in your head without a copilot.

The protocol per problem:

1. **45 minutes unaided.** Alternate weeks TypeScript and C# (both muscles matter for your stack).
2. **Before writing code**: state the brute force *out loud* and its complexity.
3. **After solving**: state the **invariant** that makes the optimal solution correct — "the window never contains a repeat", "everything left of the slow pointer is final", "the hashmap holds every complement seen so far".
4. Log it: solved-in-timebox or not, and the invariant.

2–3 problems/week. From Q3 onward this drops to a permanent 2/week maintenance dose. The invariant habit is the one that transfers: production code review is largely invariant-spotting.`,
              video: {
                youtubeId: "7EW5qrEUW9Y",
                title: "NeetCode — How to Master Data Structures & Algorithms"
              }
            }
          ],
          quiz: [
            {
              q: "Why state the brute force and its complexity before coding anything?",
              options: [
                "Interviewers require it",
                "It guarantees a working baseline, makes the optimization target explicit, and proves you understand the problem before pattern-matching a trick",
                "Brute force is usually fast enough",
                "It's a warm-up ritual with no technical value"
              ],
              answer: 1,
              explain:
                "Brute-force-first anchors correctness. The optimal solution is then a *derivation* (what redundant work does brute force repeat?) instead of a memorized template."
            },
            {
              q: "What's the 'invariant' of the classic sliding-window longest-substring-without-repeats solution?",
              options: [
                "The window always grows by one each step",
                "The window [left, right] never contains a duplicate character",
                "The hashmap always contains every character of the string",
                "right - left equals the answer at every step"
              ],
              answer: 1,
              explain:
                "Every move of left restores the no-duplicate invariant; the answer is the max window size seen while the invariant held. Being able to *say* this is the difference between knowing the trick and owning it."
            }
          ],
          exercise: {
            task: `Solve two problems this week (arrays/hashing tier) under the full protocol — 45m unaided each, brute force stated first, invariant written after. One in TypeScript, one in C#. Log both.`,
            timeboxMin: 90
          }
        }
      ]
    },
    /* ================= Q2 ================= */
    {
      id: "y1q2",
      title: "Q2 — Data Structures in Anger, Discrete Math, SQL",
      subtitle: "Hand-write the structures, learn the math, and meet the query engine",
      lessons: [
        {
          id: "y1q2-1",
          title: "Hand-build: hash map with chaining",
          xp: 60,
          chunks: [
            {
              title: "The structure underneath every Dictionary",
              md: `Continue NeetCode through trees, heaps, graphs — and add one weekly "**implement the structure itself**" exercise in C#. First: a hash map with separate chaining.

Spec (unaided, from a blank file):

- \`Put(key, value)\`, \`Get(key)\`, \`Remove(key)\` over an array of buckets, each a linked list of entries.
- Hash → bucket via \`hash % capacity\` (handle negative hash codes).
- **Resize** at load factor ~0.75: allocate a bigger array and rehash every entry — and understand *why* every entry must move (the modulus changed).
- State your invariant: every entry lives in exactly the bucket its current hash-mod points to.

Afterwards, read how \`Dictionary<TKey,TValue>\` actually does it (buckets + entries arrays, collision via index chains) and diff the design decisions against yours.`
            }
          ],
          quiz: [
            {
              q: "Why must every entry be rehashed when a hash map resizes?",
              options: [
                "Hash codes change when the array grows",
                "The bucket index is hash % capacity — capacity changed, so the correct bucket for each entry changed",
                "To defragment memory",
                "Only entries in full buckets need rehashing"
              ],
              answer: 1,
              explain:
                "Hash codes are stable; bucket assignment isn't. New modulus → new home for (potentially) every entry. This is also why resizes are the expensive spikes in hash map performance."
            },
            {
              q: "What does a high load factor cause in a chained hash map?",
              options: [
                "Wasted memory from empty buckets",
                "Longer chains — lookups degrade from O(1) toward O(n)",
                "Hash collisions become impossible",
                "Automatic key sorting"
              ],
              answer: 1,
              explain:
                "Load factor = entries/buckets. Past ~0.75 chains lengthen fast, so the O(1) promise quietly rots. That's the tradeoff resize is buying back."
            }
          ],
          exercise: {
            task: `Build the chained hash map in C# from an empty file, with resize. Prove it with a quick property test (insert 10k random keys, verify all retrievable, remove half, verify again). Log your invariant and one design difference vs .NET's Dictionary.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q2-2",
          title: "Hand-build: LRU cache — then explain TanStack Query with it",
          xp: 60,
          chunks: [
            {
              title: "Doubly-linked list + hashmap",
              md: `The LRU cache is the most job-relevant structure you'll ever hand-write, because **every cache you touch professionally is a policy variation of it**.

Spec: \`Get\` and \`Put\` in O(1) — a hashmap pointing into a doubly-linked list ordered by recency; evict from the tail on capacity. Draw the pointer diagram *before* coding (unlink-before-reinsert is where everyone bleeds).

Then the payoff essay — one page, unaided: **explain TanStack Query's \`staleTime\`, \`gcTime\`, and the IndexedDB persister in cache-eviction terms.** Which parameter is an eviction policy? (gcTime — time-based eviction of inactive entries, where LRU is capacity-based.) Which is a freshness policy that *doesn't* evict? (staleTime.) What role does the persister's maxAge play? (Admission control on hydration.) Writing this connects the kata to the production bug from Q1.`
            }
          ],
          quiz: [
            {
              q: "In LRU, why the doubly-linked list — why not a singly-linked one?",
              options: [
                "Doubly-linked lists use less memory",
                "O(1) removal of an arbitrary node (on access) requires a prev pointer; singly-linked removal is O(n)",
                "Iteration order matters for eviction",
                "It's convention with no technical reason"
              ],
              answer: 1,
              explain:
                "Moving an accessed node to the front means unlinking it from the middle in O(1) — impossible without prev unless you track the predecessor separately."
            },
            {
              q: "Which TanStack Query setting is genuinely an *eviction* policy?",
              options: [
                "staleTime — evicts stale data",
                "gcTime — inactive queries are removed from memory after it elapses",
                "refetchOnWindowFocus",
                "retry"
              ],
              answer: 1,
              explain:
                "staleTime never removes anything — it only marks freshness. gcTime is the eviction knob (time-based, vs LRU's capacity-based). Confusing the two caused real staleness bugs in your platform."
            }
          ],
          exercise: {
            task: `Hand-build the LRU cache in C# (O(1) Get/Put, pointer diagram first). Then write the one-page essay mapping staleTime/gcTime/persister-maxAge onto cache-policy vocabulary. File both in your log — the essay is a quarterly artifact.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q2-3",
          title: "Hand-build: min-heap and trie",
          xp: 60,
          chunks: [
            {
              title: "Two structures, two invariants",
              md: `**Min-heap** (array-backed): parent ≤ children, root is the minimum. \`Push\` = append + sift-up; \`Pop\` = swap root/last, remove, sift-down. Index math: children of \`i\` at \`2i+1, 2i+2\`. The heap invariant is *partial* order — that's the insight; it's cheaper than sorted and enough for "give me the min".

**Trie**: a tree keyed by characters; a word is a root-to-flag path. Prefix queries in O(prefix length) regardless of dictionary size — the structure behind autocomplete, route tables, and prefix billing rules.

Build both unaided in C#. For the heap, verify against \`PriorityQueue<TElement,TPriority>\` behavior; for the trie, implement \`Insert\`, \`Search\`, \`StartsWith\`.

Where you'll meet them again: heaps inside every "top K" and scheduling problem; tries any time a prefix is the natural key.`
            }
          ],
          quiz: [
            {
              q: "Why is a heap cheaper to maintain than a fully sorted array if you only ever need the minimum?",
              options: [
                "It isn't — sorted arrays are always better",
                "The heap maintains only a partial order (parent ≤ children), so insert/remove are O(log n) instead of O(n) shifting",
                "Heaps use hashing internally",
                "Sorted arrays can't remove elements"
              ],
              answer: 1,
              explain:
                "You pay exactly for the guarantee you need — 'root is min' — and no more. 'What's the weakest invariant that answers my query?' is a design question that recurs all the way to database indexes."
            }
          ],
          exercise: {
            task: `Build both structures unaided in C#. Heap: push/pop with sift-up/sift-down, tested against PriorityQueue on 1k random ops. Trie: Insert/Search/StartsWith. State each invariant in your log in one sentence.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q2-4",
          title: "Discrete math that pays rent",
          xp: 60,
          chunks: [
            {
              title: "MIT 6.042J, the useful units",
              md: `Work MIT 6.042J *Mathematics for Computer Science* (OCW, free) — units: **proofs & induction, sets & relations, graph theory, counting, asymptotics**. Skip the probability-heavy units for now. Problem sets unaided; check against posted solutions, not AI.

Why each earns its slot:

- **Induction** is the proof shape behind every loop invariant and recursive correctness argument — "if the invariant held before the iteration, it holds after" *is* induction.
- **Graph theory** is dependency resolution, DI container cycles, workflow engines, and the shape of every "can X reach Y" question.
- **Counting** is capacity estimation: how many partition-key values, how many token combinations, how big is the state space I'm testing.
- **Asymptotics** makes your complexity claims in katas rigorous instead of vibes.`
            }
          ],
          quiz: [
            {
              q: "A loop invariant argument ('true before the first iteration; each iteration preserves it; therefore true at exit') is which proof technique?",
              options: ["Proof by contradiction", "Induction", "Pigeonhole principle", "Construction"],
              answer: 1,
              explain:
                "Base case + inductive step over iterations. Once you see it, invariant-based reasoning in code review and DSA katas becomes the same skill as the math."
            },
            {
              q: "Your DI container hits a registration loop (A needs B needs C needs A). What graph concept detects this in general?",
              options: [
                "Shortest path",
                "Cycle detection in a directed graph (e.g. DFS back-edges / topological sort failure)",
                "Minimum spanning tree",
                "Graph coloring"
              ],
              answer: 1,
              explain:
                "Dependency graphs are directed; a valid construction order is a topological sort, which exists iff there's no cycle. You'll build exactly this in the Q3 mini-DI-container."
            }
          ],
          exercise: {
            task: `Complete the induction problem set unaided this week and check against posted solutions. In your log, rewrite one of your Q1 kata invariants as a formal induction argument (base case, step, conclusion).`,
            timeboxMin: 240
          }
        },
        {
          id: "y1q2-5",
          title: "T-SQL foundations: logical query processing",
          xp: 60,
          chunks: [
            {
              title: "The order the engine thinks in",
              md: `Begin *T-SQL Fundamentals* (Itzik Ben-Gan), cover to cover, every exercise. The single most leveraged idea in the book: **logical query processing order** —

\`FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY\`

— which is *not* the order you write. Consequences you can now derive instead of memorize:

- Column aliases from \`SELECT\` aren't visible in \`WHERE\` (WHERE runs first).
- \`WHERE\` filters rows *before* grouping; \`HAVING\` filters groups *after*.
- Window functions evaluate in the \`SELECT\` phase — so you can't filter on \`ROW_NUMBER()\` directly in \`WHERE\`; you need a CTE or derived table.

Set up the **StackOverflow sample database** (Brent Ozar's export) locally now — it's the lab for everything SQL from here to Year 2.`
            }
          ],
          quiz: [
            {
              q: "Why can't you write WHERE rn = 1 referencing ROW_NUMBER() defined in the same SELECT?",
              options: [
                "ROW_NUMBER() is nondeterministic",
                "WHERE is evaluated logically before SELECT, where window functions are computed — the alias doesn't exist yet",
                "Window functions can't be filtered at all",
                "It works fine in SQL Server"
              ],
              answer: 1,
              explain:
                "Logical processing order: the window function hasn't been computed when WHERE runs. Wrap it in a CTE/derived table so an outer WHERE sees the result. Derived from the order, not memorized."
            },
            {
              q: "WHERE vs HAVING?",
              options: [
                "Synonyms; HAVING is legacy",
                "WHERE filters rows before grouping; HAVING filters groups after aggregation",
                "HAVING is faster because it runs earlier",
                "WHERE works only on indexed columns"
              ],
              answer: 1,
              explain:
                "Filter as early as possible: a predicate that doesn't need the aggregate belongs in WHERE, where it shrinks the grouping work instead of discarding it afterwards."
            }
          ],
          exercise: {
            task: `Install the StackOverflow database locally. Write five queries against it that each demonstrate one logical-processing consequence (alias invisibility, WHERE-vs-HAVING, window-function filtering, etc.), with a one-line 'why' per query in your log.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q2-6",
          title: "Think like the SQL Server engine",
          xp: 60,
          chunks: [
            {
              title: "Clustered indexes and logical reads",
              md: `Work Brent Ozar's free "How to Think Like the SQL Server Engine" course against your local StackOverflow DB. Core mental model:

- The **clustered index** *is* the table, stored in key order; everything else is a copy.
- A **nonclustered index** is a narrow sorted copy of some columns; if the query needs more, each hit pays a **key lookup** back into the clustered index.
- **Logical reads** (8KB pages touched) are your primary cost currency — \`SET STATISTICS IO ON\` and watch them, not elapsed time.
- A seek isn't automatically good, a scan isn't automatically bad: a seek + 100k key lookups can cost far more than one clean scan.

Weekly kata from now on: write a query, **predict the plan and logical reads before running**, then compare. The predict-first step is the SQL version of unaided-first.`,
              video: {
                youtubeId: "ACzguQ-AT-c",
                title: "Brent Ozar — How to Think Like the SQL Server Engine, Part 1: The Clustered Index"
              }
            }
          ],
          quiz: [
            {
              q: "Why can an index seek still perform terribly?",
              options: [
                "Seeks lock more rows than scans",
                "If the index doesn't cover the query, each seek result needs a key lookup — thousands of them can dwarf a single scan",
                "Seeks bypass the buffer pool",
                "They can't; seeks are always optimal"
              ],
              answer: 1,
              explain:
                "The plan's 'seek' label hides the lookup fan-out. Covering the query (INCLUDE columns) or accepting the scan are both legitimate — logical reads decide, not operator names."
            },
            {
              q: "What metric does 'think like the engine' treat as the primary cost of a query?",
              options: [
                "Elapsed milliseconds",
                "CPU percentage",
                "Logical reads — 8KB pages touched",
                "Row count returned"
              ],
              answer: 2,
              explain:
                "Elapsed time is noisy (cache warmth, load); logical reads are stable and proportional to real work. STATISTICS IO is the habit."
            }
          ],
          exercise: {
            task: `Three predict-first katas on the StackOverflow DB: for each query, write down expected plan shape (seek/scan, lookups, joins) and a logical-reads estimate BEFORE executing. Run, compare, log the deltas and what you mispredicted.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q2-7",
          title: "Repo-grounded: rewrite a stored procedure from spec",
          xp: 60,
          chunks: [
            {
              title: "Spec in, diff out",
              md: `Pick one stored procedure that MS-Common or SustainabilityAPI calls via Dapper. The exercise:

1. Read it once, carefully. Write a **spec** in plain English: inputs, outputs, edge cases, side effects.
2. Close the file. **Rewrite the procedure from your spec alone** — no peeking.
3. Diff against the real one and **explain every difference**: is it a behavior you missed in the spec (spec-writing gap), an implementation choice (style), or something the original does that's actually wrong or dead (finding)?

This is the same recall-then-verify loop as the middleware diagram, applied to SQL — and it frequently surfaces genuine dead code and edge-case bugs, which become dojo postmortems.`
            }
          ],
          quiz: [
            {
              q: "You diff your rewrite against the original and find a NULL-handling branch you didn't write. What's the FIRST question to ask?",
              options: [
                "How do I copy it into my version fastest?",
                "Is this a real requirement my spec missed, an arbitrary style choice, or dead/incorrect code in the original?",
                "Which version is shorter?",
                "Who wrote the original?"
              ],
              answer: 1,
              explain:
                "The three-way classification is the exercise. 'Spec gap' improves your reading; 'style' is neutral; 'finding' is a contribution. Diffs without classification teach nothing."
            }
          ],
          exercise: {
            task: `Run the full loop on one real stored procedure: spec → blind rewrite → diff → classified differences in your log. If you find a genuine issue, raise it at work — that's a scope-axis win for the quarterly checkpoint.`,
            timeboxMin: 120
          }
        }
      ]
    },
    /* ================= Q3 ================= */
    {
      id: "y1q3",
      title: "Q3 — Hand-Build the Platform's Core Mechanisms",
      subtitle: "Toy versions of the four cleverest things in the codebase — then critique the real ones",
      lessons: [
        {
          id: "y1q3-1",
          title: "Middleware pipeline from scratch",
          xp: 60,
          chunks: [
            {
              title: "Chained delegates, short-circuiting, three middlewares",
              md: `The heart of the fundamentals rebuild. Spec — console app, **no framework references**:

- A \`Pipeline\` class chaining \`Func<Context, Func<Task>, Task>\` delegates.
- Each middleware receives the context and a \`next\` delegate; **not calling next = short-circuit**.
- Three middlewares: logging (times the whole chain), fake auth (short-circuits unauthenticated), error handling (outermost; catches everything downstream).
- Composition happens in reverse: fold the list from last to first so each delegate closes over the next one.

\`\`\`csharp
Func<Context, Task> app = ctx => Task.CompletedTask;
foreach (var mw in middlewares.AsEnumerable().Reverse())
{
    var next = app;
    app = ctx => mw(ctx, () => next(ctx));
}
\`\`\`

Work in 90-minute unaided sessions. When it runs, you have personally built the pattern ASP.NET Core, Functions isolated worker, and Express all share — and the closure-capture lesson from Q1 just became load-bearing (note the \`var next = app;\` copy!).`
            }
          ],
          quiz: [
            {
              q: "In the fold above, why is the local copy \`var next = app;\` inside the loop essential?",
              options: [
                "Performance — avoids repeated field access",
                "The lambda captures the VARIABLE; without a fresh local per iteration every layer would capture the same final value of app, collapsing the chain",
                "It isn't essential; capturing app directly works",
                "To make next available outside the loop"
              ],
              answer: 1,
              explain:
                "This is the Q1 closure lesson in production form: capture-by-variable means the loop variable's final value wins unless you copy per iteration. Delete the copy and watch it break — worth actually doing."
            },
            {
              q: "How does a middleware short-circuit the pipeline?",
              options: [
                "Throws a special exception",
                "Returns without invoking the next delegate",
                "Sets ctx.Cancelled = true",
                "Calls next twice"
              ],
              answer: 1,
              explain:
                "The chain only continues if you call next(). Auth middleware writing a 401 and returning is the canonical case — downstream never runs, and the response unwinds through the layers above."
            }
          ],
          exercise: {
            task: `Build the pipeline to spec, unaided, in 90-minute sessions. Acceptance: logging shows correct nesting order, unauthenticated requests never reach the terminal handler, a thrown exception downstream is caught by the outermost error middleware. Then break it on purpose (remove the next-copy) and log what happens.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q3-2",
          title: "Critique the real auth middleware",
          xp: 60,
          chunks: [
            {
              title: "Four findings, minimum",
              md: `Now read \`AuthenticationMiddleware.cs\` in ProvideSharedAccessControlMiddleware **line by line** and write a critique memo. You built the pattern; now audit the production instance. Findings to discover independently (don't read ahead — go look first):

- A **\`.Result\` blocking call** on \`GetConfigurationAsync()\` — synchronous-over-async in per-request code.
- **\`RequireSignedTokens = false\`** combined with **\`ValidateIssuer = false\`** in the validation parameters.
- A **per-request \`ConfigurationManager\` allocation**, defeating the OIDC config cache it exists to provide (and re-fetching metadata).
- **Reflection-based type resolution** cost paid on the hot path.

The bar from your plan: *fewer than three real findings means the C# depth work needs another pass.* Each finding needs: what, why it's wrong (mechanism, not vibes), blast radius, and the fix sketch. This memo seeds the Year 2 threat-model artifact and the Year 4 shared-library initiative — keep it.`
            }
          ],
          quiz: [
            {
              q: "Why is a per-request ConfigurationManager for OIDC metadata a double defect?",
              options: [
                "It's only a style issue",
                "It defeats the class's own caching (its whole purpose) AND adds per-request allocation + potential metadata refetch latency",
                "ConfigurationManager is obsolete",
                "It breaks token signatures"
              ],
              answer: 1,
              explain:
                "ConfigurationManager caches OIDC discovery/JWKS across requests — but only if it lives across requests. Constructed per request, you pay allocation, contention, and network refresh for a cache that never gets warm. Fix: static/singleton, awaited."
            },
            {
              q: "What does RequireSignedTokens = false permit?",
              options: [
                "Tokens signed with older algorithms",
                "Acceptance of tokens with no cryptographic signature at all — the validator will pass alg:none-style unsigned tokens",
                "Expired tokens",
                "Tokens from any audience"
              ],
              answer: 1,
              explain:
                "Signature validation is the part that makes a JWT trustworthy. With it off, the rest of 'validation' (exp, aud) is checking claims an attacker can freely author. Whether APIM in front mitigates this is exactly the Year 2 threat-model question."
            }
          ],
          exercise: {
            task: `Do the line-by-line read and write the critique memo with at least four findings (what / mechanism / blast radius / fix). Score yourself honestly against the three-finding bar. File it — Year 2 Q4 and Year 4 both build on this document.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q3-3",
          title: "Expression trees I: code as data",
          xp: 60,
          chunks: [
            {
              title: "What Expression<Func<T,bool>> really is",
              md: `\`Func<T,bool>\` is compiled code you can only *run*. \`Expression<Func<T,bool>>\` is a **data structure describing the code** — a tree of nodes (\`BinaryExpression\`, \`MemberExpression\`, \`ConstantExpression\`…) you can *walk*, translate, or rewrite. This is the entire trick behind LINQ providers: EF and your platform's QueryBuilder don't run your lambda, they **read** it and emit SQL.

Warm-up before the real build:

- Write \`Expression<Func<Order,bool>> e = o => o.Status == "active";\` and inspect the tree in the debugger: Body is a BinaryExpression (Equal), Left a MemberExpression, Right a ConstantExpression.
- Build the same tree *manually* with \`Expression.Parameter\`, \`Expression.Property\`, \`Expression.Constant\`, \`Expression.Equal\`, then \`.Compile()\` it and run it.
- Note the closure wrinkle: \`o => o.Count > threshold\` captures \`threshold\` as a field access on a display class, not a constant — visitors have to evaluate it. Q1's closure lesson, third appearance.`,
              video: {
                youtubeId: "ylaxq4koAkU",
                title: "Using C# Expression Trees in the Real World — Spencer Schneidenbach"
              }
            }
          ],
          quiz: [
            {
              q: "What's the fundamental difference between Func<T,bool> and Expression<Func<T,bool>>?",
              options: [
                "Expression is faster",
                "Func is executable compiled code; Expression is an inspectable data structure describing the code, which can be translated (e.g. to SQL) or compiled on demand",
                "Expression works only with databases",
                "Func can't take lambdas"
              ],
              answer: 1,
              explain:
                "Same lambda syntax, opposite artifacts. IEnumerable LINQ takes Funcs (runs in memory); IQueryable LINQ takes Expressions (translated elsewhere). Knowing which one an API takes tells you where your code executes."
            },
            {
              q: "In o => o.Count > threshold, what does the tree contain for 'threshold'?",
              options: [
                "A ConstantExpression with the current value",
                "A MemberExpression reading a field on the compiler-generated closure object",
                "A ParameterExpression",
                "Nothing — captured variables are inlined at compile time"
              ],
              answer: 1,
              explain:
                "Captured locals live on display classes (Q1!). Query translators must partially evaluate these subtrees to get the runtime value — a classic source of provider bugs and cache-key surprises."
            }
          ],
          exercise: {
            task: `Do all three warm-ups (inspect, hand-construct + compile, captured-variable inspection) in a console app, unaided. Log the node types you saw for each and one sentence on why the captured variable isn't a constant.`,
            timeboxMin: 90
          }
        },
        {
          id: "y1q3-4",
          title: "Expression trees II: the visitor → SQL",
          xp: 60,
          chunks: [
            {
              title: "The toy query builder",
              md: `The four-week build. Spec:

\`Query<T>().Where(x => x.Status == "active" && x.Count > 5).OrderBy(x => x.Name)\` → a **parameterized** SQL string + parameter bag, via walking the expression tree with an \`ExpressionVisitor\`.

Support: equality, comparison operators, \`&&\`/\`||\` (with correct parenthesization), string \`Contains\` (→ \`LIKE\` with escaped wildcards), member access on the root parameter, and captured-variable evaluation. **Values become \`@p0, @p1…\` parameters — never string concatenation** (that's the SQL-injection lesson enforced by your own architecture).

Then read the real \`IQueryFactory\`/QueryBuilder in ProvideAPI and write down: what it supports that yours doesn't, **what silently fails** (unsupported node types swallowed vs thrown — the dangerous kind), and **where an N+1 could hide** in the repositories that use it (a query builder called per-item in a loop is invisible in the repo method and lethal in the profiler).`
            }
          ],
          quiz: [
            {
              q: "Why must your visitor emit parameters instead of interpolating values into the SQL string?",
              options: [
                "Parameters are faster to build",
                "Injection safety AND plan-cache reuse — the same SQL text with different parameters reuses one cached plan",
                "String interpolation can't handle DateTime",
                "It's only convention"
              ],
              answer: 1,
              explain:
                "Two independent wins: untrusted values never become SQL syntax, and SQL Server keys its plan cache on query text — parameterized queries hit one plan; interpolated ones bloat the cache with single-use plans."
            },
            {
              q: "What's the most dangerous behavior for a query translator hitting an unsupported expression node?",
              options: [
                "Throwing NotSupportedException",
                "Silently ignoring the predicate — the query returns MORE rows than the caller believes it filtered",
                "Logging a warning",
                "Falling back to in-memory evaluation with a warning"
              ],
              answer: 1,
              explain:
                "A thrown exception is loud and caught in dev. A silently dropped WHERE clause ships — and 'returns too many rows' can mean returning another tenant's data. Audit the real builder for exactly this."
            }
          ],
          exercise: {
            task: `Build the toy query builder to spec (ExpressionVisitor, parameterized output, && / || / Contains / captured variables). Then do the real-QueryBuilder comparison memo: unsupported-vs-yours, silent failures, N+1 hiding spots in calling repositories.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q3-5",
          title: "JWT validation by hand",
          xp: 60,
          chunks: [
            {
              title: "No JwtSecurityTokenHandler allowed",
              md: `Two weeks. Spec, against a real B2C dev-tenant token:

1. Fetch the **JWKS** from the tenant's OIDC discovery endpoint (\`/.well-known/openid-configuration\` → \`jwks_uri\`).
2. Split the JWT, **base64url-decode** header and payload (the url-safe alphabet and padding rules are half the exercise).
3. Match the token's \`kid\` to a JWKS key; build the RSA public key from \`n\` and \`e\`; **verify the RS256 signature yourself** over \`header.payload\`.
4. Check \`exp\`, \`aud\`, \`iss\` manually and understand what each protects against: replay-after-expiry, token-for-another-API, token-from-another-authority.

Then the payoff question, answered precisely in writing: **given that the real middleware selects the issuer by string-matching an env var *before* validation, what does \`ValidateIssuer = false\` actually expose — and what does it not?** (Think: what happens when a validly-signed token from tenant A arrives at code paths configured for tenant B; what the earlier string-match does and doesn't guarantee; and how \`RequireSignedTokens = false\` multiplies the problem.)`
            }
          ],
          quiz: [
            {
              q: "What does verifying the RS256 signature against the JWKS actually prove?",
              options: [
                "The token hasn't expired",
                "The header+payload were signed by the private key matching the published public key — i.e. issued by that authority and unmodified since",
                "The user's password was correct",
                "The token was meant for your API"
              ],
              answer: 1,
              explain:
                "Signature = authenticity + integrity of the claims, nothing more. exp handles time, aud handles audience, iss handles which authority — each check closes a different attack, which is why skipping any of them is a specific, nameable exposure."
            },
            {
              q: "Why is base64url decoding a real step rather than trivia?",
              options: [
                "It isn't; Convert.FromBase64String works directly",
                "JWTs use the URL-safe alphabet (-_ for +/) and strip padding — naive base64 decoding fails or, worse, half-works",
                "It's encrypted base64",
                "Only the signature is base64url"
              ],
              answer: 1,
              explain:
                "All three segments are base64url. Handling the alphabet swap and padding restoration yourself is exactly the kind of detail that separates 'used a library once' from 'knows what the library does'."
            }
          ],
          exercise: {
            task: `Do the full hand-validation against a real dev-tenant token (JWKS fetch, base64url, RSA verify, exp/aud/iss). Then write the ValidateIssuer=false analysis memo — precise about what IS and ISN'T exposed given the env-var string-match. This feeds directly into Year 2 Q4's threat model.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q3-6",
          title: "Mini DI container",
          xp: 60,
          chunks: [
            {
              title: "Register, resolve, scope",
              md: `Two weeks. Spec:

- \`Register<TInterface, TImpl>(Lifetime)\` with **Singleton, Scoped, Transient**.
- Constructor injection via reflection: pick the constructor, resolve each parameter recursively.
- A **scope object**: \`CreateScope()\` → resolving Scoped services inside returns one instance per scope; Singletons come from the root; Transients are always new.
- **Cycle detection**: A→B→A must throw a clear error, not StackOverflowException (your Q2 graph theory, now load-bearing).

The subtle bug to protect against: **captive dependencies** — a Singleton whose constructor takes a Scoped service captures it forever, silently promoting its lifetime. Make your container throw on that.`,
              video: {
                youtubeId: "ToFqISWq4is",
                title: "Should my Services be Transient, Scoped, or Singleton?"
              }
            }
          ],
          quiz: [
            {
              q: "What is a captive dependency?",
              options: [
                "A dependency that can't be resolved",
                "A shorter-lived service (e.g. Scoped) injected into a longer-lived one (e.g. Singleton), which silently extends its lifetime with stale-state/concurrency consequences",
                "A circular reference",
                "A service registered twice"
              ],
              answer: 1,
              explain:
                "The singleton holds the scoped instance forever — one 'per-request' object shared across all requests and threads. Microsoft's container validates this in development; yours should too, and the Q3-7 audit hunts for it in production code."
            },
            {
              q: "In Functions/ASP.NET, a Scoped service resolves to…",
              options: [
                "One instance per application",
                "One instance per request/invocation scope",
                "A new instance per resolution",
                "One instance per thread"
              ],
              answer: 1,
              explain:
                "Scope ≈ request. Same instance everywhere within the request, fresh per request. That's also why resolving Scoped services from the root provider (no scope) is a hazard."
            }
          ],
          exercise: {
            task: `Build the container to spec unaided: three lifetimes, reflection ctor injection, scopes, cycle detection, captive-dependency guard. Prove each behavior with a small test (singleton identity across scopes, scoped identity within/difference across, transient inequality, A→B→A throws, singleton-needs-scoped throws).`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q3-7",
          title: "Audit the real DI registrations",
          xp: 60,
          chunks: [
            {
              title: "Every registration, one table",
              md: `Open ProvideAPI's \`Program.cs\` (and its extension methods) and build the audit table — every registration, four columns:

- **Registration** (interface → implementation)
- **Lifetime** (declared)
- **State held**: fields? \`HttpClient\`? cached secrets/config? mutable collections?
- **Verdict**: is the lifetime actually safe? Flag captive dependencies, stateful Singletons touched concurrently, Transients that should be Scoped (per-request identity), and **Singletons holding raw \`HttpClient\` or startup-fetched secrets** — the pattern that breaks on secret rotation and exhausts sockets (Year 2 Q1 does the deep dive; this table is its target list).

This artifact is the bridge from toy to production: same concepts, real blast radius.`
            }
          ],
          quiz: [
            {
              q: "Why is a Singleton service holding a secret fetched once at startup a rotation hazard?",
              options: [
                "Singletons can't hold strings safely",
                "The secret lives as long as the process — rotate it in Key Vault and the service keeps using the dead value until restart, failing at the worst possible time",
                "Key Vault forbids caching",
                "It isn't; secrets never change"
              ],
              answer: 1,
              explain:
                "Lifetime of the holder = lifetime of the held. Correct patterns: resolve secrets per-use behind an abstraction with refresh, or use IOptionsMonitor-style reloading. You'll write the fix memo in Year 2 Q1."
            }
          ],
          exercise: {
            task: `Produce the full audit table for ProvideAPI's registrations. Flag at least: any captive dependency, any stateful Singleton, any raw HttpClient holding, any startup-secret capture. Rank the top three risks with a one-line fix each. Keep it — Year 2 Q1's audit and memo build directly on this.`,
            timeboxMin: 120
          }
        }
      ]
    },
    /* ================= Q4 ================= */
    {
      id: "y1q4",
      title: "Q4 — SQL Depth, AZ-204, First Unaided Capstone",
      subtitle: "Index design, the first cert, and MiniProvide built from an empty folder",
      lessons: [
        {
          id: "y1q4-1",
          title: "Index design: five slow queries",
          xp: 60,
          chunks: [
            {
              title: "Invent the problem, then fix it",
              md: `Selected chapters of Ben-Gan's *T-SQL Querying* (query tuning, window functions, temporal problems) plus Erik Darling / Brent Ozar material on index design. The kata that makes it stick:

**Invent five slow queries** against the StackOverflow DB — deliberately: a leading-wildcard LIKE, a function wrapped around an indexed column (\`WHERE YEAR(CreationDate) = 2013\`), a low-selectivity seek with fat key lookups, a sort with no supporting index, an OR across different columns. For each:

1. Predict the bad plan; run and confirm (STATISTICS IO on).
2. Fix it with an **index or a rewrite** — know which lever you're pulling and why (sargability rewrites vs covering indexes vs key-order changes).
3. Document before/after plans and logical reads.

The meta-skill: recognizing *why* each query defeats the optimizer, so you can spot the same shapes in Dapper repositories at work.`
            }
          ],
          quiz: [
            {
              q: "Why does WHERE YEAR(CreationDate) = 2013 scan instead of seek?",
              options: [
                "YEAR() is slow to compute",
                "Wrapping the column in a function makes the predicate non-sargable — the engine can't map it onto the index's sorted order; rewrite as a date range",
                "Integers can't be compared to dates",
                "The index is fragmented"
              ],
              answer: 1,
              explain:
                "Indexes are sorted on the column, not on functions of it. CreationDate >= '2013-01-01' AND < '2014-01-01' expresses the same logic sargably. Function-on-column is the #1 rewrite pattern to internalize."
            },
            {
              q: "A covering index eliminates key lookups by…",
              options: [
                "Compressing the table",
                "Including every column the query needs (key + INCLUDE), so the engine never returns to the clustered index",
                "Forcing a scan",
                "Duplicating the clustered index"
              ],
              answer: 1,
              explain:
                "The lookup fan-out from y1q2-6 disappears when the nonclustered index carries everything. Cost: write amplification and storage — every index is a bet that reads outnumber writes."
            }
          ],
          exercise: {
            task: `Run the five-slow-queries kata end to end with documented before/after plans and logical reads. For each, one sentence: which lever (rewrite vs index) and why. This document is a quarterly artifact.`,
            timeboxMin: 180
          }
        },
        {
          id: "y1q4-2",
          title: "Window functions and temporal problems",
          xp: 60,
          chunks: [
            {
              title: "OVER() is a second grouping system",
              md: `Window functions compute aggregates **without collapsing rows** — \`SUM(x) OVER (PARTITION BY ... ORDER BY ...)\` gives every row its group context. The three families:

- **Ranking**: ROW_NUMBER, RANK, DENSE_RANK — dedup, top-N-per-group (the pattern you'll use weekly forever: ROW_NUMBER in a CTE, filter rn = 1).
- **Offset**: LAG/LEAD — compare a row to its neighbor; the natural tool for temporal problems (gaps between events, session boundaries, status-change detection).
- **Frames**: running totals and moving averages via ROWS BETWEEN — and the subtle default (RANGE) that miscounts ties until you know to say ROWS.

Ben-Gan's temporal chapters (gaps & islands especially) are the payoff: "find contiguous ranges of activity" is a real reporting requirement, and the islands trick (row_number difference as group key) is pure invariant thinking.`
            }
          ],
          quiz: [
            {
              q: "Top-N-per-group (latest ticket per account) is canonically solved with…",
              options: [
                "GROUP BY with MAX on every column",
                "ROW_NUMBER() OVER (PARTITION BY account ORDER BY created DESC) in a CTE, outer WHERE rn = 1",
                "DISTINCT",
                "A correlated subquery per column"
              ],
              answer: 1,
              explain:
                "Partition per group, order within, take the first. GROUP BY+MAX falls apart the moment you need the whole row. Note the CTE is required — logical processing order, from y1q2-5."
            }
          ],
          exercise: {
            task: `Solve three against StackOverflow: (1) each user's highest-scoring post via ROW_NUMBER, (2) gap-in-days between consecutive posts per user via LAG, (3) a gaps-and-islands run of consecutive active days. Predict-first on plans for each.`,
            timeboxMin: 120
          }
        },
        {
          id: "y1q4-3",
          title: "AZ-204, mapped onto your repos",
          xp: 60,
          chunks: [
            {
              title: "Use the platform as the lab",
              md: `AZ-204 (Azure Developer Associate): 6 hrs/week for 8–10 weeks, no prerequisites. It covers your day job's exact surface — Functions, Cosmos, Key Vault, APIM, Event Grid, storage, managed identities — so **use the repos as the lab** instead of sanitized sandboxes wherever possible:

- Functions module → your isolated-worker apps: triggers, bindings, host.json, slots.
- Cosmos module → the real emulator + your entities (partition keys get serious in Year 2).
- Key Vault + managed identities → how MS-Common actually fetches secrets today (and the rotation hazard you flagged in the DI audit).
- APIM → the gateway already fronting your APIs: policies, subscription keys, JWT validation at the edge.

Booking the exam creates the deadline; the repo-grounding creates the retention. Renewals are free yearly online assessments — calendar them.`
            }
          ],
          quiz: [
            {
              q: "What's the program's rationale for taking AZ-204 with repo-grounded labs rather than MS Learn sandboxes alone?",
              options: [
                "Sandboxes cost money",
                "Anchoring exam topics to systems you operate converts cert knowledge into operational knowledge — and surfaces real gaps (like the secret-rotation hazard) the sandbox hides",
                "The exam requires production experience",
                "Repos are faster to set up"
              ],
              answer: 1,
              explain:
                "Certs signal; understanding compounds. The same 6 weeks of prep yields both if every abstract topic is immediately located in your own platform."
            }
          ],
          exercise: {
            task: `Book the AZ-204 exam date now (8–10 weeks out). Build the study map: each exam objective → the repo/service where you'll lab it. Add the renewal date to your calendar.`,
            timeboxMin: 45
          }
        },
        {
          id: "y1q4-4",
          title: "Capstone: the MiniProvide slice",
          xp: 60,
          chunks: [
            {
              title: "Empty folder → working platform slice, no AI",
              md: `The year's final exam, from an empty folder — **no AI for the first complete working version**:

- .NET 8 isolated-worker Function app with **your own three-middleware pipeline**: auth (free personal B2C dev tenant), error handling, logging.
- One Cosmos-backed CRUD entity against the emulator.
- React + Vite + TanStack Query front end with MSAL login.

Everything here is something you've hand-built or debugged this year: the pipeline (Q3-1), the JWT flow (Q3-5), DI lifetimes (Q3-6/7), the query cache (Q1-3). The capstone proves the pieces compose *in your hands*, not just in the repo.

Struggle is the point. When stuck, apply the protocol: hypothesis before help, and 'help' means docs first, AI-as-reviewer only after your attempt exists.`
            }
          ],
          quiz: [
            {
              q: "Why does the capstone ban AI only for the FIRST complete working version?",
              options: [
                "Licensing restrictions",
                "The first pass proves unaided composition ability — the actual Mid-level bar. Afterwards, AI review of working code is lever-mode and accelerates polish",
                "AI can't write MSAL code",
                "To make it artificially hard"
              ],
              answer: 1,
              explain:
                "Sequence matters: unaided-first builds the capability, AI-after compounds it. Reversed, you'd validate the AI's ability to compose the slice, not yours."
            }
          ],
          exercise: {
            task: `Build the MiniProvide slice to spec. Definition of done: login via your B2C dev tenant works end to end, CRUD persists to the emulator through your pipeline, unauthenticated calls short-circuit with a clean 401, and TanStack Query handles the entity with sane staleTime/gcTime choices you can defend.`,
            timeboxMin: 240
          }
        },
        {
          id: "y1q4-5",
          title: "Capstone diff review + the Mid bar",
          xp: 60,
          chunks: [
            {
              title: "Ten differences, and which side is right",
              md: `With MiniProvide working, diff it against how Provide does each piece and write up **ten differences and which side is right** — with reasons. Expect a mix: places the platform is better for reasons you couldn't have guessed (scale, history, compliance), and places your version is genuinely cleaner (you built it after learning lessons the original predates — e.g. your middleware awaits its config fetch).

## The Year 1 milestone (the Mid bar)

- You fully own medium tickets end to end — front end, Function, data, tests in Automation_Tests — without the reviewer finding correctness issues.
- At least **two written debugging postmortems the team actually read**.
- Quarterly checkpoint says unaided capability is trending toward ~40% in-timebox.

If the bar isn't met, the plan says extend Year 1 — the Mid→Senior jump ahead is where missing fundamentals become unfakeable, so this gate is load-bearing. Months 0–6 of this year were your junior→intermediate sprint; the capstone is the proof it happened.`
            }
          ],
          quiz: [
            {
              q: "In the diff review, your version differs from the platform's. What makes the writeup valuable?",
              options: [
                "Counting the differences",
                "Judging each one — which side is right and WHY — building the justified-opinion muscle that code review and RFCs run on",
                "Proving your version is better",
                "Matching the platform exactly"
              ],
              answer: 1,
              explain:
                "'Different' is an observation; 'right, because' is engineering judgment. Ten reasoned verdicts are worth more than a hundred observations — and several will be wrong, which the Year 2 you will enjoy discovering."
            }
          ],
          exercise: {
            task: `Write the ten-differences memo with verdicts and reasons. Then score the Year 1 milestone honestly in your quarterly checkpoint: ticket ownership, postmortems-read count, unaided trend. Decide explicitly: proceed to Year 2, or extend.`,
            timeboxMin: 120
          }
        }
      ]
    }
  ]
};
