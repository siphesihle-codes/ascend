import type { Course } from "../types";

export const year5: Course = {
  id: "year5",
  order: 5,
  title: "Year 5 — Principal Scope",
  tagline:
    "The platform's technical direction is partly yours, and it would be visibly worse without you. Architecture vision, standards-as-defaults, agent safety as policy, and teaching in public.",
  level: "Staff → Principal",
  accent: "#f85149",
  modules: [
    {
      id: "y5q1",
      title: "Principal Scope",
      subtitle: "Judged on whether your documents change what other people build",
      lessons: [
        {
          id: "y5-1",
          title: "Author the platform architecture vision",
          xp: 100,
          chunks: [
            {
              title: "The document that changes what others build",
              md: `Write the **platform architecture vision** — the target state for:

- **Service topology** — how services should be decomposed and owned; the new-service-vs-extend decision rule made explicit.
- **The auth model** — the consolidated, correct identity architecture (your threat model, promoted to target state).
- **Data-store selection rules** — when Cosmos, when SQL, with the RU/partition reasoning you've done yearly as the decision framework.
- **The AI-agent safety posture** — guardrails, evals-as-gates, on-behalf-of everywhere.
- **The paydown sequence for remaining debt** — framework spread, Redux remnants, shared-library health.

Then the Principal act: **socialize it, get real buy-in, and land the first two steps.** The bar is unambiguous — *Principal is judged on whether this document changes what other people build.* A vision nobody adopts is a Senior essay; a vision that redirects the roadmap is Principal impact.`
            }
          ],
          quiz: [
            {
              q: "By what standard is the architecture vision judged at Principal level?",
              options: [
                "Its length and technical depth",
                "Whether it actually changes what other people build — adoption and redirected roadmap, not eloquence",
                "How many diagrams it contains",
                "Whether leadership approves it"
              ],
              answer: 1,
              explain:
                "Principal impact is measured in other people's changed behavior. The same document unadopted is a Senior-level essay; the difference is buy-in and landed steps — which is why socialization is part of the work, not after it."
            }
          ],
          exercise: {
            task: `Draft the platform architecture vision (all five sections), socialize it with the relevant leads and teams, incorporate feedback, and land the first two concrete steps. Track adoption explicitly — that's the evidence.`,
            timeboxMin: 300
          }
        },
        {
          id: "y5-2",
          title: "Standards as defaults, not documents",
          xp: 100,
          chunks: [
            {
              title: "Tribal knowledge becomes enforced defaults",
              md: `The Principal move on standards: stop writing documents people should follow and start shipping **defaults they get for free**.

- A **canonical Function template** — middleware order, DI conventions, error contract — enforced via a **template repo** and a **PR checklist**, so a new service is correct by construction, not by remembering the wiki.
- **Query-key and service-hook conventions** on the front end, encoded in shared hooks/lint rules rather than prose.
- The **agent-action guardrail policy** for ChatAPI as enforced policy — allow-lists and confirmation gates in code, not guidelines.

The shift: from "here's how we do it" (a document that decays) to "you can't easily do it wrong" (a default that persists). This is how the last five years of your judgment outlives your attention — the highest-leverage form of influence there is.`
            }
          ],
          quiz: [
            {
              q: "Why is a template repo + PR checklist superior to a well-written standards wiki page?",
              options: [
                "Wikis are hard to edit",
                "Defaults enforced in tooling make the correct path the path of least resistance — new services are correct by construction, whereas documents rely on memory and decay as people move on",
                "Template repos are faster to clone",
                "Checklists are legally required"
              ],
              answer: 1,
              explain:
                "Documents require continuous human effort to stay followed; enforced defaults require effort to VIOLATE. Encoding judgment into scaffolding is how it survives turnover and scale — Principal leverage."
            }
          ],
          exercise: {
            task: `Convert one standard into an enforced default: build the canonical Function template repo (middleware order, DI, error contract) with a PR checklist, or encode the query-key conventions as shared hooks + lint rules. Ship it and get one new/existing service onto it.`,
            timeboxMin: 240
          }
        },
        {
          id: "y5-3",
          title: "ChatAPI at principal level: evals gate releases",
          xp: 100,
          chunks: [
            {
              title: "You can tell a customer exactly what the agent can and cannot do",
              md: `The agent domain reaches its principal form:

- **Eval suites gate releases** — the Year 3 harness, matured, is now a CI gate: a capability doesn't ship if it regresses the evals (including the adversarial injection cases). Quality is enforced, not hoped for.
- **Destructive-action guardrails are policy, not habit** — encoded, tested, and non-bypassable, not a convention a rushed PR can skip.
- **The trust explanation exists** — you can sit across from a customer-facing stakeholder and explain **exactly what the agent can and cannot do to their tenant, and why that boundary is trustworthy** — grounded in on-behalf-of identity, tool allow-listing, confirmation gates, and the eval evidence. That sentence — being able to say precisely where the boundary is and defend it — *is* the principal-level competence for this domain.`
            }
          ],
          quiz: [
            {
              q: "What's the principal-level competence for the ChatAPI domain?",
              options: [
                "Writing the most agent code",
                "Being able to tell a customer-facing stakeholder EXACTLY what the agent can and cannot do to their tenant and why that boundary is trustworthy — backed by enforced guardrails and eval gates",
                "Using the newest model",
                "Making the agent as autonomous as possible"
              ],
              answer: 1,
              explain:
                "Trustworthiness you can articulate and defend — not capability for its own sake. The boundary is only credible because it's enforced (guardrails as policy) and evidenced (evals as release gates), which is the whole point of the safety architecture."
            }
          ],
          exercise: {
            task: `Promote the eval harness to a release gate in CI (adversarial cases included), encode the destructive-action guardrails as non-bypassable policy with tests, and write the one-page 'what the agent can and cannot do to your tenant' trust document for stakeholders. Defend it in a real conversation.`,
            timeboxMin: 240
          }
        },
        {
          id: "y5-4",
          title: "Incidents, mentoring, and teaching in public",
          xp: 100,
          chunks: [
            {
              title: "The strongest test that understanding is unaided",
              md: `- **Incidents**: you run the serious incident reviews — the calm, blameless, root-cause-and-prevention kind your Year 3 review rehearsed.
- **Mentoring**: you're deliberately growing **at least two engineers**, with their growth plans existing **in writing** (mentoring at intent, not accident).
- **External surface** — what differentiates Principal at a mid-size company: **two or three conference/meetup talks or substantive blog posts** drawn from real work — the expression-tree query builder, multi-issuer JWT validation pitfalls, agent guardrails in a CSP context. **Teaching publicly is the strongest test that understanding is unaided** — you cannot fake a talk under questions, which is why the whole program's teach-test axis culminates here.

## Reading (permanent)

- *A Philosophy of Software Design* (Ousterhout) — reread annually from Year 3.
- Kleppmann — reread.
- The then-current agent-engineering canon — budget a **quarterly half-day** to re-survey it, since this field moves fastest.

## Certs

None required — certs stop signaling at this level. Add one only for a real business need (e.g. SC-100 Cybersecurity Architect if you formally own security).`,
              video: {
                youtubeId: "5cr2Yn_MrKg",
                title: "Tanya Reilly — Being Glue (athenahealth Tech Talk)"
              }
            }
          ],
          quiz: [
            {
              q: "Why is giving a public talk called 'the strongest test that understanding is unaided'?",
              options: [
                "Talks are recorded for HR",
                "You can't fake a talk under live questioning — deep, self-generated understanding is the only thing that survives Q&A, making it the ultimate version of the program's teach-test",
                "Conferences pay well",
                "It's required for Principal at every company"
              ],
              answer: 1,
              explain:
                "The teach-test appears at every checkpoint precisely because explaining-under-questioning is uncheatable. A public talk is that test at maximum stakes — the capstone of five years of unaided-first practice."
            },
            {
              q: "What's the correct stance on certifications at Principal level?",
              options: [
                "Collect as many Expert certs as possible",
                "Certs stop signaling here — add one only if a specific business need appears (e.g. SC-100 if you formally own security); otherwise skip",
                "Certs are mandatory for promotion",
                "Renew all prior certs regardless"
              ],
              answer: 1,
              explain:
                "Below Senior, certs create structure and signal. At Principal, your artifacts and influence signal far louder; a new cert only earns its time if it maps to a concrete responsibility you're taking on."
            }
          ],
          exercise: {
            task: `Draft one conference talk or substantive blog post from your real work (expression-tree builder, JWT pitfalls, or agent guardrails) and submit/publish it. Write growth plans for two engineers you're mentoring. Schedule the quarterly agent-canon re-survey.`,
            timeboxMin: 240
          }
        },
        {
          id: "y5-5",
          title: "The Principal bar: the five proofs",
          xp: 100,
          chunks: [
            {
              title: "What you can now do, from memory",
              md: `The Year 5 milestone — the Principal bar — is five concrete, testable capabilities. Score yourself against each:

1. **You own the threat model for auth and permissions** — it's your document, kept current, the reference others cite.
2. **You can model a new aggregate correctly first try and predict its RU/latency/cost** — the yearly Cosmos exercise, now reflexive at principal fidelity.
3. **You can change a shared library and roll it through all consumers safely** — Initiative 1, now a repeatable capability, not a one-time feat.
4. **You set and enforce the standards** — as defaults in tooling, not documents.
5. **You can trace any user action from React click to Cosmos write from memory** — the whole stack, held in one head, unaided.

Every one of these traces back to a hand-build, a kata, a debugging session, or an artifact from the previous years. Nothing here was memorized; it was earned unaided. That's the entire thesis: **undeniable competence, because you built the understanding yourself.**

## The open assumption to close

The ChatAPI repo was un-surveyed at planning time — assumed to use function-calling against existing Function APIs, inheriting the caller's B2C identity. **If it instead runs with elevated service credentials, the AI-safety work becomes more important and the STRIDE session should have moved earlier.** Confirm this early; it's the one thing that can reshuffle the Year 3–5 sequence.`
            }
          ],
          quiz: [
            {
              q: "The plan flags one open assumption that could reshuffle the AI-safety timeline. What is it?",
              options: [
                "Whether Cosmos stays the primary datastore",
                "Whether ChatAPI inherits the caller's B2C identity (assumed) or runs with elevated service credentials — the latter raises the safety stakes and pulls the STRIDE work earlier",
                "Whether the team adopts .NET 10",
                "Whether AZ-305 requires AZ-104"
              ],
              answer: 1,
              explain:
                "If the agent runs as an elevated service principal rather than on-behalf-of the user, a prompt injection's blast radius is the service's rights, not the user's — a categorically worse threat model that demands earlier, deeper safety work. Confirm the identity model first."
            },
            {
              q: "What single sentence captures the program's thesis across all five years?",
              options: [
                "Collect certifications efficiently",
                "Undeniable competence, because you built the understanding yourself — unaided-first practice turned into scope and influence",
                "Ship features faster with AI",
                "Memorize the platform's architecture"
              ],
              answer: 1,
              explain:
                "Every Principal-bar capability traces to something you did unaided. AI was the lever, never the crutch — and that's precisely why the competence is undeniable and the influence is real."
            }
          ],
          exercise: {
            task: `Final gate: score all five Principal-bar proofs honestly with evidence, and close the open assumption by confirming ChatAPI's actual identity model. Then do the ultimate teach-test — trace a full user action (React click → Cosmos write) end to end, from memory, recorded. If any hop is fuzzy, that's your next quarter.`,
            timeboxMin: 120
          }
        }
      ]
    }
  ]
};
