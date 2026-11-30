export type TheoryLesson = {
  id: string;
  title: string;
  durationMinutes: number;
  objective: string;
  relatedLabIds: string[];
  topicId?: string;
};

type TheoryTopic = { id: string; title: string };

export type TheoryModule = {
  id: string;
  title: string;
  summary: string;
  topics?: TheoryTopic[];
  lessons: TheoryLesson[];
};

export function groupModuleLessons({ lessons, topics = [] }: TheoryModule) {
  const groups = new Map<string, { id: string; title: string; lessons: TheoryLesson[] }>();
  for (const topic of topics) groups.set(topic.id, { ...topic, lessons: [] });
  const ungrouped = { id: "", title: topics.length ? "Bài khác" : "", lessons: [] as TheoryLesson[] };
  for (const lesson of lessons) {
    const group = groups.get(lesson.topicId ?? "") ?? ungrouped;
    group.lessons.push(lesson);
  }
  return [...groups.values(), ungrouped].filter((group) => group.lessons.length);
}

export function getLessonNote(notes: Record<string, string>, lessonId: string) {
  return Object.hasOwn(notes, lessonId) ? notes[lessonId] : "";
}
