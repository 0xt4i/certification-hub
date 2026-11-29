import { Button } from "@/components/hub-ui";
import type { TheoryLesson } from "./domain";
import type { LearningConnections, LinkedLearning } from "./learning-connections";
import type { LearningLab } from "./saa-data";
import type { NavigationTarget, QuestionLocation } from "./workspace-navigation";

export function LessonPracticeActions({ lesson, labs, connections, onNavigate }: {
  lesson: TheoryLesson;
  labs: LearningLab[];
  connections: LearningConnections;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const count = connections.questionsByLesson.get(lesson.id)?.length ?? 0;
  return <>
    {count > 0 && <div className="mt-3">
      <Button variant="primary" icon="practice" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lesson", id: lesson.id } })}>
        Luyện {count} câu theo bài
      </Button>
    </div>}
    {labs.length > 0 && <ul>{labs.map((lab) => {
      const labCount = connections.questionsByLab.get(lab.id)?.length ?? 0;
      return <li key={lab.id}>
        <span>{lab.title}</span>
        <div className="hub-actions">
          <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id })}>Mở lab</Button>
          {labCount > 0 && <Button variant="quiet" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lab", id: lab.id } })}>
            Luyện {labCount} câu theo lab
          </Button>}
        </div>
      </li>;
    })}</ul>}
  </>;
}

export function QuestionConnections({ related, from, onNavigate }: {
  related?: LinkedLearning;
  from: QuestionLocation;
  onNavigate: (target: NavigationTarget) => void;
}) {
  if (!related) return null;

  return <details className="question-filters mt-4">
    <summary>Nội dung liên quan</summary>
    {related.lessons.length > 0 && <div className="mt-3">
      <p className="text-sm font-semibold">Bài lý thuyết</p>
      <ul className="mt-1 space-y-1">{related.lessons.map((lesson) => <li key={lesson.id}>
        <Button variant="quiet" onClick={() => onNavigate({ section: "theory", itemId: lesson.id, returnToQuestion: from })}>{lesson.title}</Button>
      </li>)}</ul>
    </div>}
    {related.labs.length > 0 && <div className="mt-3">
      <p className="text-sm font-semibold">Lab thực hành</p>
      <ul className="mt-1 space-y-1">{related.labs.map((lab) => <li key={lab.id}>
        <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id, returnToQuestion: from })}>{lab.title}</Button>
      </li>)}</ul>
    </div>}
  </details>;
}

export function ReturnToQuestion({ target, onNavigate }: {
  target: QuestionLocation;
  onNavigate: (target: NavigationTarget) => void;
}) {
  return <Button variant="quiet" onClick={() => onNavigate({ ...target, openQuestionReader: target.section === "practice" })}>
    {target.section === "exam" ? "Quay lại câu thi" : "Quay lại câu đang ôn"}
  </Button>;
}
