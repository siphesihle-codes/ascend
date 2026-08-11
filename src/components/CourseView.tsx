import type { Course, Progress, Lesson } from "../types";

interface Props {
  course: Course;
  progress: Progress;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

/** a lesson is unlocked if every prior lesson in the course is completed */
export function unlockedLessons(course: Course, progress: Progress): Set<string> {
  const unlocked = new Set<string>();
  let priorDone = true;
  for (const m of course.modules) {
    for (const l of m.lessons) {
      if (priorDone) unlocked.add(l.id);
      priorDone = priorDone && Boolean(progress.completed[l.id]);
    }
  }
  return unlocked;
}

export function CourseView({ course, progress, onBack, onOpenLesson }: Props) {
  const unlocked = unlockedLessons(course, progress);

  function row(l: Lesson) {
    const done = Boolean(progress.completed[l.id]);
    const isUnlocked = unlocked.has(l.id);
    return (
      <div
        key={l.id}
        className={`lesson-row ${isUnlocked ? "" : "locked"}`}
        onClick={() => isUnlocked && onOpenLesson(l.id)}
      >
        <span className={`status ${done ? "done" : ""}`}>
          {done ? "✓" : isUnlocked ? "○" : "🔒"}
        </span>
        <span className="title">{l.title}</span>
        <span className="xp">+{l.xp} XP</span>
      </div>
    );
  }

  return (
    <div>
      <div className="crumb">
        <span onClick={onBack}>← Dashboard</span>
      </div>
      <div className="course-head">
        <div className="level" style={{ color: course.accent }}>
          {course.level}
        </div>
        <h2>{course.title}</h2>
        <p>{course.tagline}</p>
      </div>
      {course.modules.map((m) => (
        <div className="module" key={m.id}>
          <h3>{m.title}</h3>
          <div className="sub">{m.subtitle}</div>
          {m.lessons.map(row)}
        </div>
      ))}
    </div>
  );
}
