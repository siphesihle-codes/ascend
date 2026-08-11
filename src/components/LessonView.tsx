import { useState } from "react";
import type { Course, Lesson, Progress } from "../types";
import { Markdown } from "../markdown";
import { Video } from "./Video";
import { Quiz } from "./Quiz";

interface Props {
  course: Course;
  lesson: Lesson;
  progress: Progress;
  onBack: () => void;
  onQuizAnswer: (lessonId: string, quizIndex: number, firstTryCorrect: boolean) => void;
  onComplete: (lesson: Lesson) => void;
  onNextLesson: (() => void) | null;
}

type Stage = "chunks" | "quiz" | "exercise" | "done";

export function LessonView({
  course,
  lesson,
  progress,
  onBack,
  onQuizAnswer,
  onComplete,
  onNextLesson
}: Props) {
  const [chunkIdx, setChunkIdx] = useState(0);
  const alreadyDone = Boolean(progress.completed[lesson.id]);
  const [stage, setStage] = useState<Stage>("chunks");

  const chunks = lesson.chunks;
  const hasQuiz = lesson.quiz.length > 0;
  const hasExercise = Boolean(lesson.exercise);

  function afterChunks() {
    if (hasQuiz) setStage("quiz");
    else if (hasExercise) setStage("exercise");
    else finish();
  }

  function afterQuiz() {
    if (hasExercise) setStage("exercise");
    else finish();
  }

  function finish() {
    if (!alreadyDone) onComplete(lesson);
    setStage("done");
  }

  return (
    <div>
      <div className="crumb">
        <span onClick={onBack}>← {course.title}</span>
      </div>
      <div className="lesson-head">
        <h2>{lesson.title}</h2>
      </div>

      <div className="progress-dots">
        {chunks.map((_, i) => (
          <div
            key={i}
            className={`dot ${
              stage !== "chunks" || i < chunkIdx ? "done" : i === chunkIdx ? "active" : ""
            }`}
          />
        ))}
        {hasQuiz && (
          <div
            className={`dot ${
              stage === "exercise" || stage === "done"
                ? "done"
                : stage === "quiz"
                  ? "active"
                  : ""
            }`}
            title="quiz"
          />
        )}
        {hasExercise && (
          <div
            className={`dot ${stage === "done" ? "done" : stage === "exercise" ? "active" : ""}`}
            title="exercise"
          />
        )}
      </div>

      {stage === "chunks" && (
        <div className="chunk">
          <h3>{chunks[chunkIdx].title}</h3>
          <Markdown md={chunks[chunkIdx].md} />
          {chunks[chunkIdx].video && <Video video={chunks[chunkIdx].video!} />}
          <div className="nav-row">
            <button onClick={() => setChunkIdx(Math.max(0, chunkIdx - 1))} disabled={chunkIdx === 0}>
              ← Previous
            </button>
            {chunkIdx < chunks.length - 1 ? (
              <button className="primary" onClick={() => setChunkIdx(chunkIdx + 1)}>
                Continue →
              </button>
            ) : (
              <button className="primary" onClick={afterChunks}>
                {hasQuiz ? "Take the checkpoint →" : hasExercise ? "See the exercise →" : "Complete lesson ✓"}
              </button>
            )}
          </div>
        </div>
      )}

      {stage === "quiz" && (
        <div className="chunk">
          <Quiz
            questions={lesson.quiz}
            onAnswer={(qi, ok) => onQuizAnswer(lesson.id, qi, ok)}
            onFinished={afterQuiz}
          />
        </div>
      )}

      {stage === "exercise" && lesson.exercise && (
        <div>
          <div className="exercise">
            <div className="tag">Unaided exercise — do this before moving on</div>
            <Markdown md={lesson.exercise.task} />
            <div className="timebox">
              ⏱ Timebox: <strong>{lesson.exercise.timeboxMin} minutes unaided.</strong> No AI, no
              Copilot, no solution-searching. If stuck at the timebox: write your best hypothesis
              for *why* you're stuck, then consult AI as a reviewer ("here is my attempt and
              reasoning — critique it"), never as a solver. Close with a 3-sentence postmortem in
              your log.
            </div>
          </div>
          <div className="nav-row">
            <span />
            <button className="primary" onClick={finish}>
              I did the work — complete lesson ✓
            </button>
          </div>
        </div>
      )}

      {stage === "done" && (
        <div>
          <div className="complete-banner">
            ✓ Lesson complete{alreadyDone ? "" : ` — +${lesson.xp} XP`}
          </div>
          <div className="nav-row">
            <button onClick={onBack}>Back to course</button>
            {onNextLesson && (
              <button className="primary" onClick={onNextLesson}>
                Next lesson →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
