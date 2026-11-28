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
