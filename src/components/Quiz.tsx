import { useState } from "react";
import type { QuizQ } from "../types";
import { Markdown } from "../markdown";

interface Props {
  questions: QuizQ[];
  /** called once per question with whether the FIRST submission was correct */
  onAnswer: (quizIndex: number, firstTryCorrect: boolean) => void;
  onFinished: () => void;
  heading?: string;
}

export function Quiz({ questions, onAnswer, onFinished, heading }: Props) {
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [correctSoFar, setCorrectSoFar] = useState(0);

  const q = questions[qi];
  const isCorrect = submitted && selected === q.answer;

  function submit() {
    if (selected === null) return;
    const first = attempts === 0;
    setSubmitted(true);
    setAttempts(attempts + 1);
    if (first) {
      onAnswer(qi, selected === q.answer);
      if (selected === q.answer) setCorrectSoFar(correctSoFar + 1);
    }
  }

  function next() {
    if (qi + 1 >= questions.length) {
      onFinished();
      return;
    }
    setQi(qi + 1);
    setSelected(null);
    setSubmitted(false);
    setAttempts(0);
  }

  function retry() {
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div className="quiz">
      <div className="quiz-progress">
        {heading ?? "Checkpoint"} — question {qi + 1} of {questions.length}
        {correctSoFar > 0 && ` · ${correctSoFar} right first try`}
      </div>
      <div className="qtext">{q.q}</div>
      {q.options.map((opt, i) => {
        let cls = "option";
        if (submitted && i === q.answer) cls += " correct";
        else if (submitted && i === selected && i !== q.answer) cls += " wrong";
        else if (!submitted && i === selected) cls += " selected";
        return (
          <button
            key={i}
            className={cls}
            onClick={() => !submitted && setSelected(i)}
          >
            {opt}
          </button>
        );
      })}
      {submitted && (
        <div className="explain">
          <Markdown md={(isCorrect ? "**Correct.** " : "**Not quite.** ") + q.explain} />
        </div>
      )}
      <div className="nav-row">
        <span />
        {!submitted && (
          <button className="primary" onClick={submit} disabled={selected === null}>
            Submit
          </button>
        )}
        {submitted && !isCorrect && (
          <button onClick={retry}>Try again</button>
        )}
        {submitted && isCorrect && (
          <button className="primary" onClick={next}>
            {qi + 1 >= questions.length ? "Finish" : "Next question"}
          </button>
        )}
      </div>
    </div>
  );
}
