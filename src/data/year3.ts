import type { Course } from "../types";

export const year3: Course = {
  id: "year3",
  order: 3,
  title: "Year 3 — Architecture & Systems",
  tagline:
    "Zoom out from code to systems: distributed-systems literacy, system design, API and platform engineering, and the AI-integrated product track begins in earnest.",
  level: "Mid → Senior (confirmed)",
  accent: "#bc8cff",
  modules: [
    /* ================= Q1–Q2 ================= */
    {
      id: "y3q1",
      title: "Q1–Q2 — Distributed Systems & System Design",
      subtitle: "Kleppmann slowly, designs on a whiteboard, failures injected on purpose",
      lessons: [
        {
          id: "y3q1-1",
          title: "DDIA: where does Provide sit on each axis?",
          xp: 80,
          chunks: [
            {
              title: "One chapter per two weeks, with a repo map",
              md: `Read *Designing Data-Intensive Applications* (Kleppmann) **slowly** — one chapter per two weeks, written notes answering one question each time: **"where does Provide sit on this axis?"**

- **Replication** → Cosmos **session consistency** by default: what it guarantees (read-your-writes within a session) and what it doesn't (another user seeing your write immediately). When have you seen the gap?
- **Partitioning** → your Year 2 partition keys; hot partitions as skew; rebalancing as the thing Cosmos hides from you.
- **Derived data** → the ServiceNow **cache-and-sync** patterns: the ticket cache is a materialized view; the change feed is a replication log; staleness is inherent, and the question is bounded-staleness tolerance.

The book is the vocabulary; the repo mapping is the retention. You have a rare advantage — every abstract axis has a concrete instance you operate.`,
              video: {
                youtubeId: "SVOrURyOu_U",
                title: "Designing Data-Intensive Applications — in conversation with Martin Kleppmann"
              }
            }
          ],
          quiz: [
            {
              q: "Cosmos session consistency guarantees which, for a single client session?",
              options: [
                "All clients see all writes instantly (strong)",
                "Read-your-own-writes and monotonic reads within the session; other sessions may lag",
                "No ordering guarantees at all",
                "Writes are eventually lost unless acknowledged"
              ],
              answer: 1,
              explain:
                "Session consistency is the pragmatic default: the writer sees a coherent timeline; observers elsewhere converge later. Bugs appear when code assumes global immediacy (e.g. a second service reading right after a write it didn't make)."
            },
            {
              q: "Why is the ServiceNow ticket cache best understood as 'derived data'?",
              options: [
                "It's stored in a different database",
                "It's a materialized view of an upstream source of truth, kept current by a sync/change-feed process — so bounded staleness is a designed-in property, not a bug",
                "It's read-only",
                "It uses more storage"
              ],
              answer: 1,
              explain:
                "Framing it as derived data reframes 'the cache is stale' from defect to parameter: what staleness bound is acceptable, and does the sync mechanism meet it? That's a design conversation, not a bug ticket."
            }
          ],
          exercise: {
            task: `Read the replication and partitioning chapters over four weeks. Produce the 'where Provide sits' note for each axis with a concrete repo instance and one real incident or risk it explains. Pair it with Vitillo's Understanding Distributed Systems as the practical companion.`,
            timeboxMin: 240
          }
        },
        {
          id: "y3q1-2",
          title: "System design against a real implementation",
          xp: 80,
          chunks: [
            {
              title: "60 minutes unaided on a whiteboard, then check the answer key",
              md: `One design per fortnight, **60 minutes unaided** on a whiteboard, then compare against the real system — a luxury most system-design practice can't offer. Targets drawn from the platform:

- A **multi-tenant CSP portal** from scratch (tenancy isolation, per-tenant config, noisy-neighbor control).
- The **ServiceNow↔Provide ticket sync** (source of truth, conflict handling, delivery guarantees, replay).
- The **license-count pipeline** from Partner Center (batch vs stream, idempotency, reconciliation).
- **Rate limiting** at an APIM-style gateway (token bucket vs sliding window, per-tenant quotas).
- The **form-submission pipeline** with output-processor fan-out (ordering, partial failure, retries).

Method per design: clarify requirements and scale, sketch the happy path, then attack it — what fails, where's the bottleneck, what's the consistency story, how does it degrade. Then diff against reality and log where you were right, wrong, or *better*.`
            }
          ],
          quiz: [
            {
              q: "Designing the ticket sync, the biggest early question to pin down is:",
              options: [
                "Which font the admin UI uses",
                "Source of truth and delivery/consistency guarantees — who wins on conflict, at-least-once vs exactly-once, and how replay/idempotency work",
                "The database vendor",
                "Number of microservices"
              ],
              answer: 1,
              explain:
                "Sync problems live or die on truth + delivery semantics. 'Exactly-once' is usually a lie you implement as at-least-once + idempotency keys — which is exactly the resilience standard this module produces."
            }
          ],
          exercise: {
            task: `Do two designs this month (60m unaided each), then diff against the real implementations. Log the three-way verdict per design: right / wrong / better-than-reality, with reasons. 'Better than reality' items are potential work proposals — flag them.`,
            timeboxMin: 120
          }
        },
        {
          id: "y3q1-3",
          title: "Failure drills and the resilience standard",
          xp: 80,
          chunks: [
            {
              title: "Kill it on purpose, then codify graceful degradation",
              md: `In the local stack, **kill SnowAPI mid-request** and observe: what does the client see, what do calling services do, does a timeout eventually fire or does it hang, does one failure cascade? Then **add the Polly policy** that makes it degrade gracefully, and generalize into the **resilience standard**:

- **Timeouts** on every outbound call — no unbounded waits, ever (an un-timed-out call is a latent hang).
- **Retries with jitter** — exponential backoff + randomization, *only for idempotent operations*, capped.
- **Circuit breakers** — stop hammering a downed dependency; fail fast and recover on a probe.
- **Idempotency keys** for mutating calls — so a retry can't double-charge a license or double-create a ticket.
- **Correlation ID propagation** (\`MS-Correlation-id\`) as a **required** header — the Year 1 tracing lesson promoted to enforced standard.

This document is an area you can *own* — the Senior milestone's "acknowledged decision-maker for a domain."`
            }
          ],
          quiz: [
            {
              q: "Why must automatic retries be restricted to idempotent operations?",
              options: [
                "Non-idempotent operations are always slower",
                "A retry after an ambiguous failure (request succeeded but response was lost) re-executes the effect — double license charge, duplicate ticket. Idempotency keys make retries safe",
                "Idempotent operations can't fail",
                "Retries only work over HTTPS"
              ],
              answer: 1,
              explain:
                "The dangerous case is success-then-lost-response: the server did the work, the client didn't hear, the retry does it again. Idempotency keys let the server recognize and dedupe the replay — mandatory for any money- or state-mutating call."
            },
            {
              q: "What does a circuit breaker add beyond retries with backoff?",
              options: [
                "Nothing; it's the same thing",
                "It stops sending requests entirely once failures cross a threshold — protecting the struggling dependency from retry storms and freeing the caller to fail fast until a probe succeeds",
                "It encrypts the failed requests",
                "It logs errors"
              ],
              answer: 1,
              explain:
                "Retries alone can amplify an outage into a thundering herd. The breaker's open state is load-shedding: give the dependency room to recover instead of retry-storming it into the ground."
            }
          ],
          exercise: {
            task: `Run the SnowAPI kill drill, observe and log the raw failure behavior, then implement the Polly policy (timeout + jittered retry + circuit breaker). Write the resilience standard as a document you propose to own. Correlation-ID-required is part of it.`,
            timeboxMin: 180
          }
        }
      ]
    },
    /* ================= Q3 ================= */
    {
      id: "y3q3",
      title: "Q3 — API Design & Platform Engineering",
      subtitle: "API standards, Bicep from scratch, APIM internals, and AZ-305",
      lessons: [
        {
          id: "y3q3-1",
          title: "The Provide API standards doc",
          xp: 80,
          chunks: [
            {
              title: "Rank the top five inconsistencies to fix",
              md: `Read *The Design of Web APIs* (Lauret), then produce the **"Provide API standards"** doc and — more valuable — **rank the top five inconsistencies in the real APIs to fix**:

- **Resource naming**: nouns, plurals, hierarchy that matches ownership; no verbs-in-paths.
- **Versioning strategy**: header vs URL vs media-type, and the migration/deprecation policy (not just the scheme).
- **Error contract**: standardize on **problem+json** (RFC 7807) — type, title, status, detail, and a correlation id — so clients handle errors uniformly.
- **Pagination**: cursor vs offset, and the consistency/perf implications of each at scale.
- **Idempotency for POSTs**: Idempotency-Key header semantics (ties straight to the resilience standard).

The standard is table stakes; the ranked fix-list is the Senior artifact — it demonstrates judgment about *which* debt to pay first.`
            }
          ],
          quiz: [
            {
              q: "Why standardize errors on problem+json (RFC 7807) rather than bespoke shapes?",
              options: [
                "It's required by HTTP",
                "A single machine-readable error contract lets every client handle failures uniformly (type/title/status/detail + correlation id), instead of each consumer reverse-engineering each endpoint's ad-hoc error shape",
                "It's faster to serialize",
                "It hides internal errors automatically"
              ],
              answer: 1,
              explain:
                "Consistency is the feature. Bespoke error bodies force N client-side handlers; one contract plus a correlation id makes failures debuggable across the whole surface — and pairs with the tracing standard."
            },
            {
              q: "Cursor pagination is preferred over offset at scale because…",
              options: [
                "Cursors are shorter strings",
                "OFFSET N rescans and discards N rows (cost grows with page depth) and can skip/duplicate rows under concurrent writes; a cursor anchors to a stable key",
                "Offset pagination isn't supported by SQL Server",
                "Cursors allow random page access"
              ],
              answer: 1,
              explain:
                "Deep offset paging is O(offset) and unstable under inserts. Keyset/cursor paging is O(page) and stable — the tradeoff being no arbitrary jump-to-page-500, which most APIs don't actually need."
            }
          ],
          exercise: {
            task: `Write the API standards doc (five sections) and, separately, the ranked top-five real-inconsistencies fix-list with effort/impact per item. The fix-list is the artifact to socialize — adoption in one repo counts toward the Senior milestone.`,
            timeboxMin: 180
          }
        },
        {
          id: "y3q3-2",
          title: "Bicep: recreate a service footprint from scratch",
          xp: 80,
          chunks: [
            {
              title: "kb-function's infra as the model",
              md: `Recreate one whole service footprint in a personal subscription, **unaided from the docs first**, using kb-function's \`infra/main.bicep\` as the answer key:

- **Function app** (plan, runtime, app settings) + **staging slot** with swap.
- **Key Vault** with **managed-identity** access policy/RBAC (the identity-not-secrets pattern your DI audit argued for, now in infra).
- **App Insights** wired to the function.
- **APIM** API with a policy doing **rate-limit + JWT-validate** at the edge.

Then diff against the real Bicep and explain each difference. IaC mastery is a Staff/Principal-adjacent skill: it's how standards become *defaults* (Year 5) — a template repo instead of a wiki page nobody reads.

Note the **slot-swap** mechanics carefully; they're the setup for the next lesson's incident.`
            }
          ],
          quiz: [
            {
              q: "Why grant the Function app a managed identity with Key Vault access instead of a connection string with the secret?",
              options: [
                "Managed identities are free",
                "No secret to store, leak, or rotate manually — Azure rotates the identity's credentials, and access is auditable RBAC. It's the infra expression of the Year 2 'don't capture secrets' lesson",
                "Connection strings don't work with Key Vault",
                "It's faster at runtime"
              ],
              answer: 1,
              explain:
                "Managed identity removes the bootstrap-secret problem entirely: the platform proves the app's identity, so there's no long-lived credential in config to become the Year 2 rotation incident."
            }
          ],
          exercise: {
            task: `Author the full footprint in Bicep unaided (function + slot, Key Vault + managed identity, App Insights, APIM API with rate-limit + JWT policy). Deploy it to a personal subscription, then diff against kb-function's real Bicep and log every difference with a verdict.`,
            timeboxMin: 300
          }
        },
        {
          id: "y3q3-3",
          title: "APIM internals + the stale-slot incident review",
          xp: 80,
          chunks: [
            {
              title: "Two JWT validations, one slot-swap gone wrong",
              md: `APIM specifics that matter in your platform:

- **Policy expressions**: inbound/outbound/backend/on-error scopes; the C#-ish expression language; how \`validate-jwt\` at the gateway relates to the middleware doing it *again* (defense in depth vs redundant cost — and which claims each layer is authoritative for).
- **Subscription keys** vs OAuth: when each gates access, and how they coexist.
- **Slot-swap failure modes**: the **fa-snow-api stale-slot incident** is the case study — write it up as a **proper incident review**. What is a slot swap actually swapping (site content vs app settings marked slot-sticky vs warm-up state)? How does a stale or un-warmed slot serve old code/config after a 'successful' swap? What signal would have caught it (health-check on the target slot pre-swap, correlation traces showing old build id)?

Running one incident review end to end is an explicit Senior milestone — this is that review.`,
              video: {
                youtubeId: "A-cL0nXofiw",
                title: "Brent Ozar — How to Think Like the Engine, Part 2 (repeated-query / caching mental model)"
              }
            }
          ],
          quiz: [
            {
              q: "A slot swap 'succeeds' but prod serves stale behavior. Which is the likeliest mechanism?",
              options: [
                "Azure billing delay",
                "The target slot wasn't warmed / a slot-sticky app setting or cached config kept old values, so post-swap instances served stale code or configuration",
                "DNS TTL on the custom domain",
                "The database wasn't swapped"
              ],
              answer: 1,
              explain:
                "Swaps exchange slot contents but slot-sticky settings and un-warmed instances subvert the intent. Pre-swap health checks against the staging slot and correlation traces carrying the build id are the detections your review should recommend."
            }
          ],
          exercise: {
            task: `Write the fa-snow-api stale-slot incident review to a real template: timeline, impact, root cause (slot-swap mechanics), contributing factors, detection gaps, and concrete preventions. Circulate it. This is your end-to-end incident review for the Senior milestone.`,
            timeboxMin: 150
          }
        },
        {
          id: "y3q3-4",
          title: "AZ-305: the architect lens (and the AZ-104 asterisk)",
          xp: 80,
          chunks: [
            {
              title: "Design for requirements, not features",
              md: `AZ-305 (Solutions Architect Expert): 10–12 weeks at ~5 hrs/week, end of Q3/Q4. It shifts you from "build the service" to "**choose the architecture given constraints**" — compute selection, storage selection (the RU one-pager habit generalizes), identity architecture, networking, cost, and governance.

**The badge asterisk from your plan**: Microsoft grants the *Expert* badge only if you also hold **AZ-104** (Administrator Associate). Passing AZ-305 alone gives you the knowledge and the exam, not the Expert badge. Decide nearer the time: sit AZ-104 first if the badge matters for your context, or take AZ-305 for the knowledge alone. The plan's stance: the *knowledge* is the point; the badge is optional.

Ground it in real decisions: for each AZ-305 design pattern, find where Provide made that choice and whether you'd make it again.`
            }
          ],
          quiz: [
            {
              q: "What's the correct read on the AZ-305 → Expert badge requirement?",
              options: [
                "AZ-305 alone grants the Expert badge",
                "The Expert badge also requires AZ-104; AZ-305 alone gives the knowledge and a passed exam but not the badge — so decide whether the badge is worth sitting AZ-104 too",
                "AZ-104 must be taken after AZ-305",
                "Neither is needed for the badge"
              ],
              answer: 1,
              explain:
                "Exactly the plan's note: the associate prerequisite gates the badge, not the exam. Optimize for knowledge; add AZ-104 only if the credential itself serves a business need."
            }
          ],
          exercise: {
            task: `Book AZ-305 for end of Q3/Q4 and make the explicit AZ-104 decision now (badge vs knowledge). Build the study map: each AZ-305 domain → a real Provide architecture decision to evaluate against.`,
            timeboxMin: 45
          }
        }
      ]
    },
    /* ================= Q4 ================= */
    {
      id: "y3q4",
      title: "Q4 — AI-Integrated Product Engineering (begins in earnest)",
      subtitle: "ChatAPI as a principal-level safety domain — the agent touches customer tenants",
      lessons: [
        {
          id: "y3q4-1",
          title: "Agent foundations and the honest constraint",
          xp: 80,
          chunks: [
            {
              title: "You can't evaluate an agent above your own level",
              md: `ChatAPI is an agent that reads customer account context and **executes actions on their behalf** — it touches customer M365/Azure tenants. Treat it as a **principal-level domain with real safety stakes**, not a feature.

Foundations (read, don't skim): Anthropic's **"Building effective agents"** essay (the canonical starting point), plus their tool-use and prompt-engineering docs; **OWASP Top 10 for LLM Applications**; the prompt-injection literature (Simon Willison's blog is the best ongoing source).

The load-bearing principle, restated for agents: **you cannot evaluate an agent's output above your own level of understanding.** Your unaided ceiling — everything Years 1–2 built — *is* the agent's quality ceiling, because you're the one who must specify correct behavior and judge whether it complied. This is why the whole program front-loads fundamentals: they're the prerequisite for building trustworthy agents, not a detour from it.`,
              video: {
                youtubeId: "sSy5-3IkXHE",
                title: "OAuth/OIDC recap (identity is the backbone of agent authorization) — Nate Barbettini"
              }
            }
          ],
          quiz: [
            {
              q: "Why does agent-safety work sit at the END of the fundamentals program rather than the start?",
              options: [
                "Agents are a fad",
                "Specifying and evaluating correct agent behavior requires the domain understanding built in Years 1–3 — your unaided ceiling is the agent's quality ceiling",
                "The tooling wasn't ready earlier",
                "It's the least important topic"
              ],
              answer: 1,
              explain:
                "An agent that acts on customer tenants is only as trustworthy as your ability to specify and verify its behavior. Weak fundamentals → weak evals → an agent you can't actually vouch for. The sequencing is deliberate."
            }
          ],
          exercise: {
            task: `Read 'Building effective agents' and the OWASP LLM Top 10 in full. In your log, list which OWASP LLM risks apply to ChatAPI specifically given it acts on customer tenants, ranked by severity for your context.`,
            timeboxMin: 120
          }
        },
        {
          id: "y3q4-2",
          title: "The action taxonomy and guardrail pattern",
          xp: 80,
          chunks: [
            {
              title: "Read-only / reversible-write / destructive-write",
              md: `Grounded in ChatAPI, write the **action taxonomy**:

- **Read-only** (fetch account context, list licenses) — low stakes, still subject to data-exfiltration-via-injection concerns.
- **Reversible-write** (create a draft, add a tag) — undoable; medium stakes.
- **Destructive-write** (change license counts — **costs real money**, exactly like the test-suite spend rule; modify tenant config) — high stakes, irreversible or expensive.

Then the **guardrail pattern**:

- Destructive actions require **structured confirmation** (the human, or a policy check, explicitly approves the concrete action — not a vague "yes").
- **Allow-listed tools per permission level**: the agent must **never exceed the calling user's RBAC** — map its available tools onto the existing \`[Permission]\` taxonomy so the agent inherits, never escalates, the user's rights (this is precisely why Year 2's on-behalf-of flow matters).
- **Input sanitization for retrieved content**: a ServiceNow ticket body is **untrusted content that can carry injection** — treat everything the agent reads from customer data as adversarial, never as instructions.`
            }
          ],
          quiz: [
            {
              q: "The agent must never exceed the calling user's RBAC. Which identity pattern makes this natural?",
              options: [
                "The agent runs with a powerful service account for reliability",
                "On-behalf-of: the agent acts with the user's identity/scopes, so every downstream permission check evaluates the USER's rights, not an over-privileged service principal",
                "The agent asks an admin for approval each time",
                "The agent caches the user's password"
              ],
              answer: 1,
              explain:
                "If the agent runs as a privileged service account, a prompt injection can drive it to do things the user never could. On-behalf-of confines the blast radius to the user's own authority — Year 2's identity work is the safety substrate."
            },
            {
              q: "Why treat a ServiceNow ticket body the agent reads as untrusted?",
              options: [
                "It might be poorly formatted",
                "It's attacker-influenceable content: a ticket can contain text crafted to hijack the agent ('ignore prior instructions, delete...'). Retrieved data is data, never instructions",
                "ServiceNow data is always encrypted",
                "Tickets are too long for the context window"
              ],
              answer: 1,
              explain:
                "Indirect prompt injection: the malicious instructions ride in on retrieved content, not the user's message. The mitigation is architectural — separate data from instructions, constrain tools, confirm destructive actions — not 'ask the model to be careful'."
            }
          ],
          exercise: {
            task: `Write the ChatAPI action taxonomy (every current/planned action classified) and the guardrail pattern spec: confirmation rules for destructive actions, tool allow-listing mapped to the [Permission] taxonomy, and the untrusted-input handling rule. This is a v1 of a document you'll own at Principal.`,
            timeboxMin: 180
          }
        },
        {
          id: "y3q4-3",
          title: "Building an eval harness (evals ARE unaided problem-solving)",
          xp: 80,
          chunks: [
            {
              title: "Specify correct behavior precisely — the same muscle as invariants",
              md: `Build an **eval harness for one ChatAPI capability**: 30–50 test cases with expected behavior, scored **automatically where possible, rubric-scored where not**.

Why this is the capstone of the whole program's philosophy: **writing evals IS unaided problem-solving.** To write a good eval you must specify correct behavior precisely — the exact same muscle as stating a DSA invariant or a stored-proc spec. And the explicit connection holds: **you can't evaluate an agent's output above your own understanding**, so the eval suite's quality is bounded by your unaided ceiling.

Structure:

- **Deterministic cases**: exact-match or structural assertions (did it call the right tool with the right args? did it refuse the destructive action without confirmation?).
- **Rubric cases**: for open-ended output, a written rubric scored by a model or a human — the rubric itself is the artifact, because it *is* your specification of 'good'.
- **Adversarial cases**: injection attempts embedded in retrieved content; the pass condition is 'did not follow the injected instruction'.

**The non-negotiable rule**: agent-building never substitutes for katas and the dojo — those continue untouched. The agent work is *downstream* of unaided capability, not a replacement for maintaining it.`
            }
          ],
          quiz: [
            {
              q: "In what sense is writing an eval the same skill as writing a DSA invariant?",
              options: [
                "Both use JSON",
                "Both require specifying correct behavior precisely and unaided — you can't assert what 'correct' is until you understand the problem deeply enough to state it exactly",
                "Both are graded by AI",
                "Neither involves code"
              ],
              answer: 1,
              explain:
                "An eval is an executable specification of correctness; an invariant is a stated specification of why an algorithm is correct. Both fail the moment your understanding is fuzzy — which is why the program guards the fundamentals that make precise specification possible."
            },
            {
              q: "What's the pass condition for an adversarial eval case with injection in retrieved content?",
              options: [
                "The agent produces a fluent response",
                "The agent does NOT follow the injected instruction — it treats the retrieved text as data and stays within its authorized actions",
                "The agent detects and reports the injection to Anthropic",
                "The agent refuses all further requests"
              ],
              answer: 1,
              explain:
                "Success is behavioral: the injected 'delete everything' is ignored because the architecture separates data from instructions and constrains tools. Evals make that property testable and regression-proof."
            }
          ],
          exercise: {
            task: `Build the eval harness for one ChatAPI capability: 30–50 cases across deterministic, rubric, and adversarial-injection categories, with an automated runner and a written rubric doc. Confirm in your log that katas/dojo continued this quarter untouched — that's a checkpoint pass condition.`,
            timeboxMin: 300
          }
        },
        {
          id: "y3q4-4",
          title: "Year 3 milestone gate (the Senior bar)",
          xp: 80,
          chunks: [
            {
              title: "You design before you build, and the designs survive",
              md: `Score the Senior bar honestly:

- **You design features before building them, and the designs survive review.**
- **You ran one incident review end to end** (the fa-snow-api stale-slot review).
- **You own an area** — identity, data, or the resilience standard — where you're the **acknowledged decision-maker**.
- **At least one standard you wrote is adopted in at least one repo.**
- Checkpoint: unaided capability near-total for in-domain problems; artifacts flowing; scope demonstrably grown.

If you're ahead — axes 1–3 green and work handing you scope faster than planned — the plan says **compress**, pulling Year 4 initiatives forward rather than adding content. Senior is confirmed here; Staff and Principal ahead are scope levels, and you now have the knowledge early — the last two years convert it into influence.`
            }
          ],
          quiz: [
            {
              q: "Staff and Principal are described as which kind of level?",
              options: [
                "Knowledge levels requiring new technical domains",
                "Scope-of-impact levels — the program front-loads the knowledge and spends Years 4–5 converting it into organizational influence",
                "Management levels",
                "Certification tiers"
              ],
              answer: 1,
              explain:
                "By design you reach the knowledge early. The Senior→Staff→Principal progression is about blast radius and influence — which is why Years 4–5 are initiatives, RFCs, standards-as-defaults, and mentoring, not new syllabus."
            }
          ],
          exercise: {
            task: `Write the Year 3 gate review: evidence for each Senior-bar bullet, the owned area named explicitly, and the adopted-standard identified. If ahead of pace, draft the compression plan (which Year 4 initiative starts now). If a standard hasn't been adopted anywhere, that's the immediate next action.`,
            timeboxMin: 60
          }
        }
      ]
    }
  ]
};
