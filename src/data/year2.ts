import type { Course } from "../types";

export const year2: Course = {
  id: "year2",
  order: 2,
  title: "Year 2 — Depth in the Stack",
  tagline:
    "Async/concurrency and DI mastery, advanced TypeScript, Cosmos data modeling, and identity end to end. The year you become the person who understands the platform's sharpest edges.",
  level: "Mid → Senior track",
  accent: "#39d2c0",
  modules: [
    /* ================= Q1 ================= */
    {
      id: "y2q1",
      title: "Q1 — Async, Concurrency, and DI Hazards",
      subtitle: "Cleary cover to cover; then hunt the blocking calls in production",
      lessons: [
        {
          id: "y2q1-1",
          title: "Deadlocks: build one, then explain its absence",
          xp: 70,
          chunks: [
            {
              title: "The .Result deadlock, from first principles",
              md: `Read *Concurrency in C#* (Stephen Cleary) cover to cover this quarter, plus his "There Is No Thread" and "Don't Block on Async Code" posts. First lab, unaided:

**Write a repro that deadlocks** via \`.Result\` under a synchronization context (a classic UI or legacy ASP.NET context — a small WinForms app or a custom single-threaded SynchronizationContext works). The mechanism you must be able to narrate: the async method captures the context to resume on; \`.Result\` blocks that context's only thread; the continuation needs the blocked thread; permanent standoff.

Then the harder half: **explain why the same call does NOT deadlock in the Functions isolated worker** (no synchronization context — continuations resume on the thread pool) **and why it's still wrong there**: every blocked thread is a thread-pool thread doing nothing while work queues; under load this is thread-pool starvation, rising latency, and timeouts that look like 'Azure being slow'. Your auth middleware's \`.Result\` from Year 1 is exactly this bug in production form.`,
              video: {
                youtubeId: "TgUYcZV-foM",
                title: "Async demystified — Karel Zikmund"
              }
            }
          ],
          quiz: [
            {
              q: "Why does .Result deadlock under a synchronization context but not in the Functions worker?",
              options: [
                "Functions has a faster runtime",
                "With a context: the continuation must resume on the one thread .Result is blocking. Without one: continuations resume on any pool thread, so the wait eventually completes",
                "Functions disables .Result",
                "The worker uses multiple synchronization contexts"
              ],
              answer: 1,
              explain:
                "Same code, different scheduling substrate. This is why 'it works in Functions' is not exoneration — the failure just changes shape from deadlock to starvation."
            },
            {
              q: "What does sync-over-async cost in a no-context server environment under load?",
              options: [
                "Nothing measurable",
                "Thread-pool starvation: each blocked thread is capacity removed; queued work waits for pool injection (which is slow), latency climbs, timeouts cascade",
                "Memory leaks",
                "Deadlocks, same as UI apps"
              ],
              answer: 1,
              explain:
                "The pool injects new threads reluctantly (roughly one per ~0.5–1s when starved). A burst of requests each parking a thread on .Result outruns injection easily — the incident signature is sudden latency cliffs at moderate concurrency."
            }
          ],
          exercise: {
            task: `Build both halves unaided: (1) the deadlock repro under a synchronization context, (2) a load demo in a minimal worker-style app showing latency degradation when handlers block vs await (e.g. 200 concurrent calls against a .Result path and an await path; chart the two latency profiles). Write the narration of both mechanisms in your log.`,
            timeboxMin: 120
          }
        },
        {
          id: "y2q1-2",
          title: "The blocking-call audit",
          xp: 70,
          chunks: [
            {
              title: "Find every one, classify, fix the worst",
              md: `On a scratch branch, sweep every backend repo for **\`.Result\`, \`.Wait()\`, \`.GetAwaiter().GetResult()\`**. For each hit, classify:

- **Startup-only** (Program.cs, host build): tolerable — there's no request throughput to starve yet (though still worth noting).
- **Per-request**: the real targets. Rank by traffic.

Then **write the fix for the worst one** — which your Year 1 audit already identified: the auth middleware's OIDC fetch. The correct shape: a **static/cached \`ConfigurationManager\`** (one per issuer, created once), **awaited** \`GetConfigurationAsync()\` in the middleware body, letting the manager handle refresh intervals internally.

This is your first *cross-repo class-of-defect* fix — one written analysis that eliminates a category, not an instance. That distinction is the Year 2 leadership milestone in miniature.`
            }
          ],
          quiz: [
            {
              q: "Why is a blocking call at startup categorically different from one per-request?",
              options: [
                "Startup code doesn't run async methods",
                "Startup happens once with no concurrent request load competing for pool threads; per-request blocking scales its damage with traffic",
                "It isn't different; both are equally severe",
                "Startup threads are special OS threads"
              ],
              answer: 1,
              explain:
                "Severity = blocked-thread-seconds × concurrency. Startup: one thread, once. Per-request: N threads, continuously, exactly when the system is busiest. Classification before fixing is what makes the audit credible."
            }
          ],
          exercise: {
            task: `Run the full sweep (grep + manual verification), produce the classified inventory, and write the complete fix for the auth middleware OIDC path: cached ConfigurationManager per issuer, awaited fetch, refresh behavior explained. Submit it as a real PR or RFC-ette at work if at all possible — this is a scope-axis artifact.`,
            timeboxMin: 180
          }
        },
        {
          id: "y2q1-3",
          title: "HttpClient: sockets, factories, and rotation",
          xp: 70,
          chunks: [
            {
              title: "Why 'just new it up' and 'just make it singleton' are both wrong",
              md: `The \`HttpClient\` trap has two jaws:

- **New client per request** → each disposed client abandons its connections into TIME_WAIT; under load you exhaust ephemeral **sockets** (the classic SNAT exhaustion incident in Azure).
- **One singleton client forever** → connections are pooled and reused indefinitely, so **DNS changes go unseen** (failovers, traffic manager swaps route to dead IPs), and any per-client state — like auth headers built from **startup-fetched secrets** — fossilizes. Rotate the secret in Key Vault; the singleton keeps sending the old one; everything 401s at 2am.

**\`IHttpClientFactory\`** resolves both: it pools and rotates handler instances (default ~2-minute handler lifetime), giving connection reuse *and* DNS/config freshness. Typed clients give you DI-friendly, testable call sites.

Write **the memo you'd send the team** proposing the fix pattern: named/typed clients via the factory, secrets resolved per-call (or via a refreshing token provider) instead of captured in constructors, and the DI-audit findings from Year 1 as the target list.`
            }
          ],
          quiz: [
            {
              q: "How does IHttpClientFactory solve both the socket-exhaustion and stale-DNS problems?",
              options: [
                "It disables connection pooling",
                "It shares pooled handlers between clients (reuse → no exhaustion) but recycles handlers on a lifetime (~2 min) so DNS and config changes are picked up",
                "It caches DNS lookups per request",
                "It creates one socket per request but closes it gracefully"
              ],
              answer: 1,
              explain:
                "Reuse within a handler lifetime, rotation across lifetimes — both failure modes addressed by the same mechanism. The HttpClient instances themselves stay cheap because the handler owns the connections."
            },
            {
              q: "A singleton service builds its Authorization header from a Key Vault secret in its constructor. What breaks, and when?",
              options: [
                "Nothing; secrets are immutable",
                "On secret rotation: the cached value keeps being sent until process restart — auth failures that only appear after ops does the right thing",
                "Immediately; Key Vault forbids this",
                "Only under high load"
              ],
              answer: 1,
              explain:
                "The cruelest bug class: correct behavior until someone performs routine security hygiene. Constructor-captured secrets are lifetime bugs (Year 1 DI audit) wearing an HTTP costume."
            }
          ],
          exercise: {
            task: `Write the team memo: current patterns (from your DI audit), the two failure modes with mechanisms, the factory + per-call-secret target pattern, and a migration list ranked by risk. One page. Send it or present it if you can — artifact count and scope both tick up.`,
            timeboxMin: 90
          }
        }
      ]
    },
    /* ================= Q2 ================= */
    {
      id: "y2q2",
      title: "Q2 — Advanced TypeScript & the Server-State Discipline",
      subtitle: "The type system as a proof assistant; the cache as a policy you author",
      lessons: [
        {
          id: "y2q2-1",
          title: "The type-challenges cadence",
          xp: 70,
          chunks: [
            {
              title: "Types are a programming language",
              md: `*Effective TypeScript* (2nd ed) alongside the **type-challenges** repo: easy and medium tiers, unaided first, **30-minute timebox, two per week, all year**. The concepts that must become reflexive:

- **Conditional types** (\`T extends U ? X : Y\`) and **distributivity** over unions — the if-statement of the type language, with a gotcha (naked type parameters distribute; wrapped ones don't).
- **Mapped types** + \`keyof\` — loops over properties (\`Partial\`, \`Pick\`, and everything you'll build).
- **\`infer\`** — pattern-matching to extract types (\`ReturnType\`, unwrapping Promises, tuple heads).
- **Template literal types** — string manipulation at the type level (route params, event names).

The test of mastery isn't puzzle completion — it's that at work, you reach for a **discriminated union instead of optional fields**, and \`strict\` errors read as information instead of noise.`,
              video: {
                youtubeId: "xk_PbxR7G8A",
                title: "Matt Pocock — Advanced TypeScript: Let's Learn Generics"
              }
            }
          ],
          quiz: [
            {
              q: "Why is a discriminated union superior to optional fields for modeling request state?",
              options: [
                "It uses less memory",
                "Illegal states become unrepresentable — { status:'success', data } | { status:'error', error } can't express 'success with no data', so the compiler eliminates a whole bug class",
                "Optional fields don't work with React",
                "Unions serialize better"
              ],
              answer: 1,
              explain:
                "{ data?, error?, loading? } permits 8 combinations of which ~3 are meaningful. The union permits exactly the meaningful ones, and narrowing on the discriminant gives you typed access for free. This is the single highest-value TS habit."
            },
            {
              q: "What does 'conditional types distribute over unions' mean for T extends string ? A : B when T = string | number?",
              options: [
                "It errors",
                "The conditional applies per union member: (string extends string ? A : B) | (number extends string ? A : B) = A | B",
                "It evaluates once to B because the union isn't string",
                "It evaluates to A because the union contains string"
              ],
              answer: 1,
              explain:
                "Naked type parameters distribute member-by-member. Wrap both sides in tuples ([T] extends [string]) to opt out. Half of all confusing type-challenge failures are this rule."
            }
          ],
          exercise: {
            task: `Start the cadence: two type-challenges (easy tier) unaided at 30m each, this week, logged like katas. At work, find one { data?, error? }-shaped type in the front end and sketch its discriminated-union replacement in your log.`,
            timeboxMin: 60
          }
        },
        {
          id: "y2q2-2",
          title: "Project: typed json-logic evaluator",
          xp: 70,
          chunks: [
            {
              title: "A discriminated-union AST for the Form Builder's brain",
              md: `The Form Builder runs on json-logic rules. Build a **typed evaluator** for a useful subset, unaided:

- Model the AST as a **discriminated union**: \`{ op:'==', args:[Expr,Expr] } | { op:'and', args:Expr[] } | { op:'var', path:string } | { op:'literal', value:… } | …\`
- Write \`evaluate(expr, data)\` with **exhaustive switch** — \`never\`-check the default so adding an op is a compile error until handled everywhere.
- Stretch: **type-level inference of the result type** (comparison ops ⇒ boolean, arithmetic ⇒ number) via conditional types on the op.

Then read the real Form Builder/Renderer and **document its schema contract as if for a new hire**: what ops exist, what data context is available, where results feed visibility/validation, and what happens on malformed rules (silently false? thrown? — you know from Year 1 which answer is dangerous).`
            }
          ],
          quiz: [
            {
              q: "What does the never-check in the switch default buy you?",
              options: [
                "Runtime safety against bad JSON",
                "Compile-time exhaustiveness: adding a new op variant breaks the build at every evaluator that doesn't handle it, instead of silently misevaluating",
                "Better performance",
                "Automatic serialization"
              ],
              answer: 1,
              explain:
                "const _x: never = expr in the default arm makes the compiler enforce 'every op handled everywhere'. For a rules engine driving form visibility, 'silently unhandled' is a correctness bug users see."
            }
          ],
          exercise: {
            task: `Build the evaluator with exhaustive switching and tests for nested and/or/comparison rules. Attempt the stretch (typed result inference). Then write the Form Builder schema-contract doc — one page, new-hire audience. That doc is a quarterly artifact.`,
            timeboxMin: 180
          }
        },
        {
          id: "y2q2-3",
          title: "The server-state design standard",
          xp: 70,
          chunks: [
            {
              title: "One page that ends the cache arguments",
              md: `Write the one-page design standard the front end doesn't have yet, grounded in the Year 1 IndexedDB staleness bug:

- **What lives where**: server state in TanStack Query (anything fetched, cacheable, shared); true client state in Redux (cross-cutting UI state with reducers worth testing); ephemeral state in components. The default sin to outlaw: fetched data copied into Redux.
- **Query keys**: hierarchical, factory-generated (\`['accounts', accountId, 'tickets', filters]\`) — no ad-hoc string keys, because invalidation granularity IS the key structure.
- **Invalidation rules**: mutations invalidate the narrowest ancestor that covers affected reads; optimistic updates only where UX demands them, always with rollback.
- **Persistence policy**: which query families may persist to IndexedDB at all, their maxAge, and the staleTime they must carry so hydration can't resurrect the Year 1 bug.

A Senior-level artifact even if never adopted — but socialize it; adoption is a Year 3 milestone credit.`,
              video: {
                youtubeId: "8-RTNnn9GR8",
                title: "TkDodo — React Query: The Bad Parts (React Day Berlin)"
              }
            }
          ],
          quiz: [
            {
              q: "Why do hierarchical query-key factories matter more than naming taste?",
              options: [
                "They compress better",
                "Invalidation targets key prefixes — the key hierarchy literally defines what granularity of invalidation is POSSIBLE. Ad-hoc keys make correct invalidation unimplementable",
                "React requires arrays",
                "They prevent key collisions only"
              ],
              answer: 1,
              explain:
                "invalidateQueries({ queryKey: ['accounts', id] }) works because related queries share that prefix. Key design is cache architecture, not style — which is why it belongs in a standard."
            },
            {
              q: "Why does the standard outlaw copying fetched data into Redux?",
              options: [
                "Redux is deprecated",
                "It forks one source of truth into two lifecycles — the copy misses invalidations/refetches and becomes the stale one your Year 1 bug already demonstrated",
                "Redux can't hold arrays",
                "Performance only"
              ],
              answer: 1,
              explain:
                "Every copy of server state needs its own freshness policy, and never gets one. The Redux-retirement plan in Year 4 is largely un-forking these copies — this standard stops new ones forming."
            }
          ],
          exercise: {
            task: `Write the standard (one page, four sections above) and measure one thing for the Vite section of the quarter: run rollup-plugin-visualizer with and without the manualChunks groups in vite.config.ts, and record what each group actually does to bundle/caching behavior. Attach the numbers to the standard's appendix.`,
            timeboxMin: 150
          }
        }
      ]
    },
    /* ================= Q3 ================= */
    {
      id: "y2q3",
      title: "Q3 — Data Mastery: Cosmos & SQL Together",
      subtitle: "Partition keys chosen on evidence, RU costs predicted before measured",
      lessons: [
        {
          id: "y2q3-1",
          title: "Cosmos modeling: aggregates and partition keys",
          xp: 70,
          chunks: [
            {
              title: "Model for the questions, not the entities",
              md: `Work Microsoft's "Data modeling and partitioning — a real-world example" walkthrough and the DP-420 learning paths. The NoSQL inversion, stated once and drilled forever:

- **Relational**: model the data, then query anything (joins are free-ish).
- **Cosmos**: model the **queries** — co-locate what's read together (embed), reference what's shared and hot (normalize), and duplicate deliberately where read patterns demand it (denormalize + change-feed sync).
- The **partition key** decides everything downstream: point reads (1 RU-ish) vs single-partition queries (cheap) vs **cross-partition fan-out** (cost × partition count). Choose for the dominant access pattern, respecting the per-partition limits (logical partition 20GB).

Lab, **predictions first**: pick partition keys for three Provide-shaped aggregates — forms, users-per-account, ticket cache. Write down expected RU for each aggregate's five most common query shapes *before* measuring.`,
              video: {
                youtubeId: "zKeLSXQVDo8",
                title: "Mark Brown — Data Modeling and Partitioning in Azure Cosmos DB (NDC Oslo)"
              }
            }
          ],
          quiz: [
            {
              q: "The dominant query is 'all tickets for account X'. Which partition key is defensible?",
              options: [
                "ticketId — perfectly unique",
                "accountId — the dominant query becomes single-partition; uniqueness of the key is irrelevant, alignment with access is everything",
                "createdDate — spreads load evenly",
                "A random GUID for uniform distribution"
              ],
              answer: 1,
              explain:
                "ticketId or a GUID gives perfect distribution and makes the dominant query a full fan-out. Distribution matters only after access alignment. (Then check: any single account near 20GB? If yes, hierarchical/synthetic keys enter.)"
            },
            {
              q: "Why does a cross-partition query cost so much more than a single-partition one?",
              options: [
                "Encryption overhead between partitions",
                "The query executes against every physical partition and results merge — you pay RU per partition touched, not per row found",
                "Cross-partition queries bypass indexes",
                "They don't; RU is identical"
              ],
              answer: 1,
              explain:
                "Fan-out pricing: an empty result still bills every partition consulted. This is why partition-key choice is 90% of Cosmos cost engineering."
            }
          ],
          exercise: {
            task: `For the three aggregates (forms, users-per-account, ticket cache): document the top five query shapes each, choose and justify a partition key, and write RU predictions per shape — sealed before the next lesson's measurements.`,
            timeboxMin: 120
          }
        },
        {
          id: "y2q3-2",
          title: "RU economics: measure against your predictions",
          xp: 70,
          chunks: [
            {
              title: "100k documents don't lie",
              md: `Load **100k synthetic documents** per aggregate into the emulator (write the generator yourself — realistic cardinalities, skewed account sizes like real CSP customers). Measure actual RU for each predicted query shape via the request-charge header.

Produce the one-pager: **"RU and latency profile of this aggregate design"** — prediction vs actual, the misses explained, and the design verdict. Per your plan: *that's the principal bar for this domain done at junior fidelity; repeat yearly at higher fidelity.*

Then the destructive half — **engineer a hot partition**: deliberately bad key (e.g. tenant with 80% of traffic), write a small load generator, and demonstrate **429 throttling** while other partitions idle. Watching aggregate RU sit under provisioned while one partition chokes is the lesson: **RU is provisioned per physical partition slice, and skew wastes it.**`,
              video: {
                youtubeId: "ct0njsOMvBk",
                title: "Deep Dive: Real-world Cosmos DB data modeling and performance (Azure Cosmos DB Conf)"
              }
            }
          ],
          quiz: [
            {
              q: "Total provisioned: 10k RU/s. Observed: 429s at 3k RU/s consumption. What's the story?",
              options: [
                "The SDK is misconfigured",
                "Throughput divides across physical partitions; a hot partition is exhausting ITS slice while others idle — skew, not capacity, is the problem",
                "Cosmos overbills during peaks",
                "429s are unrelated to RU"
              ],
              answer: 1,
              explain:
                "Per-partition budgeting means aggregate headroom can't help a single hot key. Fixes are key redesign or key hierarchy — more provisioned RU mostly buys a more expensive version of the same throttling."
            }
          ],
          exercise: {
            task: `Run the full lab: generator, 100k docs, measured RU vs your sealed predictions, one-pager per aggregate, plus the hot-partition 429 demonstration with load-generator code. Book DP-420 for end of quarter while this is fresh.`,
            timeboxMin: 240
          }
        },
        {
          id: "y2q3-3",
          title: "Dapper in anger vs EF Core, honestly",
          xp: 70,
          chunks: [
            {
              title: "Multi-mapping, QueryMultiple, TVPs — then the comparison memo",
              md: `The advanced Dapper you'll actually meet in MS-Common:

- **Multi-mapping**: one joined row set split into parent/child objects (\`splitOn\`) — and the duplicate-parent trap that needs a dictionary accumulator.
- **\`QueryMultiple\`**: several result sets in one round trip — the antidote to sequential-query chattiness.
- **TVPs into stored procs**: set-based writes instead of N inserts; the table type + \`DataTable\` (or record enumerable) plumbing.
- **Bulk patterns**: when Dapper stops being the tool (SqlBulkCopy territory).

Then the honest comparison: take **one real MS-Common repository method** and write its EF Core equivalent. Articulate the tradeoff without tribalism: what Dapper made you write by hand (mapping, SQL, cache invalidation of nothing), what EF would generate (change tracking, migrations, LINQ translation — Year 1's expression trees, industrialized), and what each hides that bites later.`
            }
          ],
          quiz: [
            {
              q: "Joining Account→Tickets with multi-mapping, accounts duplicate per ticket row. The standard fix?",
              options: [
                "DISTINCT in SQL",
                "A dictionary keyed by account id in the map function — reuse the existing parent, append children to it",
                "Two separate queries always",
                "GroupBy after materialization"
              ],
              answer: 1,
              explain:
                "The join legitimately repeats parent columns per child row; the accumulator pattern reconstitutes the graph. It's boilerplate — which is exactly the row EF hoes for you, and the fair point for the comparison memo."
            }
          ],
          exercise: {
            task: `Implement one repository method three ways: current Dapper form, Dapper with QueryMultiple/multi-mapping improvement if applicable, and EF Core. Measure round trips and write the one-page honest tradeoff memo.`,
            timeboxMin: 150
          }
        }
      ]
    },
    /* ================= Q4 ================= */
    {
      id: "y2q4",
      title: "Q4 — Identity End to End",
      subtitle: "OAuth in anger, B2C custom policies, and the middleware rewritten right",
      lessons: [
        {
          id: "y2q4-1",
          title: "OAuth 2 in action — flows and their failure modes",
          xp: 70,
          chunks: [
            {
              title: "Which flow, why, and what breaks",
              md: `Work *OAuth 2 in Action* (Richer & Sanso) including the toy-auth-server exercises — **port them to TypeScript, unaided first**. The map you must hold:

- **Authorization code + PKCE**: the flow for every user-facing app you own (SPA included — implicit is dead; PKCE closes the code-interception hole).
- **Client credentials**: service-to-service, no user — what your Functions use downstream.
- **On-behalf-of**: user identity flowing through a service chain — the pattern ChatAPI's safety story will hinge on in Year 3.
- The **refresh token** dance and why SPAs get rotating refresh tokens with tight lifetimes.

For each flow: what the attacker gets if each secret/artifact leaks (auth code, access token, refresh token, client secret), and which check stops replay. That framing — *artifact leaked → blast radius* — is threat modeling, arriving on schedule.`,
              video: {
                youtubeId: "sSy5-3IkXHE",
                title: "Nate Barbettini — OAuth and OpenID Connect in Plain English (GOTO)"
              }
            }
          ],
          quiz: [
            {
              q: "What attack does PKCE close in the authorization-code flow?",
              options: [
                "Token expiry manipulation",
                "Interception of the authorization code — without the code_verifier (never transmitted through the front channel), a stolen code can't be redeemed",
                "Password spraying",
                "Signature forgery"
              ],
              answer: 1,
              explain:
                "The verifier/challenge pair binds redemption to the client that started the flow. It's why public clients (SPAs, mobile) can use code flow safely without a client secret."
            },
            {
              q: "Why is on-behalf-of the identity-correct pattern for a service chain acting for a user?",
              options: [
                "It's faster than client credentials",
                "Each hop exchanges the incoming user token for a downstream-scoped token preserving the user's identity — so authorization decisions downstream see the USER, not an over-privileged service account",
                "It avoids token expiry",
                "It requires no configuration"
              ],
              answer: 1,
              explain:
                "The alternative — service credentials everywhere — makes every downstream check answer 'is the service allowed' instead of 'is this user allowed', which is exactly the agent-safety hole Year 3 closes in ChatAPI."
            }
          ],
          exercise: {
            task: `Port the book's toy auth server to TypeScript unaided: authorize + token endpoints, code flow with PKCE, and deliberately implement one vulnerability (accept redemption without verifier), exploit it, then fix it. Log the artifact→blast-radius table for all four flows.`,
            timeboxMin: 240
          }
        },
        {
          id: "y2q4-2",
          title: "B2C custom policies: sign-in, custom claim, TOTP",
          xp: 70,
          chunks: [
            {
              title: "The pain is the syllabus",
              md: `In your personal B2C dev tenant, build a **custom policy** (TrustFrameworkBase / Extensions / RelyingParty) that does: local sign-in, a **custom claim** injected into the token, then **TOTP MFA**. Painful, XML-shaped, and precisely the pain the platform lives with.

What the pain teaches:

- The **claims-transformation pipeline**: user journeys, orchestration steps, technical profiles — a state machine over claims, which you'll recognize as… a pipeline with middlewares, again.
- Where a **custom claim** actually comes from (directory attribute → claims transformation → output claim) and therefore what it costs to add one for real (the permission taxonomy in the platform rides on this).
- Why B2C debugging is Application Insights + journey recorder archaeology — build the habit of correlating policy runs now, not during a production auth incident.`
            }
          ],
          quiz: [
            {
              q: "A custom claim appears in tokens from your test policy but not from the platform's production policy. Where do you look first?",
              options: [
                "The client app's token cache",
                "The RelyingParty output claims and the user journey's technical profiles — the claim must be produced by a step AND declared as an output to be emitted",
                "Key Vault",
                "The JWKS endpoint"
              ],
              answer: 1,
              explain:
                "B2C emits only claims that flow through the journey into the RP's output list. 'Produced somewhere' isn't 'emitted' — the pipeline mental model tells you exactly which two places to diff."
            }
          ],
          exercise: {
            task: `Build the three-stage policy in your dev tenant (sign-in → custom claim → TOTP). Keep a debugging diary: every failure, what the journey recorder showed, root cause. That diary is genuinely useful team documentation — share it.`,
            timeboxMin: 300
          }
        },
        {
          id: "y2q4-3",
          title: "Multi-issuer validation done right + the threat model",
          xp: 70,
          chunks: [
            {
              title: "Rewrite it as it should be, then argue about what the flaws allowed",
              md: `In a sandbox, **rewrite the auth middleware's validation path correctly**: cached \`ConfigurationManager\` per issuer, \`ValidateIssuer = true\` per-issuer, \`RequireSignedTokens = true\`, fully async. You've hand-built every ingredient (JWT by hand, the pipeline, the config-manager fix) — this is assembly, and it becomes the Year 4 shared-library candidate change.

Then the **threat-model memo**, your first genuine security artifact:

- Enumerate what the current config (\`RequireSignedTokens=false\`, \`ValidateIssuer=false\`, env-var issuer string-match before validation) **does and doesn't** allow — as concrete attacks with preconditions, not adjectives. Unsigned-token acceptance? Cross-tenant token confusion? What does the attacker need to already have?
- **Factor in APIM in front**: which attacks does gateway JWT validation actually block, which does it only block if policies are configured a particular way, and what reaches the middleware if APIM is bypassed (internal callers? direct Function URLs?).
- Rank residual risks, recommend, and **present it to a senior/lead**.`
            }
          ],
          quiz: [
            {
              q: "Why does 'APIM validates JWTs in front' NOT automatically neutralize middleware weaknesses?",
              options: [
                "APIM validation is cryptographically weaker",
                "Defense-in-depth reasoning: the middleware's guarantees matter for any path that doesn't traverse APIM (internal calls, direct Function endpoints, misconfigured routes) and for the case where the gateway policy itself drifts",
                "It does neutralize them fully",
                "APIM only validates expiry"
              ],
              answer: 1,
              explain:
                "A threat model reasons about paths, not the happy path. 'Blocked at the gateway' is one path; the memo's value is enumerating the others and stating which flaws become live on each."
            }
          ],
          exercise: {
            task: `Complete the sandbox rewrite (all four fixes, tests proving unsigned and wrong-issuer tokens are rejected). Write the threat-model memo with the APIM analysis and present it to a senior or lead. Decide consciously about SC-300: sit it only if the identity credential serves you — the lab work matters more.`,
            timeboxMin: 240
          }
        },
        {
          id: "y2q4-4",
          title: "Year 2 milestone gate",
          xp: 70,
          chunks: [
            {
              title: "The reviewer people want",
              md: `Score the Year 2 leadership milestone honestly:

- You're **the reviewer people want on auth and data PRs** — peers route them to you unprompted.
- **Three written standards/memos exist**: server-state, HttpClient/DI fix pattern, auth threat model.
- **One cross-repo class of defect fixed** (the blocking-call audit) — a category, not an instance.
- Checkpoint trend: unaided capability heading toward ~70% in-timebox; type-challenges and katas still running.

If scope at work hasn't moved in two quarters despite green capability axes, the plan's advice applies: ask for scope explicitly, or start the harder conversation about where Senior scope will come from.`
            }
          ],
          quiz: [
            {
              q: "What distinguishes the Year 2 bar from 'is a strong coder'?",
              options: [
                "Number of commits",
                "Written artifacts others use, review demand from peers, and a defect CLASS eliminated — influence beginning to decouple from personal output",
                "Certifications collected",
                "Hours logged"
              ],
              answer: 1,
              explain:
                "Mid→Senior is where evidence shifts from 'my code works' to 'my judgment propagates'. The three memos and the audit are that propagation, in writing."
            }
          ],
          exercise: {
            task: `Write the Year 2 gate review in checkpoints.md: evidence per milestone bullet, the honest gaps, and the Year 3 entry decision. If any memo was never socialized, socializing it is the first Year 3 action.`,
            timeboxMin: 60
          }
        }
      ]
    }
  ]
};
