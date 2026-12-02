import { Button } from "@/components/hub-ui";
import type { TheoryLesson } from "./domain";
import type { LearningConnections, LinkedLearning } from "./learning-connections";
import type { LearningLab } from "./saa-data";
import type { NavigationTarget, QuestionLocation } from "./workspace-navigation";
import { useUiText } from "./website-language-context";

export function LessonPracticeActions({ lesson, labs, connections, onNavigate }: {
  lesson: TheoryLesson;
  labs: LearningLab[];
  connections: LearningConnections;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const t = useUiText();
  const count = connections.questionsByLesson.get(lesson.id)?.length ?? 0;
  return <>
    {count > 0 && <div className="mt-3">
      <Button variant="primary" icon="practice" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lesson", id: lesson.id } })}>{t("Luyện")}{" "}{count}{" "}{t("câu theo bài")}</Button>
    </div>}
    {labs.length > 0 && <ul>{labs.map((lab) => {
      const labCount = connections.questionsByLab.get(lab.id)?.length ?? 0;
      return <li key={lab.id}>
        <span>{lab.title}</span>
        <div className="hub-actions">
          <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id })}>{t("Mở lab")}</Button>
          {labCount > 0 && <Button variant="quiet" onClick={() => onNavigate({ section: "practice", practiceScope: { kind: "lab", id: lab.id } })}>{t("Luyện")}{" "}{labCount}{" "}{t("câu theo lab")}</Button>}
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
  const t = useUiText();
  if (!related?.labs.length) return null;

  return <details className="question-filters mt-4">
    <summary>{t("Nội dung liên quan")}</summary>
    <div className="mt-3">
      <p className="text-sm font-semibold">{t("Lab thực hành")}</p>
      <ul className="mt-1 space-y-1">{related.labs.map((lab) => <li key={lab.id}>
        <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id, returnToQuestion: from })}>{lab.title}</Button>
      </li>)}</ul>
    </div>
  </details>;
}

export function ReturnToQuestion({ target, onNavigate }: {
  target: QuestionLocation;
  onNavigate: (target: NavigationTarget) => void;
}) {
  const t = useUiText();
  return <Button variant="quiet" onClick={() => onNavigate({ ...target, openQuestionReader: target.section === "practice" })}>
    {target.section === "exam" ? t("Quay lại câu thi") : t("Quay lại câu đang ôn")}
  </Button>;
}
