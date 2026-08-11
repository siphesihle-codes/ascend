import { useMemo, useState } from "react";
import type { Course, Progress, QuizQ } from "../types";
import { dueCards } from "../store";
import { Markdown } from "../markdown";

interface Props {
  courses: Course[];
  progress: Progress;
  onBack: () => void;
  onResult: (cardId: string, correct: boolean) => void;
}

interface ReviewItem {
  cardId: string;
  lessonTitle: string;
  q: QuizQ;
}

export function Review({ courses, progress, onBack, onResult }: Props) {
  const items = useMemo<ReviewItem[]>(() => {
    const lessonMap = new Map<string, { title: string; quiz: QuizQ[] }>();
    for (const c of courses)
      for (const m of c.modules)
        for (const l of m.lessons) lessonMap.set(l.id, { title: l.title, quiz: l.quiz });
    return dueCards(progress)
      .map((card) => {
        const l = lessonMap.get(card.lessonId);
        if (!l || !l.quiz[card.quizIndex]) return null;
        return { cardId: card.id, lessonTitle: l.title, q: l.quiz[card.quizIndex] };
      })
      .filter((x): x is ReviewItem => x !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // snapshot at mount so answering doesn't reshuffle the deck

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [rightCount, setRightCount] = useState(0);

  if (items.length === 0 || idx >= items.length) {
    return (
      <div>
        <div className="crumb">
          <span onClick={onBack}>← Dashboard</span>
        </div>
        <div className="review-empty">
          <div className="big">🧠</div>
          {items.length === 0 ? (
            <p>Nothing due for review. Complete lessons and misses will resurface here on a Leitner schedule (1 → 3 → 7 → 14 → 30 days).</p>
          ) : (
            <p>
              Review done — {rightCount}/{items.length} correct. Missed cards come back tomorrow;
              correct ones move up a box.
            </p>
          )}
          <button className="primary" onClick={onBack}>
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const item = items[idx];
  const q = item.q;
  const isCorrect = submitted && selected === q.answer;

  function submit() {
    if (selected === null) return;
    setSubmitted(true);
    const ok = selected === q.answer;
    if (ok) setRightCount(rightCount + 1);
    onResult(item.cardId, ok);
  }

  function next() {
    setIdx(idx + 1);
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div>
      <div className="crumb">
        <span onClick={onBack}>← Dashboard</span>
      </div>
      <div className="chunk">
        <div className="quiz">
          <div className="quiz-progress">
            Review {idx + 1} of {items.length} · from “{item.lessonTitle}”
          </div>
          <div className="qtext">{q.q}</div>
          {q.options.map((opt, i) => {
            let cls = "option";
            if (submitted && i === q.answer) cls += " correct";
            else if (submitted && i === selected && i !== q.answer) cls += " wrong";
            else if (!submitted && i === selected) cls += " selected";
            return (
              <button key={i} className={cls} onClick={() => !submitted && setSelected(i)}>
                {opt}
              </button>
            );
          })}
          {submitted && (
            <div className="explain">
              <Markdown
                md={(isCorrect ? "**Correct.** " : "**Not quite.** ") + q.explain}
              />
            </div>
          )}
          <div className="nav-row">
            <span />
            {!submitted ? (
              <button className="primary" onClick={submit} disabled={selected === null}>
                Submit
              </button>
            ) : (
              <button className="primary" onClick={next}>
                {idx + 1 >= items.length ? "Finish review" : "Next card"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
