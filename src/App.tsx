import { useState } from "react";
import type { ReactNode } from "react";
import type { Course, Lesson, Progress } from "./types";
import { COURSES } from "./data";
import {
  load,
  save,
  completeLesson,
  recordQuizResult,
  reviewCard,
  dueCards,
  resetAll
} from "./store";
import { Dashboard } from "./components/Dashboard";
import { CourseView, unlockedLessons } from "./components/CourseView";
import { LessonView } from "./components/LessonView";
import { Review } from "./components/Review";

type Route =
  | { view: "dash" }
  | { view: "course"; courseId: string }
  | { view: "lesson"; courseId: string; lessonId: string }
  | { view: "review" };

function findLesson(course: Course, lessonId: string): Lesson | null {
  for (const m of course.modules)
    for (const l of m.lessons) if (l.id === lessonId) return l;
  return null;
}

function nextLessonId(course: Course, lessonId: string): string | null {
  const flat: Lesson[] = course.modules.flatMap((m) => m.lessons);
  const i = flat.findIndex((l) => l.id === lessonId);
  return i >= 0 && i + 1 < flat.length ? flat[i + 1].id : null;
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => load());
  const [route, setRoute] = useState<Route>({ view: "dash" });

  function update(p: Progress) {
    save(p);
    setProgress(p);
  }

  const due = dueCards(progress).length;

  let body: ReactNode = null;

  if (route.view === "dash") {
    body = (
      <Dashboard
        courses={COURSES}
        progress={progress}
        onOpenCourse={(courseId) => setRoute({ view: "course", courseId })}
        onOpenReview={() => setRoute({ view: "review" })}
        onReset={() => setProgress(resetAll())}
      />
    );
  } else if (route.view === "course") {
    const course = COURSES.find((c) => c.id === route.courseId);
    if (course) {
      body = (
        <CourseView
          course={course}
          progress={progress}
          onBack={() => setRoute({ view: "dash" })}
          onOpenLesson={(lessonId) =>
            setRoute({ view: "lesson", courseId: course.id, lessonId })
          }
        />
      );
    }
  } else if (route.view === "lesson") {
    const course = COURSES.find((c) => c.id === route.courseId);
    const lesson = course ? findLesson(course, route.lessonId) : null;
    if (course && lesson) {
      const nid = nextLessonId(course, lesson.id);
      const unlockedAfter = nid
        ? unlockedLessons(course, completeLesson(progress, lesson.id, 0)).has(nid)
        : false;
      body = (
        <LessonView
          key={lesson.id}
          course={course}
          lesson={lesson}
          progress={progress}
          onBack={() => setRoute({ view: "course", courseId: course.id })}
          onQuizAnswer={(lessonId, qi, ok) =>
            update(recordQuizResult(progress, lessonId, qi, ok))
          }
          onComplete={(l) => update(completeLesson(progress, l.id, l.xp))}
          onNextLesson={
            nid && unlockedAfter
              ? () => setRoute({ view: "lesson", courseId: course.id, lessonId: nid })
              : null
          }
        />
      );
    }
  } else if (route.view === "review") {
    body = (
      <Review
        courses={COURSES}
        progress={progress}
        onBack={() => setRoute({ view: "dash" })}
        onResult={(cardId, ok) => update(reviewCard(progress, cardId, ok))}
      />
    );
  }

  return (
    <div className="app">
      <div className="topbar">
        <div className="logo" onClick={() => setRoute({ view: "dash" })}>
          <span className="mark">▲</span> ASCEND
        </div>
        <div className="spacer" />
        <div className="pill">
          <span className="num">{progress.xp}</span> XP
        </div>
        <div className="pill streak">
          🔥 <span className="num">{progress.streak.count}</span> day
          {progress.streak.count === 1 ? "" : "s"}
        </div>
        <div
          className={`pill review ${due > 0 ? "due" : ""}`}
          onClick={() => setRoute({ view: "review" })}
        >
          🧠 <span className="num">{due}</span> due
        </div>
      </div>
      {body}
    </div>
  );
}
