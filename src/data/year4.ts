import type { Course } from "../types";

export const year4: Course = {
  id: "year4",
  order: 4,
  title: "Year 4 — Scope & Blast Radius",
  tagline:
    "Stop being measured by your code; start being measured by everyone else's. Drive two or three cross-repo initiatives end to end, and learn the writing-and-influence job that Staff+ actually is.",
  level: "Senior → Staff",
  accent: "#f0883e",
  modules: [
    {
      id: "y4q1",
      title: "The Initiatives (priority order)",
      subtitle: "Cross-repo work with real blast radius — shipped, documented, retrospected",
      lessons: [
        {
          id: "y4-1",
          title: "Initiative 1: own the shared-library release loop",
          xp: 90,
          chunks: [
            {
              title: "The highest-blast-radius change type in the platform",
              md: `MS-Common and ProvideSharedAccessControlMiddleware are the **highest-blast-radius change type** you have: one change ripples through every consumer. Owning this loop, documented, is *the literal principal bar for DevOps here* — doing it once is the Staff credential.

Define and document:

- **Versioning policy** — semver with *real meaning* (what actually constitutes a breaking change for a shared middleware? a changed default is breaking even if the signature isn't).
- **Consumer-upgrade checklist** — the steps every consuming repo follows to adopt a new version safely.
- **A canary consumer** — one service that takes new versions first, with a soak period.
- **A rollback story** — how a consumer reverts fast when a shared change misbehaves in prod.

Then **ship one meaningful middleware improvement through all consumers safely** — the async/cached/\`ValidateIssuer=true\` fix from Year 2 is the obvious candidate. You designed it in a sandbox; now you land it across the fleet without incident. That end-to-end rollout is the credential.`
            }
          ],
          quiz: [
            {
              q: "For a shared middleware library, what counts as a breaking change under 'semver with real meaning'?",
              options: [
                "Only changes to public method signatures",
                "Any change that alters observable behavior consumers depend on — including changed defaults, stricter validation, or new required config — even with an unchanged API surface",
                "Only removals, never additions",
                "Anything that changes the version number"
              ],
              answer: 1,
              explain:
                "Flipping ValidateIssuer to true is behavior-breaking (tokens that used to pass now fail) despite an identical signature. Semver has to track behavioral contracts, not just types — that judgment is the point of owning the policy."
            },
            {
              q: "Why a canary consumer plus rollback story before shipping the middleware fix fleet-wide?",
              options: [
                "To slow releases down for governance",
                "Blast radius: a bad shared change breaks every consumer at once. A canary contains discovery to one service; a rehearsed rollback bounds recovery time when it does go wrong",
                "Canaries are required by Azure",
                "To avoid writing tests"
              ],
              answer: 1,
              explain:
                "The whole discipline exists because the failure mode is 'everything, simultaneously'. Canary + rollback converts a potential fleet-wide incident into a contained, recoverable one — which is what makes the async/auth fix safe to ship."
            }
          ],
          exercise: {
            task: `Write the shared-library release policy (versioning, upgrade checklist, canary, rollback). Then execute: land the Year 2 middleware fix (cached ConfigurationManager, async, ValidateIssuer=true, RequireSignedTokens=true) through every consumer, canary-first, with a retro afterward. This is the flagship Staff artifact.`,
            timeboxMin: 300
          }
        },
        {
          id: "y4-2",
          title: "Initiative 2: framework consolidation RFC",
          xp: 90,
          chunks: [
            {
              title: ".NET 7/8/10 spread → a migration you drive",
              md: `The .NET **7/8/10 spread** is real migration work with real risk. Write **the RFC**:

- **Order of migration** — dependency-aware (shared libs before consumers), with .NET 7 services prioritized because **7 is out of support**.
- **Risk per service** — what each migration touches, what could regress, blast radius.
- **Testing strategy** — Automation_Tests as the safety net; what coverage must exist before each move.
- **Newtonsoft → System.Text.Json as an explicitly separate decision** with its own risk analysis — serialization behavior differs (null handling, casing, polymorphism, DateTime), so coupling it to the framework bump doubles the risk surface. Sequence it deliberately.

Then **drive at least the .NET 7 services (MS-API, MS-Common) to 8+** — an out-of-support runtime is a standing security and support liability, so this one has a clock on it.`
            }
          ],
          quiz: [
            {
              q: "Why treat Newtonsoft→System.Text.Json as a SEPARATE decision from the .NET version bump?",
              options: [
                "They're unrelated technologies",
                "Serialization semantics differ (null/casing/polymorphism/DateTime handling), so bundling it into the framework migration compounds two independent risk surfaces into one hard-to-diagnose change",
                "System.Text.Json only works on .NET 10",
                "Newtonsoft is faster and shouldn't be replaced"
              ],
              answer: 1,
              explain:
                "Each is risky alone; together, a post-migration bug could be framework OR serializer and you can't cheaply bisect. Separating them keeps each change's blast radius diagnosable — exactly the judgment an RFC exists to encode."
            },
            {
              q: "Why are the .NET 7 services the priority within the migration order?",
              options: [
                "They're the newest",
                ".NET 7 is out of support — an unsupported runtime is a standing security/support liability, giving those migrations a hard deadline the others lack",
                "They have the most users",
                "They're the easiest to migrate"
              ],
              answer: 1,
              explain:
                "Out-of-support = no security patches. Risk-ordering isn't only about difficulty; support lifecycle imposes non-negotiable deadlines that reorder the plan."
            }
          ],
          exercise: {
            task: `Write the framework-consolidation RFC (migration order, per-service risk, testing strategy, STJ as a separate tracked decision). Execute the .NET 7 → 8+ moves for MS-API and MS-Common with Automation_Tests as the gate. RFC + rollout + retro = one Staff initiative.`,
            timeboxMin: 300
          }
        },
        {
          id: "y4-3",
          title: "Initiative 3: the Redux retirement plan",
          xp: 90,
          chunks: [
            {
              title: "Strangler pattern, one feature as the template",
              md: `Inventory what still lives in Redux and **categorize**: *true client state* (cross-cutting UI, worth a tested reducer) vs *misplaced server state* (fetched data that should be TanStack Query — the fork your Year 2 standard outlawed for new code; this pays down the old debt).

Write the **staged migration plan with a strangler pattern per feature**: new code already follows the standard; existing features migrate one at a time behind the seam, server state moving to query hooks, genuine client state staying (or moving to a lighter tool). No big-bang rewrite — each feature flips independently, and the app is shippable throughout.

Then **execute one feature's migration as the template** — the reference implementation others copy, which is how a plan becomes a movement instead of a document.`
            }
          ],
          quiz: [
            {
              q: "Why a strangler pattern rather than a single big-bang Redux→TanStack migration?",
              options: [
                "Big-bang is impossible in React",
                "Incremental migration keeps the app shippable throughout, contains risk to one feature at a time, and produces a copyable template — big-bang risks everything at once with no intermediate value",
                "Strangler is faster overall",
                "Redux can't be removed gradually"
              ],
              answer: 1,
              explain:
                "The strangler seam lets old and new coexist while you migrate feature-by-feature. Risk is bounded per step and each step ships value — the same containment logic as the shared-library canary, applied to front-end state."
            }
          ],
          exercise: {
            task: `Produce the Redux inventory (categorized client-vs-misplaced-server), the staged strangler plan, and execute one feature migration end to end as the reference template. Document it so another engineer can follow the pattern unaided.`,
            timeboxMin: 300
          }
        }
      ]
    },
    {
      id: "y4q2",
      title: "The Study Track — Staff+ is a Writing Job",
      subtitle: "Larson & Reilly, threat modeling, the writing habit, and two Expert certs",
      lessons: [
        {
          id: "y4-4",
          title: "The Staff Engineer's Path: influence without authority",
          xp: 90,
          chunks: [
            {
              title: "Glue work, and being measured by others' output",
              md: `Read *The Staff Engineer's Path* (Tanya Reilly) and Will Larson's *Staff Engineer* (plus staffeng.com stories) — one chapter/week with a written **"how does this apply at Cloud Direct"** note.

The mindset shifts these books force:

- **Influence without authority** — you don't get to *tell* other teams; you persuade with writing, design, and credibility earned from the last three years.
- **"Being glue"** — the coordination, unblocking, and onboarding work that's invisible in a commit graph but is the actual job. Reilly's point: if it's necessary and nobody's measured on it, and you keep doing it, make sure it's *recognized* — otherwise you're doing Staff work at Senior credit.
- **Choosing what NOT to do** — Staff impact is as much about the initiatives you decline as the ones you drive.`,
              video: {
                youtubeId: "KClAPipnKqw",
                title: "Tanya Reilly — Technical Leadership and Glue Work (LeadDev)"
              }
            }
          ],
          quiz: [
            {
              q: "Reilly's 'being glue' warns that…",
              options: [
                "You should never do coordination work",
                "Essential-but-invisible work (unblocking, onboarding, coordination) is real Staff-level contribution, but if it's unrecognized you end up doing senior work at junior credit — so make it visible or redistribute it",
                "Glue work is beneath senior engineers",
                "Only managers should do glue work"
              ],
              answer: 1,
              explain:
                "The trap isn't doing glue work — it's doing it invisibly and being evaluated as if you'd been coding. Staff+ requires making that impact legible, which is why this year is so writing-heavy."
            }
          ],
          exercise: {
            task: `Read both books at one chapter/week with 'applies at Cloud Direct' notes. Identify the glue work you already do invisibly and write one paragraph on how to make it legible (or hand it off). This feeds your promotion narrative.`,
            timeboxMin: 120
          }
        },
        {
          id: "y4-5",
          title: "Threat modeling: STRIDE on the agent surface",
          xp: 90,
          chunks: [
            {
              title: "You own the auth-middleware threat model",
              md: `Read selected chapters of *Threat Modeling: Designing for Security* (Shostack), then **run a real STRIDE session** on two surfaces: **ChatAPI's agent-action surface** and the **auth middleware**.

STRIDE per component/data-flow: **S**poofing, **T**ampering, **R**epudiation, **I**nformation disclosure, **D**enial of service, **E**levation of privilege. For the agent surface, the sharp ones:

- **Spoofing / Elevation** — can injected content make the agent act as a more-privileged principal? (Your on-behalf-of + tool allow-listing is the control.)
- **Tampering / Information disclosure** — indirect injection via retrieved ticket content exfiltrating data across tenants.
- **Repudiation** — is every destructive agent action attributable and logged with correlation?

"You own the threat model for the auth middleware and the permission taxonomy" is the **Principal bar** — write **v1 of that document this year**. It's the natural sequel to the Year 2 threat-model memo and the Year 3 guardrail spec.`
            }
          ],
          quiz: [
            {
              q: "In STRIDE on ChatAPI, indirect prompt injection via a malicious ticket body maps primarily to which categories?",
              options: [
                "Denial of Service only",
                "Tampering and Information Disclosure (and potentially Elevation) — attacker-controlled content alters agent behavior and can exfiltrate or cross-tenant-leak data",
                "Repudiation only",
                "None; injection isn't a STRIDE concern"
              ],
              answer: 1,
              explain:
                "The injected content tampers with the agent's intended behavior and can drive information disclosure; if it can reach privileged tools, elevation too. STRIDE gives the shared vocabulary to enumerate and assign controls systematically."
            }
          ],
          exercise: {
            task: `Run STRIDE sessions on both surfaces (data-flow diagrams first). Write v1 of the auth-middleware + permission-taxonomy threat model you'll own at Principal, and the ChatAPI agent-surface threat model. These are the year's flagship security artifacts.`,
            timeboxMin: 240
          }
        },
        {
          id: "y4-6",
          title: "The writing habit + the cert pair",
          xp: 90,
          chunks: [
            {
              title: "One substantial written artifact per month",
              md: `**Staff+ is a writing job.** Commit to **one substantial written artifact per month**: RFCs, one-pagers, incident reviews. Writing is how influence scales past the people in the room — a good RFC persuades teams you'll never meet in synchronous time. The skill compounds: your Years 1–3 memos were practice; this year makes it a discipline.

**The cert pair:**

- **AZ-400 (DevOps Engineer Expert)** in H1 — requires AZ-204 (you have it), 8–10 weeks. It maps directly to **Initiative 1** (release loops, canary, rollback), so prep and initiative reinforce each other.
- **AI-102 (Azure AI Engineer Associate)** in H2 — 6–8 weeks, given ChatAPI.

If time forces a choice: **AZ-400 first** (it maps to the shared-library initiative). Renewals are free yearly assessments — calendar them.

## The Staff milestone

At least one **cross-repo initiative shipped end to end** with written RFC, rollout, and retrospective; you decide (or your recommendation decides) new-service-vs-extend questions; **engineers outside your team seek your review**; at least **one junior mentored** with visible improvement. Maintenance continues — two DSA/week, weekly dojo, type-challenges — and by now they should feel like warmups. If they don't, that's checkpoint data.`,
              video: {
                youtubeId: "QfzVCLP7JBo",
                title: "The Staff Engineer's Path — Tanya Reilly in conversation (LeadDev Bookmarked)"
              }
            }
          ],
          quiz: [
            {
              q: "Why does the plan schedule AZ-400 before AI-102 if a choice is forced?",
              options: [
                "AI-102 is harder",
                "AZ-400 (DevOps) maps directly onto Initiative 1's release-loop/canary/rollback work, so prep and the flagship initiative reinforce each other",
                "AI-102 has no business relevance",
                "AZ-400 expires sooner"
              ],
              answer: 1,
              explain:
                "Sequencing certs to reinforce active work is the meta-lesson: the exam becomes documentation of skills you're building on the job anyway, not separate overhead."
            },
            {
              q: "What's the clearest signal you've crossed the Staff bar?",
              options: [
                "You write more code than anyone",
                "Engineers OUTSIDE your immediate team seek your review, and at least one cross-repo initiative shipped with RFC + rollout + retro — your influence extends past code you personally touch",
                "You hold the most certs",
                "You attend the most meetings"
              ],
              answer: 1,
              explain:
                "Staff is measured by others' output and reach of influence. Cross-team review demand plus a shipped, documented cross-repo initiative is that reach made concrete."
            }
          ],
          exercise: {
            task: `Start the monthly-artifact habit (log each one). Book AZ-400 for H1, AI-102 for H2. Write the Year 4 Staff-milestone gate review: which initiative shipped end to end, cross-team review evidence, the junior you mentored and their measurable improvement.`,
            timeboxMin: 90
          }
        }
      ]
    }
  ]
};
