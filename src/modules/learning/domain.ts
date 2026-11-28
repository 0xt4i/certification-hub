export type TheoryLesson = {
  id: string;
  title: string;
  durationMinutes: number;
  objective: string;
  relatedLabIds: string[];
};

export type TheoryModule = {
  id: string;
  title: string;
  summary: string;
  lessons: TheoryLesson[];
};

export function getLessonNote(notes: Record<string, string>, lessonId: string) {
  return Object.hasOwn(notes, lessonId) ? notes[lessonId] : "";
}
