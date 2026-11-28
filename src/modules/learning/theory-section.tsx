"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { Certification } from "../certifications/domain";
import type { LearningLab } from "./saa-data";
import { getQuestionsForLab } from "./saa-data";
import type { TheoryModule } from "./domain";

type WorkspaceSection = "labs" | "practice" | "materials";

type TheorySectionProps = {
  certification: Certification;
  modules: TheoryModule[];
  completedLessonIds: string[];
  notes: Record<string, string>;
  labs: LearningLab[];
  onModulesChange: (modules: TheoryModule[]) => void;
  onCompletedLessonIdsChange: (lessonIds: string[]) => void;
  onNoteChange: (lessonId: string, value: string) => void;
  onOpenSection: (section: WorkspaceSection) => void;
};

export function TheorySection({
  certification,
  modules,
  completedLessonIds,
  notes,
  labs,
  onModulesChange,
  onCompletedLessonIdsChange,
  onNoteChange,
  onOpenSection,
}: TheorySectionProps) {
  const [activeLessonId, setActiveLessonId] = useState(modules[0]?.lessons[0]?.id ?? "");
  const [expandedModuleIds, setExpandedModuleIds] = useState(modules.map((module) => module.id));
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
    const parsedTitle = newModuleTitle.trim();
    if (!parsedTitle) {
      setFormError("Nhập tên module trước khi lưu.");
      return;
    }
    const newModule: TheoryModule = {
      id: crypto.randomUUID(),
      title: parsedTitle,
      summary: newModuleSummary.trim(),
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
    const title = newLessonTitle.trim();
    const durationMinutes = Number(newLessonDuration);
    const moduleId = newLessonModuleId;
    if (!title || !moduleId || !Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 240) {
      setFormError("Nhập tên bài học, chọn module và thời lượng từ 5 đến 240 phút.");
      return;
    }
    const lesson = {
      id: crypto.randomUUID(),
      title,
      durationMinutes,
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-300">{certification.vendor}</p>
          <h2 className="mt-1 text-2xl font-bold">Khung lý thuyết theo module</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Tự xây dựng lộ trình cho {certification.name}. Module, ghi chú và tiến độ được lưu riêng theo chứng chỉ.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowModuleForm((value) => !value)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:border-indigo-400">
            + Thêm module
          </button>
          <span className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-300">{completedCount}/{allLessons.length} bài · {progress}%</span>
        </div>
      </div>

      {showModuleForm && (
        <form onSubmit={addModule} className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:grid-cols-[1fr_1.5fr_auto]">
          <label className="text-xs text-slate-400">
            Tên module
            <input value={newModuleTitle} onChange={(event) => setNewModuleTitle(event.target.value)} maxLength={120} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400" placeholder="Ví dụ: Networking nâng cao" />
          </label>
          <label className="text-xs text-slate-400">
            Mô tả ngắn
            <input value={newModuleSummary} onChange={(event) => setNewModuleSummary(event.target.value)} maxLength={240} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400" placeholder="Phạm vi kiến thức của module" />
          </label>
          <button type="submit" className="self-end rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">Tạo module</button>
        </form>
      )}

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.35fr]">
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => {
            const isExpanded = expandedModuleIds.includes(module.id);
            const moduleDone = module.lessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
            return (
              <article key={module.id} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70">
                <button type="button" onClick={() => setExpandedModuleIds((current) => current.includes(module.id)
                  ? current.filter((id) => id !== module.id)
                  : [...current, module.id])} className="flex w-full items-start gap-3 p-4 text-left hover:bg-slate-800/40">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-500/15 text-xs font-semibold text-indigo-200">{moduleIndex + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{module.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">{module.summary || "Chưa có mô tả."}</span>
                  </span>
                  <span className="whitespace-nowrap text-xs text-slate-500">{moduleDone}/{module.lessons.length} · {isExpanded ? "−" : "+"}</span>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-800 px-3 pb-3">
                    {module.lessons.map((lesson) => {
                      const done = completedLessonIds.includes(lesson.id);
                      const active = lesson.id === activeLesson?.id;
                      return (
                        <button key={lesson.id} type="button" onClick={() => setActiveLessonId(lesson.id)} className={`mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left ${active ? "bg-indigo-500/15 text-indigo-200" : "text-slate-300 hover:bg-slate-800/60"}`}>
                          <span className={`grid size-5 shrink-0 place-items-center rounded-full border text-[10px] ${done ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-600 text-slate-500"}`}>{done ? "✓" : ""}</span>
                          <span className="min-w-0 flex-1 text-sm leading-5">{lesson.title}</span>
                          <span className="whitespace-nowrap text-[11px] text-slate-500">{lesson.durationMinutes} phút</span>
                        </button>
                      );
                    })}
                    <button type="button" onClick={() => { setNewLessonModuleId(module.id); setFormError(""); }} className="mt-2 px-3 py-2 text-xs font-medium text-indigo-300 hover:text-indigo-200">
                      + Thêm bài học vào module
                    </button>
                  </div>
                )}
              </article>
            );
          })}
          {modules.length === 0 && (
            <article className="rounded-xl border border-dashed border-slate-700 p-6 text-sm leading-6 text-slate-500">
              Chưa có module cho chứng chỉ này. Tạo module để bắt đầu sắp xếp lý thuyết và ghi chú.
            </article>
          )}
        </div>

        <div className="space-y-4">
          {newLessonModuleId && (
            <form onSubmit={addLesson} className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-2">
              <p className="text-sm font-semibold sm:col-span-2">Bài học mới · {modules.find((module) => module.id === newLessonModuleId)?.title}</p>
              <label className="text-xs text-slate-400">
                Tên bài học
                <input value={newLessonTitle} onChange={(event) => setNewLessonTitle(event.target.value)} maxLength={160} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400" placeholder="Tên chủ đề" />
              </label>
              <label className="text-xs text-slate-400">
                Thời lượng (phút)
                <input type="number" min={5} max={240} value={newLessonDuration} onChange={(event) => setNewLessonDuration(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400" />
              </label>
              {labs.length > 0 && (
                <label className="text-xs text-slate-400 sm:col-span-2">
                  Lab liên quan (không bắt buộc)
                  <select value={newLessonLabId} onChange={(event) => setNewLessonLabId(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400">
                    <option value="">Không gắn lab</option>
                    {labs.map((lab) => <option key={lab.id} value={lab.id}>{lab.title}</option>)}
                  </select>
                </label>
              )}
              <div className="flex gap-2 sm:col-span-2">
                <button type="submit" className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">Thêm bài học</button>
                <button type="button" onClick={() => { setNewLessonModuleId(""); setFormError(""); }} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300">Hủy</button>
              </div>
            </form>
          )}

          {formError && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{formError}</p>}

          {activeLesson && activeModule ? (
            <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-indigo-300">{activeModule.title}</p>
                  <h3 className="mt-2 text-xl font-bold">{activeLesson.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">Thời lượng gợi ý: {activeLesson.durationMinutes} phút</p>
                </div>
                <button type="button" onClick={() => toggleLessonCompleted(activeLesson.id)} className={`rounded-lg px-3 py-2 text-sm font-medium ${completedLessonIds.includes(activeLesson.id) ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "bg-indigo-500 text-white hover:bg-indigo-400"}`}>
                  {completedLessonIds.includes(activeLesson.id) ? "✓ Đã hoàn thành" : "Đánh dấu hoàn thành"}
                </button>
              </div>

              <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Mục tiêu học tập</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{activeLesson.objective}</p>
              </div>

              <label className="mt-5 block text-sm font-semibold">
                Nội dung lý thuyết / ghi chú của bạn
                <textarea
                  value={notes[activeLesson.id] ?? ""}
                  onChange={(event) => onNoteChange(activeLesson.id, event.target.value)}
                  rows={9}
                  maxLength={50000}
                  placeholder="Tự nhập nội dung được phép sử dụng, ghi chú, ví dụ hoặc liên kết tài liệu cho bài học này..."
                  className="mt-2 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-400"
                />
                <span className="mt-1 block text-xs font-normal text-slate-500">Lưu trên thiết bị này bằng IndexedDB; hãy xuất backup để chuyển sang thiết bị khác.</span>
              </label>

              {activeLesson.relatedLabIds.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Liên kết thực hành</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeLesson.relatedLabIds.flatMap((labId) => {
                      const lab = labs.find((item) => item.id === labId);
                      return lab ? [(
                        <div key={labId} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
                          <span className="text-sm text-slate-300">{lab.title}</span>
                          <button type="button" onClick={() => onOpenSection("labs")} className="text-xs text-indigo-300 hover:text-indigo-200">Mở lab</button>
                          <button type="button" onClick={() => onOpenSection("practice")} className="text-xs text-indigo-300 hover:text-indigo-200">{getQuestionsForLab(labId).length} câu hỏi</button>
                        </div>
                      )] : [];
                    })}
                  </div>
                </div>
              )}
            </article>
          ) : !newLessonModuleId && modules.length > 0 ? (
            <article className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-500">
              Chọn bài học hoặc thêm bài học vào module để bắt đầu ghi chú.
            </article>
          ) : null}
        </div>
      </div>
      <p className="text-xs leading-5 text-slate-500">
        Nội dung bài học do bạn bổ sung; chỉ thêm tài liệu bạn có quyền sử dụng. File riêng tư được lưu cục bộ và không tải lên repository.
      </p>
    </div>
  );
}
