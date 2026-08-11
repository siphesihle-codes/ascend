export interface Video {
  /** YouTube video id, e.g. "R-z2Hv-7nxk" */
  youtubeId: string;
  title: string;
}

export interface QuizQ {
  q: string;
  options: string[];
  /** index into options */
  answer: number;
  explain: string;
}

export interface Exercise {
  task: string;
  /** unaided timebox in minutes (Unaided-First Protocol) */
  timeboxMin: number;
}

export interface Chunk {
  title: string;
  /** lightweight markdown: ##, **bold**, *em*, `code`, ``` blocks, - lists, [t](url) */
  md: string;
  video?: Video;
}

export interface Lesson {
  id: string;
  title: string;
  xp: number;
  chunks: Chunk[];
  quiz: QuizQ[];
  exercise?: Exercise;
}

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  order: number;
  title: string;
  tagline: string;
  level: string;
  /** accent color for the course card */
  accent: string;
  modules: Module[];
}

/* ---------- progress / persistence ---------- */

export interface SrsCard {
  /** `${lessonId}::${quizIndex}` */
  id: string;
  lessonId: string;
  quizIndex: number;
  /** Leitner box 1..5 */
  box: number;
  /** epoch ms when due */
  due: number;
}

export interface Streak {
  count: number;
  /** yyyy-mm-dd of last active day */
  lastDay: string;
}

export interface Progress {
  xp: number;
  completed: Record<string, string>; // lessonId -> ISO date
  streak: Streak;
  srs: Record<string, SrsCard>;
  firstTryRight: number;
  firstTryWrong: number;
}

export interface Rank {
  name: string;
  minXp: number;
}
