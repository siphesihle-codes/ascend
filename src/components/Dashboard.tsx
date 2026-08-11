import type { CSSProperties } from "react";
import type { Course, Progress } from "../types";
import { rankFor, dueCards, RANKS } from "../store";

interface Props {
  courses: Course[];
  progress: Progress;
  onOpenCourse: (courseId: string) => void;
  onOpenReview: () => void;
  onReset: () => void;
}

function courseStats(c: Course, p: Progress) {
  let total = 0;
  let done = 0;
  for (const m of c.modules)
    for (const l of m.lessons) {
      total++;
      if (p.completed[l.id]) done++;
    }
  return { total, done, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function Dashboard({ courses, progress, onOpenCourse, onOpenReview, onReset }: Props) {
  const { rank, next, pct } = rankFor(progress.xp);
  const due = dueCards(progress).length;
  const answered = progress.firstTryRight + progress.firstTryWrong;
  const unaidedPct = answered === 0 ? 0 : Math.round((progress.firstTryRight / answered) * 100);

  return (
    <div>
      <div className="rankbar">
        <div className="row">
          <span className="current">{rank.name}</span>
          <span>
            {progress.xp} XP{next ? ` · ${next.minXp - progress.xp} to ${next.name}` : " · max rank"}
          </span>
        </div>
        <div className="bar">
          <div className="fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          <span>
            Path: {RANKS.map((r) => r.name).join(" → ")}
          </span>
          {answered > 0 && <span>First-try accuracy: {unaidedPct}%</span>}
        </div>
      </div>

      {due > 0 && (
        <div
          className="complete-banner"
          style={{ cursor: "pointer", borderColor: "var(--purple)", color: "var(--purple)" }}
          onClick={onOpenReview}
        >
          🧠 {due} concept{due === 1 ? "" : "s"} due for review — spaced repetition keeps mastery
          permanent. Start review →
        </div>
      )}

      <div className="section-title">Your 5-year path</div>
      <div className="grid">
        {courses.map((c) => {
          const s = courseStats(c, progress);
          return (
            <div
              key={c.id}
              className="card"
              style={{ "--accent": c.accent } as CSSProperties}
              onClick={() => onOpenCourse(c.id)}
            >
              <div className="level">{c.level}</div>
              <h3>{c.title}</h3>
              <p>{c.tagline}</p>
              <div className="bar">
                <div
                  className="fill"
                  style={{ width: `${s.pct}%`, background: c.accent }}
                />
              </div>
              <div className="meta">
                <span>
                  {s.done}/{s.total} lessons
                </span>
                <span>{s.pct}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="footer-note">
        Built on the Unaided-First Protocol: attempt alone → hypothesize → only then consult AI as
        a reviewer → postmortem.{" "}
        <span
          className="danger"
          style={{ cursor: "pointer" }}
          onClick={() => {
            if (confirm("Reset ALL progress? This cannot be undone.")) onReset();
          }}
        >
          Reset progress
        </span>
      </div>
    </div>
  );
}
