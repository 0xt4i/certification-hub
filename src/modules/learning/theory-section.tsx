"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import type { Certification } from "../certifications/domain";
import type { LearningLab } from "./saa-data";
import type { TheoryModule } from "./domain";
import { getLessonNote } from "./domain";
import type { NavigationTarget } from "./workspace-navigation";
import { Button, EmptyState, Icon } from "@/components/hub-ui";

const moduleInput = z.object({ title: z.string().trim().min(1).max(120), summary: z.string().trim().max(240) });
const lessonInput = z.object({ title: z.string().trim().min(1).max(160), durationMinutes: z.number().int().min(5).max(240) });

type TheorySectionProps = {
  certification: Certification;
  selectedId?: string;
  modules: TheoryModule[];
  completedLessonIds: string[];
  notes: Record<string, string>;
  labs: LearningLab[];
  onModulesChange: (modules: TheoryModule[]) => void;
  onCompletedLessonIdsChange: (lessonIds: string[]) => void;
  onNoteChange: (lessonId: string, value: string) => void;
  onNavigate: (target: NavigationTarget) => void;
};

export function TheorySection({
  certification,
  selectedId,
  modules,
  completedLessonIds,
  notes,
  labs,
  onModulesChange,
  onCompletedLessonIdsChange,
  onNoteChange,
  onNavigate,
}: TheorySectionProps) {
  const selectedModule = modules.find((module) => module.id === selectedId || module.lessons.some((lesson) => lesson.id === selectedId)) ?? modules[0];
  const [activeLessonId, setActiveLessonId] = useState(selectedModule?.lessons.find((lesson) => lesson.id === selectedId)?.id ?? selectedModule?.lessons[0]?.id ?? "");
  const [expandedModuleIds, setExpandedModuleIds] = useState(selectedModule ? [selectedModule.id] : []);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [newModuleSummary, setNewModuleSummary] = useState("");
  const [newLessonModuleId, setNewLessonModuleId] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");
  const [newLessonDuration, setNewLessonDuration] = useState("30");
  const [newLessonLabId, setNewLessonLabId] = useState("");
  const [formError, setFormError] = useState("");

  const allLessons = useMemo(() => modules.flatMap((module) => module.lessons), [modules]);
  const activeLesson = allLessons.find((lesson) => lesson.id === activeLessonId) ?? allLessons[0];
  const activeModule = modules.find((module) => module.lessons.some((lesson) => lesson.id === activeLesson?.id));
  const completedCount = allLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const progress = allLessons.length === 0 ? 0 : Math.round((completedCount / allLessons.length) * 100);

  function addModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = moduleInput.safeParse({ title: newModuleTitle, summary: newModuleSummary });
    if (!parsed.success) {
      setFormError("Nhập tên module trước khi lưu.");
      return;
    }
    const newModule: TheoryModule = {
      id: crypto.randomUUID(),
      ...parsed.data,
      lessons: [],
    };
    onModulesChange([...modules, newModule]);
    setExpandedModuleIds((current) => [...current, newModule.id]);
    setNewModuleTitle("");
    setNewModuleSummary("");
    setShowModuleForm(false);
    setFormError("");
  }

  function addLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = lessonInput.safeParse({ title: newLessonTitle, durationMinutes: Number(newLessonDuration) });
    const moduleId = newLessonModuleId;
    if (!parsed.success || !modules.some((module) => module.id === moduleId)) {
      setFormError("Nhập tên bài học, chọn module và thời lượng từ 5 đến 240 phút.");
      return;
    }
    const lesson = {
      id: crypto.randomUUID(),
      ...parsed.data,
      objective: "Thêm mục tiêu học tập của bạn vào ghi chú bài học.",
      relatedLabIds: newLessonLabId ? [newLessonLabId] : [],
    };
    onModulesChange(modules.map((module) => module.id === moduleId
      ? { ...module, lessons: [...module.lessons, lesson] }
      : module));
    setActiveLessonId(lesson.id);
    setExpandedModuleIds((current) => current.includes(moduleId) ? current : [...current, moduleId]);
    setNewLessonTitle("");
    setNewLessonDuration("30");
    setNewLessonLabId("");
    setNewLessonModuleId("");
    setFormError("");
  }

  function toggleLessonCompleted(lessonId: string) {
    onCompletedLessonIdsChange(completedLessonIds.includes(lessonId)
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId]);
  }

  return (
    <div className="space-y-5">
      <div className="hub-panel hub-panel-heading">
        <div>
          <h2>{certification.name}</h2><p>{completedCount}/{allLessons.length} bài hoàn thành · {progress}%</p>
        </div>
        <Button icon="plus" aria-expanded={showModuleForm} onClick={() => setShowModuleForm((value) => !value)}>Thêm module</Button>
      </div>

      {showModuleForm && (
        <form onSubmit={addModule} className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-[1fr_1.5fr_auto]">
          <label className="text-xs text-muted">
            Tên module
            <input value={newModuleTitle} onChange={(event) => setNewModuleTitle(event.target.value)} maxLength={120} className="mt-1 w-full rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-accent" placeholder="Ví dụ: Networking nâng cao" />
          </label>
          <label className="text-xs text-muted">
            Mô tả ngắn
            <input value={newModuleSummary} onChange={(event) => setNewModuleSummary(event.target.value)} maxLength={240} className="mt-1 w-full rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-accent" placeholder="Phạm vi kiến thức của module" />
          </label>
          <Button type="submit" variant="primary" className="self-end">Tạo module</Button>
        </form>
      )}

      <div className="hub-theory-grid">
        <div id="hub-theory-outline" className="space-y-3" tabIndex={-1}>
          {modules.map((module, moduleIndex) => {
            const isExpanded = expandedModuleIds.includes(module.id);
            const moduleDone = module.lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
            return (
              <article key={module.id} id={`hub-item-${module.id}`} tabIndex={-1} className="rounded-xl border border-line bg-surface">
                <button type="button" aria-expanded={isExpanded} onClick={() => setExpandedModuleIds((current) => current.includes(module.id)
                  ? current.filter((id) => id !== module.id)
                  : [...current, module.id])} className="flex w-full items-start gap-3 p-4 text-left hover:bg-surface-muted">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-xs font-semibold text-accent-ink">{moduleIndex + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{module.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-dim">{module.summary || "Chưa có mô tả."}</span>
                  </span>
                  <span className="whitespace-nowrap text-xs text-dim">{moduleDone}/{module.lessons.length} · {isExpanded ? "−" : "+"}</span>
                </button>

                {isExpanded && (
                  <div className="border-t border-line px-3 pb-3">
                    {module.lessons.map((lesson) => {
                      const done = completedLessonIds.includes(lesson.id);
                      const active = lesson.id === activeLesson?.id;
                      return (
                        <button key={lesson.id} type="button" onClick={() => onNavigate({ section: "theory", itemId: lesson.id })} className={`mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left ${active ? "bg-accent-soft text-accent-ink" : "text-ink hover:bg-surface-muted"}`}>
                          <span className={`grid size-5 shrink-0 place-items-center rounded-full border text-[10px] ${done ? "border-success-line bg-success-soft text-success" : "border-line-strong text-dim"}`}>{done ? <><Icon name="check" size={11}/><span className="sr-only">Đã hoàn thành</span></> : ""}</span>
                          <span className="min-w-0 flex-1 text-sm leading-5">{lesson.title}</span>
                          <span className="whitespace-nowrap text-[11px] text-dim">{lesson.durationMinutes} phút</span>
                        </button>
                      );
                    })}
                    <button type="button" onClick={() => { setNewLessonModuleId(module.id); setFormError(""); }} className="mt-2 px-3 py-2 text-xs font-medium text-accent-ink hover:text-accent-ink">
                      + Thêm bài học vào module
                    </button>
                  </div>
                )}
              </article>
            );
          })}
          {modules.length === 0 && <EmptyState icon="theory" title="Chưa có module">Tạo module để sắp xếp bài học và ghi chú.</EmptyState>}
        </div>

        <div className="space-y-4">
          {newLessonModuleId && (
            <form onSubmit={addLesson} className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2">
              <p className="text-sm font-semibold sm:col-span-2">Bài học mới · {modules.find((module) => module.id === newLessonModuleId)?.title}</p>
              <label className="text-xs text-muted">
                Tên bài học
                <input value={newLessonTitle} onChange={(event) => setNewLessonTitle(event.target.value)} maxLength={160} className="mt-1 w-full rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-accent" placeholder="Tên chủ đề" />
              </label>
              <label className="text-xs text-muted">
                Thời lượng (phút)
                <input type="number" min={5} max={240} value={newLessonDuration} onChange={(event) => setNewLessonDuration(event.target.value)} className="mt-1 w-full rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
              </label>
              {labs.length > 0 && (
                <label className="text-xs text-muted sm:col-span-2">
                  Lab liên quan (không bắt buộc)
                  <select value={newLessonLabId} onChange={(event) => setNewLessonLabId(event.target.value)} className="mt-1 w-full rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                    <option value="">Không gắn lab</option>
                    {labs.map((lab) => <option key={lab.id} value={lab.id}>{lab.title}</option>)}
                  </select>
                </label>
              )}
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" variant="primary">Thêm bài học</Button>
                <button type="button" onClick={() => { setNewLessonModuleId(""); setFormError(""); }} className="rounded-lg border border-line-strong px-4 py-2 text-sm text-ink">Hủy</button>
              </div>
            </form>
          )}

          {formError && <p role="alert" className="rounded-lg border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger">{formError}</p>}

          {activeLesson && activeModule ? (
            <article id={`hub-item-${activeLesson.id}`} tabIndex={-1} className="rounded-xl border border-line bg-surface p-5 md:p-6">
              <a href="#hub-theory-outline" className="hub-button hub-button--quiet hub-theory-jump">Chọn bài học khác</a>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-accent-ink">{activeModule.title}</p>
                  <h2 className="mt-2 text-xl font-bold">{activeLesson.title}</h2>
                  <p className="mt-2 text-sm text-muted">Thời lượng gợi ý: {activeLesson.durationMinutes} phút</p>
                </div>
                <button type="button" aria-pressed={completedLessonIds.includes(activeLesson.id)} onClick={() => toggleLessonCompleted(activeLesson.id)} className={`rounded-lg px-3 py-2 text-sm font-medium ${completedLessonIds.includes(activeLesson.id) ? "border border-success-line bg-success-soft text-success" : "bg-action text-white hover:bg-action-hover"}`}>
                  {completedLessonIds.includes(activeLesson.id) ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành"}
                </button>
              </div>

              <div className="mt-5 rounded-lg border border-line bg-surface-muted p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-dim">Mục tiêu học tập</p>
                <p className="mt-2 text-sm leading-6 text-ink">{activeLesson.objective}</p>
              </div>

              <label className="mt-5 block text-sm font-semibold">
                Nội dung lý thuyết / ghi chú của bạn
                <textarea
                  value={getLessonNote(notes, activeLesson.id)}
                  onChange={(event) => onNoteChange(activeLesson.id, event.target.value)}
                  rows={9}
                  maxLength={50000}
                  placeholder="Tự nhập nội dung được phép sử dụng, ghi chú, ví dụ hoặc liên kết tài liệu cho bài học này..."
                  className="mt-2 w-full resize-y rounded-lg border border-line-strong bg-surface-muted p-4 text-sm leading-6 text-ink outline-none placeholder:text-dim focus:border-accent"
                />
                <span className="mt-1 block text-xs font-normal text-dim">Lưu trên thiết bị này bằng IndexedDB; hãy xuất backup để chuyển sang thiết bị khác.</span>
              </label>

              {activeLesson.relatedLabIds.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-dim">Liên kết thực hành</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeLesson.relatedLabIds.flatMap((labId) => {
                      const lab = labs.find((item) => item.id === labId);
                      return lab ? [(
                        <div key={labId} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-muted px-3 py-2">
                          <span className="text-sm text-ink">{lab.title}</span>
                          <Button variant="quiet" onClick={() => onNavigate({ section: "labs", itemId: lab.id })}>Mở lab</Button>
                          {lab.relatedQuestionIds.length > 0 && <Button variant="quiet" onClick={() => onNavigate({ section: "practice", itemId: lab.relatedQuestionIds[0] })}>{lab.relatedQuestionIds.length} câu hỏi</Button>}
                        </div>
                      )] : [];
                    })}
                  </div>
                </div>
              )}
            </article>
          ) : !newLessonModuleId && modules.length > 0 ? (
            <article className="rounded-xl border border-dashed border-line-strong p-8 text-center text-sm text-dim">
              Chọn bài học hoặc thêm bài học vào module để bắt đầu ghi chú.
            </article>
          ) : null}
        </div>
      </div>
    </div>
  );
}
