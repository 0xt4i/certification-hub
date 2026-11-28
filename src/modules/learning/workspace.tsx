"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { builtInCertifications } from "../certifications/catalog";
import type { Certification, CertificationWorkspaceState, LearningMaterial } from "../certifications/domain";
import { customCertificationInputSchema } from "../certifications/workspace-schemas";
import { MaterialLibrary } from "../materials/material-library";
import type { NewMaterialInput } from "../materials/material-library";
import { learningBackupSchema } from "../storage/backup-schema";
import { certificationRepository } from "../storage/indexeddb-repository";
import {
  groupLabsByModule,
  scoreQuestions,
  type PracticeQuestion,
} from "./saa-data";
import { getLearningContent } from "./content-registry";
import type { TheoryModule } from "./domain";
import { TheorySection } from "./theory-section";

type Section = "overview" | "theory" | "labs" | "practice" | "exam" | "materials";

const examDurationSeconds = 15 * 60;
const mockExamQuestionCount = 6;

function OptionList({
  question,
  selected,
  onSelect,
  revealAnswer,
}: {
  question: PracticeQuestion;
  selected?: string;
  onSelect: (optionId: string) => void;
  revealAnswer: boolean;
}) {
  return (
    <div className="mt-4 grid gap-2">
      {question.options.map((option) => {
        const isCorrect = option.id === question.correctOptionId;
        const isSelected = selected === option.id;
        const color = revealAnswer && isCorrect
          ? "border-emerald-500/60 bg-emerald-500/10"
          : revealAnswer && isSelected
            ? "border-rose-500/60 bg-rose-500/10"
            : isSelected
              ? "border-indigo-400 bg-indigo-500/10"
              : "border-slate-700 hover:border-slate-500";

        return (
          <button
            key={option.id}
            type="button"
            disabled={revealAnswer}
            onClick={() => onSelect(option.id)}
            className={`flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left text-sm text-slate-200 transition ${color} disabled:cursor-default`}
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-800 text-xs font-semibold uppercase text-slate-300">
              {option.id}
            </span>
            <span>{option.text}</span>
          </button>
        );
      })}
    </div>
  );
}

export function CertificationHub() {
  const [section, setSection] = useState<Section>("overview");
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [activeCertificationId, setActiveCertificationId] = useState("");
  const [applicationReady, setApplicationReady] = useState(false);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [completedLabIds, setCompletedLabIds] = useState<string[]>([]);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [questionModuleFilter, setQuestionModuleFilter] = useState("all");
  const [lastExamScore, setLastExamScore] = useState<number | null>(null);
  const [modules, setModules] = useState<TheoryModule[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [examHistory, setExamHistory] = useState<Awaited<ReturnType<typeof certificationRepository.listExamResults>>>([]);
  const [storageError, setStorageError] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  const [showCertificationForm, setShowCertificationForm] = useState(false);
  const [certificationFormError, setCertificationFormError] = useState("");
  const [newVendor, setNewVendor] = useState("");
  const [newCertificationName, setNewCertificationName] = useState("");
  const [newExamCode, setNewExamCode] = useState("");
  const [newLevel, setNewLevel] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [examQuestionIds, setExamQuestionIds] = useState<string[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);
  const [examStartedAt, setExamStartedAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(examDurationSeconds);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const activeCertification = certifications.find((item) => item.id === activeCertificationId);
  const learningContent = useMemo(
    () => getLearningContent(activeCertificationId),
    [activeCertificationId],
  );
  const labs = learningContent.labs;
  const questions = learningContent.questions;
  const examQuestions = useMemo(
    () => examQuestionIds.map((id) => questions.find((question) => question.id === id)).filter((question): question is PracticeQuestion => Boolean(question)),
    [examQuestionIds, questions],
  );

  useEffect(() => {
    let cancelled = false;
    async function initializeWorkspace() {
      try {
        await certificationRepository.initialize();
      } catch (error) {
        console.error("Could not initialize the local learning database.", error);
        if (!cancelled) setStorageError(error instanceof Error ? error.message : "Không thể khởi tạo IndexedDB.");
      }

      try {
        const [savedCertifications, selectedId, savedTheme] = await Promise.all([
          certificationRepository.listCertifications(),
          certificationRepository.getSetting("activeCertificationId"),
          certificationRepository.getSetting("theme"),
        ]);
        if (cancelled) return;
        const availableCertifications = savedCertifications.length > 0 ? savedCertifications : builtInCertifications;
        const selectedCertificationId = availableCertifications.some((item) => item.id === selectedId)
          ? selectedId!
          : availableCertifications[0].id;
        setCertifications(availableCertifications);
        setActiveCertificationId(selectedCertificationId);
        if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
        setApplicationReady(true);
        if (selectedCertificationId !== selectedId) {
          await certificationRepository.saveSetting("activeCertificationId", selectedCertificationId);
        }
      } catch (error) {
        console.error("Could not load certifications from IndexedDB.", error);
        if (!cancelled) {
          setStorageError(error instanceof Error ? error.message : "Không thể tải chứng chỉ từ IndexedDB.");
          setApplicationReady(true);
        }
      }
    }
    void initializeWorkspace();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!applicationReady || !activeCertificationId) return;
    let cancelled = false;
    async function loadCertificationWorkspace() {
      try {
        const [saved, savedNotes, savedMaterials, savedExamHistory] = await Promise.all([
          certificationRepository.getWorkspaceState(activeCertificationId),
          certificationRepository.listNotes(activeCertificationId),
          certificationRepository.listMaterials(activeCertificationId),
          certificationRepository.listExamResults(activeCertificationId),
        ]);
        if (cancelled) return;
        const defaultModules = getLearningContent(activeCertificationId).modules;
        setCompletedLabIds(saved?.completedLabIds ?? []);
        setPracticeAnswers(saved?.practiceAnswers ?? {});
        setLastExamScore(saved?.lastExamScore ?? null);
        setModules(mergeTheoryModules(defaultModules, saved?.modules ?? []));
        setCompletedLessonIds(saved?.completedLessonIds ?? []);
        setNotes(Object.fromEntries(savedNotes.map((note) => [note.lessonId, note.content])));
        setMaterials(savedMaterials);
        setExamHistory(savedExamHistory.sort((left, right) => right.completedAt.localeCompare(left.completedAt)));
        setExamQuestionIds([]);
        setExamAnswers({});
        setMarkedForReview([]);
        setExamStartedAt(null);
        setExamSubmitted(false);
        setWorkspaceReady(true);
      } catch (error) {
        console.error("Could not load certification workspace data.", error);
        if (!cancelled) {
          setStorageError(error instanceof Error ? error.message : "Không thể tải dữ liệu học tập.");
          setCompletedLabIds([]);
          setPracticeAnswers({});
          setLastExamScore(null);
          setModules(getLearningContent(activeCertificationId).modules);
          setCompletedLessonIds([]);
          setNotes({});
          setMaterials([]);
          setExamHistory([]);
          setWorkspaceReady(true);
        }
      }
    }
    void loadCertificationWorkspace();
    return () => { cancelled = true; };
  }, [activeCertificationId, applicationReady, refreshKey]);

  useEffect(() => {
    if (!applicationReady || !workspaceReady || !activeCertificationId) return;
    const state: CertificationWorkspaceState = {
      certificationId: activeCertificationId,
      completedLabIds,
      practiceAnswers,
      lastExamScore,
      modules,
      completedLessonIds,
      updatedAt: new Date().toISOString(),
    };
    const timeout = window.setTimeout(() => {
      void certificationRepository.saveWorkspaceState(state).catch((error: unknown) => {
        console.error("Could not save certification progress.", error);
        setStorageError(error instanceof Error ? error.message : "Không thể lưu tiến độ học tập.");
      });
    }, 150);
    return () => window.clearTimeout(timeout);
  }, [activeCertificationId, applicationReady, completedLabIds, completedLessonIds, lastExamScore, modules, practiceAnswers, workspaceReady]);

  const persistExamResult = useCallback((result: ReturnType<typeof scoreQuestions>) => {
    if (!activeCertificationId) return;
    const record = {
      id: crypto.randomUUID(),
      certificationId: activeCertificationId,
      correct: result.correct,
      total: result.total,
      percentage: result.percentage,
      completedAt: new Date().toISOString(),
    };
    setExamHistory((current) => [record, ...current]);
    void certificationRepository.saveExamResult(record).catch((error: unknown) => {
      console.error("Could not save mock exam history.", error);
      setStorageError(error instanceof Error ? error.message : "Không thể lưu lịch sử thi thử.");
    });
  }, [activeCertificationId]);

  useEffect(() => {
    if (examStartedAt === null || examSubmitted || questions.length === 0) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, examDurationSeconds - Math.floor((Date.now() - examStartedAt) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        const result = scoreQuestions(examQuestions, examAnswers);
        setLastExamScore(result.percentage);
        persistExamResult(result);
        setExamSubmitted(true);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [examStartedAt, examSubmitted, examQuestions, examAnswers, persistExamResult, questions.length]);

  const examResult = examSubmitted ? scoreQuestions(examQuestions, examAnswers) : null;
  const labGroups = useMemo(() => groupLabsByModule(labs), [labs]);
  const unattemptedRecommended = useMemo(() => {
    const completed = labs.filter((lab) => completedLabIds.includes(lab.id));
    const relatedIds = new Set(completed.flatMap((lab) => lab.relatedQuestionIds));
    return questions.filter((question) => relatedIds.has(question.id) && !practiceAnswers[question.id]);
  }, [completedLabIds, labs, practiceAnswers, questions]);
  const questionModuleOptions = useMemo(
    () => Array.from(new Map(labs.map((lab) => [
      lab.moduleCode,
      { code: lab.moduleCode, label: `${lab.trackName} · ${lab.moduleCode} ${lab.moduleName}` },
    ])).values()),
    [labs],
  );
  const visibleQuestions = useMemo(
    () => questionModuleFilter === "all"
      ? questions
      : questions.filter((question) => labs.some((lab) => lab.moduleCode === questionModuleFilter && lab.relatedQuestionIds.includes(question.id))),
    [labs, questionModuleFilter, questions],
  );

  function startExam() {
    if (questions.length === 0) return;
    const shuffledQuestions = [...questions];
    for (let index = shuffledQuestions.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffledQuestions[index], shuffledQuestions[swapIndex]] = [shuffledQuestions[swapIndex], shuffledQuestions[index]];
    }
    setExamQuestionIds(shuffledQuestions.slice(0, Math.min(mockExamQuestionCount, questions.length)).map((question) => question.id));
    setExamAnswers({});
    setMarkedForReview([]);
    setSecondsLeft(examDurationSeconds);
    setExamStartedAt(Date.now());
    setExamSubmitted(false);
  }

  function submitExam() {
    if (examSubmitted) return;
    const result = scoreQuestions(examQuestions, examAnswers);
    setLastExamScore(result.percentage);
    persistExamResult(result);
    setExamSubmitted(true);
  }

  async function changeCertification(certificationId: string) {
    if (certificationId === activeCertificationId) return;
    setWorkspaceReady(false);
    setActiveCertificationId(certificationId);
    setQuestionModuleFilter("all");
    setSection("overview");
    setExamQuestionIds([]);
    setExamAnswers({});
    setMarkedForReview([]);
    setExamStartedAt(null);
    setExamSubmitted(false);
    try {
      await certificationRepository.saveSetting("activeCertificationId", certificationId);
    } catch (error) {
      console.error("Could not save the selected certification.", error);
      setStorageError(error instanceof Error ? error.message : "Không thể lưu chứng chỉ đang chọn.");
    }
  }

  function changeNote(lessonId: string, value: string) {
    if (!activeCertificationId) return;
    setNotes((current) => ({ ...current, [lessonId]: value }));
    void certificationRepository.saveNote({
      id: `${activeCertificationId}:${lessonId}`,
      certificationId: activeCertificationId,
      lessonId,
      content: value,
      updatedAt: new Date().toISOString(),
    }).catch((error: unknown) => {
      console.error("Could not save lesson notes.", error);
      setStorageError(error instanceof Error ? error.message : "Không thể lưu ghi chú.");
    });
  }

  async function addCertification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = customCertificationInputSchema.safeParse({
      vendor: newVendor,
      name: newCertificationName,
      examCode: newExamCode,
      level: newLevel,
      description: newDescription,
    });
    if (!parsed.success) {
      setCertificationFormError(parsed.error.issues[0]?.message ?? "Thông tin chứng chỉ không hợp lệ.");
      return;
    }

    const certification: Certification = {
      ...parsed.data,
      id: crypto.randomUUID(),
      isBuiltIn: false,
      createdAt: new Date().toISOString(),
    };
    try {
      await certificationRepository.saveCertification(certification);
      const updatedCertifications = await certificationRepository.listCertifications();
      setCertifications(updatedCertifications);
      setNewVendor("");
      setNewCertificationName("");
      setNewExamCode("");
      setNewLevel("");
      setNewDescription("");
      setCertificationFormError("");
      setShowCertificationForm(false);
      await changeCertification(certification.id);
    } catch (error) {
      console.error("Could not add a certification.", error);
      setCertificationFormError(error instanceof Error ? error.message : "Không thể thêm chứng chỉ.");
    }
  }

  async function addMaterial(input: NewMaterialInput) {
    if (!activeCertificationId) throw new Error("Hãy chọn chứng chỉ trước khi thêm tài liệu.");
    const material: LearningMaterial = {
      ...input,
      id: crypto.randomUUID(),
      certificationId: activeCertificationId,
      createdAt: new Date().toISOString(),
    };
    await certificationRepository.saveMaterial(material);
    setMaterials((current) => [material, ...current]);
  }

  async function deleteMaterial(materialId: string) {
    await certificationRepository.deleteMaterial(materialId);
    setMaterials((current) => current.filter((material) => material.id !== materialId));
  }

  async function exportBackup() {
    if (!window.confirm("Bản backup sẽ chứa các tài liệu đã tải lên và ghi chú riêng tư. Hãy lưu file ở nơi an toàn. Tiếp tục xuất?")) return;
    setBackupBusy(true);
    setBackupMessage("");
    try {
      const backup = await certificationRepository.createBackup();
      const parsed = learningBackupSchema.safeParse(backup);
      if (!parsed.success) throw new Error("Dữ liệu hiện tại không hợp lệ để tạo bản backup.");
      const file = new Blob([JSON.stringify(parsed.data)], { type: "application/json" });
      const fileUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `certification-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(fileUrl);
      setBackupMessage("Đã xuất backup. File chứa cả tài liệu riêng tư trên thiết bị.");
    } catch (error) {
      console.error("Could not export a learning backup.", error);
      setStorageError(error instanceof Error ? error.message : "Không thể xuất dữ liệu.");
    } finally {
      setBackupBusy(false);
    }
  }

  async function importBackup(file: File) {
    setBackupBusy(true);
    setBackupMessage("");
    try {
      const parsedJson: unknown = JSON.parse(await file.text());
      const parsed = learningBackupSchema.safeParse(parsedJson);
      if (!parsed.success) throw new Error("File backup không đúng định dạng Certification Hub.");
      const result = await certificationRepository.importBackup(parsed.data);
      setCertifications(await certificationRepository.listCertifications());
      setWorkspaceReady(false);
      setRefreshKey((current) => current + 1);
      setBackupMessage(`Đã nhập ${result.imported} mục; bỏ qua ${result.skipped} mục đã tồn tại để không ghi đè dữ liệu hiện có.`);
    } catch (error) {
      console.error("Could not import a learning backup.", error);
      setStorageError(error instanceof Error ? error.message : "Không thể nhập file backup.");
    } finally {
      setBackupBusy(false);
    }
  }

  function toggleLab(labId: string) {
    setCompletedLabIds((current) =>
      current.includes(labId) ? current.filter((id) => id !== labId) : [...current, labId],
    );
  }

  function choosePracticeAnswer(questionId: string, optionId: string) {
    setPracticeAnswers((current) => ({ ...current, [questionId]: optionId }));
  }

  const navItems: { id: Section; label: string; icon: string }[] = [
    { id: "overview", label: "Tổng quan", icon: "⌂" },
    { id: "theory", label: "Lý thuyết", icon: "▤" },
    { id: "labs", label: "Thực hành lab", icon: "▣" },
    { id: "practice", label: "Câu hỏi", icon: "☷" },
    { id: "exam", label: "Thi thử", icon: "◷" },
    { id: "materials", label: "Tài liệu", icon: "▧" },
  ];
  const labProgress = labs.length === 0 ? 0 : Math.round((completedLabIds.length / labs.length) * 100);
  const examQuestionCount = Math.min(mockExamQuestionCount, questions.length);
  const title = navItems.find((item) => item.id === section)?.label ?? "Tổng quan";

  if (!applicationReady || !activeCertification) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-slate-900">
        <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center">
          <h1 className="text-xl font-semibold">Certification Hub</h1>
          <p role={storageError ? "alert" : "status"} className="mt-2 text-sm text-slate-600">
            {storageError || "Đang mở dữ liệu học tập trên thiết bị…"}
          </p>
        </div>
      </main>
    );
  }

  return (
    <div data-theme={theme} className="learning-shell min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-white p-5 md:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-indigo-500 text-sm font-bold">CH</div>
          <div>
            <p className="font-semibold">Certification Hub</p>
            <p className="text-xs text-slate-500">Learn. Practice. Certify.</p>
          </div>
        </div>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Khu vực học tập</p>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${section === item.id ? "bg-indigo-500/15 text-indigo-200" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-900"}`}
            >
              <span className="w-5 text-center">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs font-medium text-slate-300">Chứng chỉ đang học</p>
          <p className="mt-2 text-sm font-semibold">{activeCertification.name}</p>
          <p className="mt-1 text-xs text-slate-500">{activeCertification.vendor}{activeCertification.level ? ` · ${activeCertification.level}` : ""}</p>
        </div>
      </aside>

      <main className="md:pl-64">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-white/95 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-slate-500">{activeCertification.vendor} · {activeCertification.examCode || "Chứng chỉ tùy chỉnh"}</p>
              <h1 className="text-base font-semibold">{title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="active-certification">Chọn chứng chỉ</label>
              <select id="active-certification" value={activeCertificationId} onChange={(event) => void changeCertification(event.target.value)} className="max-w-56 rounded-lg border border-slate-700 bg-slate-50 px-3 py-2 text-sm">
                {certifications.map((certification) => (
                  <option key={certification.id} value={certification.id}>{certification.vendor} · {certification.name}</option>
                ))}
              </select>
              <button type="button" onClick={() => setShowCertificationForm((current) => !current)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium hover:border-indigo-400">
                + Chứng chỉ
              </button>
              <button type="button" onClick={() => {
                const nextTheme = theme === "light" ? "dark" : "light";
                setTheme(nextTheme);
                void certificationRepository.saveSetting("theme", nextTheme).catch((error: unknown) => {
                  console.error("Could not save the color theme.", error);
                  setStorageError(error instanceof Error ? error.message : "Không thể lưu giao diện.");
                });
              }} className="rounded-lg border border-slate-700 px-3 py-2 text-sm" aria-label={`Chuyển sang giao diện ${theme === "light" ? "tối" : "sáng"}`}>
                {theme === "light" ? "☾" : "☀"}
              </button>
              <button type="button" disabled={backupBusy} onClick={() => void exportBackup()} className="rounded-lg border border-slate-700 px-3 py-2 text-sm disabled:opacity-50">
                Xuất backup
              </button>
              <label className={`cursor-pointer rounded-lg border border-slate-700 px-3 py-2 text-sm ${backupBusy ? "pointer-events-none opacity-50" : ""}`}>
                Nhập backup
                <input type="file" accept=".json,application/json" className="sr-only" disabled={backupBusy} onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  if (file) void importBackup(file);
                }} />
              </label>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-4 text-slate-500">Dữ liệu lưu cục bộ trong IndexedDB. Backup có thể chứa file và ghi chú riêng tư; không đưa file backup lên repository công khai.</p>
        </header>

        <nav className="flex gap-2 overflow-x-auto border-b border-slate-800/70 px-4 py-3 md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs ${section === item.id ? "bg-indigo-500 text-white" : "bg-slate-900 text-slate-400"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {showCertificationForm && (
          <form onSubmit={addCertification} className="mx-auto grid max-w-7xl gap-3 border-b border-slate-800 bg-slate-900/70 p-4 sm:grid-cols-2 md:p-6">
            <div className="sm:col-span-2">
              <h2 className="font-semibold">Thêm chứng chỉ</h2>
              <p className="mt-1 text-xs text-slate-500">Tạo vùng học tập độc lập cho bất kỳ vendor/chứng chỉ nào.</p>
            </div>
            <label className="text-xs text-slate-500">Vendor
              <input value={newVendor} onChange={(event) => setNewVendor(event.target.value)} maxLength={100} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" placeholder="Ví dụ: Microsoft, Google Cloud" />
            </label>
            <label className="text-xs text-slate-500">Tên chứng chỉ
              <input value={newCertificationName} onChange={(event) => setNewCertificationName(event.target.value)} maxLength={160} required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" placeholder="Tên chứng chỉ" />
            </label>
            <label className="text-xs text-slate-500">Mã kỳ thi (không bắt buộc)
              <input value={newExamCode} onChange={(event) => setNewExamCode(event.target.value)} maxLength={40} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" placeholder="Ví dụ: AZ-900" />
            </label>
            <label className="text-xs text-slate-500">Cấp độ (không bắt buộc)
              <input value={newLevel} onChange={(event) => setNewLevel(event.target.value)} maxLength={60} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" placeholder="Foundational, Associate…" />
            </label>
            <label className="text-xs text-slate-500 sm:col-span-2">Ghi chú
              <input value={newDescription} onChange={(event) => setNewDescription(event.target.value)} maxLength={500} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" placeholder="Mục tiêu hoặc phiên bản kỳ thi" />
            </label>
            {certificationFormError && <p role="alert" className="text-sm text-rose-600 sm:col-span-2">{certificationFormError}</p>}
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Tạo và mở</button>
              <button type="button" onClick={() => { setShowCertificationForm(false); setCertificationFormError(""); }} className="rounded-lg border border-slate-700 px-4 py-2 text-sm">Hủy</button>
            </div>
          </form>
        )}

        <section className="mx-auto max-w-7xl p-4 md:p-8">
          {storageError && (
            <p role="alert" className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {storageError}
            </p>
          )}
          {backupMessage && <p role="status" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700">{backupMessage}</p>}
          {!workspaceReady && <p role="status" className="mb-4 text-sm text-slate-500">Đang tải dữ liệu của chứng chỉ…</p>}
          {workspaceReady && section === "overview" && (
            <>
              <div className="overflow-hidden rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 via-slate-900 to-slate-900 p-6 md:p-8">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-indigo-300">Lộ trình chứng chỉ</p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{activeCertification.name}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-300">
                      {activeCertification.description || "Xây lộ trình học, lưu tài liệu và theo dõi tiến độ cho chứng chỉ này."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection(labs.length > 0 ? "labs" : "materials")}
                    className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
                  >
                    {labs.length > 0 ? "Tiếp tục học lab" : "Thêm tài liệu"}
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <MetricCard label="Lab đã hoàn thành" value={`${completedLabIds.length}/${labs.length}`} detail="Tự đánh dấu sau khi thực hành" />
                <MetricCard label="Câu hỏi đã luyện" value={`${Object.keys(practiceAnswers).length}/${questions.length}`} detail="Có giải thích sau khi trả lời" />
                <MetricCard label="Điểm thi thử gần nhất" value={lastExamScore === null ? "Chưa thi" : `${lastExamScore}%`} detail="Điểm mô phỏng, không phải điểm chính thức" />
                <MetricCard label="Tiến độ lab" value={labs.length > 0 ? `${labProgress}%` : "—"} detail="Dựa trên lab đã đánh dấu xong" />
                <MetricCard label="Tài liệu đã thêm" value={String(materials.length)} detail="Lưu cục bộ trong IndexedDB" />
              </div>

              {unattemptedRecommended.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSection("practice")}
                  className="mt-5 flex w-full flex-col gap-1 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-left hover:bg-emerald-500/10 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium text-emerald-200">Có {unattemptedRecommended.length} câu hỏi liên quan đến lab bạn vừa hoàn thành</span>
                  <span className="text-sm text-emerald-300">Luyện ngay →</span>
                </button>
              )}

              <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
                <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold">Chuỗi học tập</h2>
                      <p className="mt-1 text-sm text-slate-400">Lab → câu hỏi liên quan → thi thử</p>
                    </div>
                    <span className="text-xs text-slate-500">{completedLabIds.length} / {labs.length} lab</span>
                  </div>
                  {labs.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {labs.map((lab, index) => {
                      const done = completedLabIds.includes(lab.id);
                      return (
                        <div key={lab.id} className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                          <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm ${done ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>
                            {done ? "✓" : index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{lab.title}</p>
                            <p className="mt-1 text-xs text-slate-500">{lab.domain} · {lab.relatedQuestionIds.length} câu hỏi gắn kết</p>
                          </div>
                          <button type="button" onClick={() => { setSection("labs"); }} className="text-xs text-indigo-300 hover:text-indigo-200">
                            Mở lab
                          </button>
                        </div>
                      );
                      })}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg border border-dashed border-slate-700 p-5">
                      <p className="text-sm font-medium">Chưa có nội dung học mẫu cho chứng chỉ này.</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">Tạo module lý thuyết hoặc thêm tài liệu của bạn; dữ liệu sẽ không trộn với chứng chỉ khác.</p>
                      <button type="button" onClick={() => setSection("materials")} className="mt-3 text-sm font-medium text-indigo-600">Mở thư viện tài liệu →</button>
                    </div>
                  )}
                </article>
                <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                  <h2 className="font-semibold">Bài thi thử</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {questions.length > 0
                      ? `Làm ${examQuestionCount} câu được chọn ngẫu nhiên trong 15 phút, sau đó xem kết quả và giải thích từng câu.`
                      : "Chưa có câu hỏi cho chứng chỉ này. Tiến độ và tài liệu đã thêm vẫn được lưu riêng."}
                  </p>
                  <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-950/70 p-3 text-sm">
                    <span className="text-indigo-300">◷</span>
                    <span className="text-slate-300">{examQuestionCount} câu · 15 phút · tự chấm điểm</span>
                  </div>
                  <button type="button" onClick={() => setSection("exam")} className="mt-4 w-full rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium hover:border-indigo-400 hover:text-indigo-200">
                    Vào khu vực thi thử
                  </button>
                  <p className="mt-3 text-xs leading-5 text-slate-500">Bài thi chỉ nhằm mục đích luyện tập, không mô phỏng chính xác nội dung hay thang điểm chính thức.</p>
                </article>
              </div>
            </>
          )}

          {workspaceReady && section === "labs" && (
            <div className="space-y-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-xl font-bold">Hands-on labs</h2>
                  <p className="mt-1 text-sm text-slate-400">Bài lab và tiến độ được phân tách theo từng chứng chỉ.</p>
                </div>
                <span className="text-sm text-slate-400">{completedLabIds.length}/{labs.length} hoàn thành</span>
              </div>
              {labGroups.length > 0 ? labGroups.map((group) => (
                <section key={`${group.trackId}:${group.moduleCode}`} className="space-y-3">
                  <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-indigo-300">{group.trackName}</p>
                      <h3 className="mt-1 font-semibold">{group.moduleCode} · {group.moduleName}</h3>
                    </div>
                    <span className="text-xs text-slate-500">{group.labs.length} lab{group.labs.length === 1 ? "" : "s"}</span>
                  </div>
                  <div className="space-y-4">
                    {group.labs.map((lab) => {
                      const done = completedLabIds.includes(lab.id);
                      const linkedQuestions = questions.filter((question) => lab.relatedQuestionIds.includes(question.id));
                      return (
                        <article key={lab.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 md:p-6">
                    <div className="flex flex-col justify-between gap-4 md:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold">{lab.title}</h3>
                          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300">{lab.difficulty}</span>
                          {lab.sourceType === "community-reference" && <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] text-sky-200">Tham khảo lab cộng đồng · bản tóm lược</span>}
                          {done && <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">Đã hoàn thành</span>}
                        </div>
                        <p className="mt-2 text-sm text-indigo-300">{lab.domain} · {lab.duration}</p>
                        <p className="mt-2 text-xs text-slate-400">
                          Track: <span className="text-slate-300">{lab.trackName}</span>
                          {" · "}Module: <span className="text-slate-300">{lab.moduleCode} · {lab.moduleName}</span>
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Dịch vụ: {lab.services.join(", ")}
                          {lab.region ? ` · Region gợi ý: ${lab.region}` : ""}
                        </p>
                        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{lab.objective}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleLab(lab.id)}
                        className={`h-fit shrink-0 rounded-lg px-4 py-2 text-sm font-medium ${done ? "border border-slate-700 text-slate-300 hover:border-rose-400 hover:text-rose-200" : "bg-indigo-500 text-white hover:bg-indigo-400"}`}
                      >
                        {done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}
                      </button>
                    </div>
                    {lab.costNote && <p className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs leading-5 text-amber-200">Lưu ý chi phí: {lab.costNote}</p>}
                    <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
                      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tình huống</p>
                        <p className="mt-2 text-sm leading-6 text-slate-300">{lab.scenario}</p>
                        <ol className="mt-4 space-y-3">
                          {lab.steps.map((step, index) => (
                            <li key={step} className="flex gap-3 text-sm leading-5 text-slate-300">
                              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-800 text-xs text-slate-400">{index + 1}</span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-lg border border-indigo-500/15 bg-indigo-500/[0.04] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-300">Câu hỏi liên quan · {linkedQuestions.length}</p>
                        <p className="mt-2 text-sm leading-6 text-slate-400">Hoàn thành lab xong, làm các câu hỏi này để kiểm tra bạn hiểu các quyết định kiến trúc.</p>
                        <ul className="mt-3 space-y-2">
                          {linkedQuestions.map((question) => (
                            <li key={question.id} className="rounded-md bg-slate-950/70 px-3 py-2 text-xs leading-5 text-slate-300">{question.prompt}</li>
                          ))}
                        </ul>
                        <button type="button" onClick={() => setSection("practice")} className="mt-4 text-sm font-medium text-indigo-300 hover:text-indigo-200">
                          Sang phần câu hỏi →
                        </button>
                      </div>
                    </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )) : (
                <article className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
                  <h3 className="font-semibold">Chưa có lab cho chứng chỉ này</h3>
                  <p className="mt-2 text-sm text-slate-500">Tạo module và lưu tài liệu tham khảo; nội dung AWS SAA không được trộn vào chứng chỉ này.</p>
                  <button type="button" onClick={() => setSection("materials")} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white">Thêm tài liệu</button>
                </article>
              )}
            </div>
          )}

          {workspaceReady && section === "theory" && (
            <TheorySection
              key={activeCertificationId}
              certification={activeCertification}
              modules={modules}
              completedLessonIds={completedLessonIds}
              notes={notes}
              labs={labs}
              onModulesChange={setModules}
              onCompletedLessonIdsChange={setCompletedLessonIds}
              onNoteChange={changeNote}
              onOpenSection={setSection}
            />
          )}

          {workspaceReady && section === "practice" && (
            <div className="mx-auto max-w-4xl">
              <div className="mb-5">
                <h2 className="text-xl font-bold">Question bank</h2>
                <p className="mt-1 text-sm text-slate-400">Câu hỏi được nhóm theo module và hiển thị lab nguồn khi có liên kết.</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label className="text-xs text-slate-400">
                    Lọc theo module
                    <select value={questionModuleFilter} onChange={(event) => setQuestionModuleFilter(event.target.value)} className="ml-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">
                      <option value="all">Tất cả module</option>
                      {questionModuleOptions.map((module) => <option key={module.code} value={module.code}>{module.label}</option>)}
                    </select>
                  </label>
                  <span className="text-xs text-slate-500">{visibleQuestions.length} / {questions.length} câu</span>
                </div>
              </div>
              {visibleQuestions.length > 0 ? visibleQuestions.map((question, index) => {
                const selected = practiceAnswers[question.id];
                const linkedLabs = labs.filter((lab) => lab.relatedQuestionIds.includes(question.id));
                return (
                  <article key={question.id} className="mb-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-indigo-300">{question.domain}</span>
                      <span className="text-xs text-slate-500">Câu {index + 1} / {visibleQuestions.length}</span>
                    </div>
                    <h3 className="mt-3 text-base font-medium leading-7">{question.prompt}</h3>
                    {linkedLabs.length > 0 && (
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        {linkedLabs.map((lab) => `Track ${lab.trackName} · Module ${lab.moduleCode}`).join(" | ")}
                        {" · Lab: "}{linkedLabs.map((lab) => lab.title).join(", ")}
                        {question.origin === "lab-derived" ? " · Câu hỏi biên soạn từ lab" : ""}
                      </p>
                    )}
                    <OptionList
                      question={question}
                      selected={selected}
                      onSelect={(optionId) => choosePracticeAnswer(question.id, optionId)}
                      revealAnswer={Boolean(selected)}
                    />
                    {selected && (
                      <div className={`mt-4 rounded-lg p-3 text-sm leading-6 ${selected === question.correctOptionId ? "bg-emerald-500/10 text-emerald-200" : "bg-rose-500/10 text-rose-200"}`}>
                        <p className="font-semibold">{selected === question.correctOptionId ? "Chính xác" : "Chưa chính xác"}</p>
                        <p className="mt-1 text-slate-300">{question.explanation}</p>
                        <button
                          type="button"
                          onClick={() => setPracticeAnswers((current) => {
                            const next = { ...current };
                            delete next[question.id];
                            return next;
                          })}
                          className="mt-2 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                        >
                          Làm lại câu này
                        </button>
                      </div>
                    )}
                  </article>
                );
              }) : (
                <article className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
                  <h3 className="font-semibold">Chưa có câu hỏi luyện tập</h3>
                  <p className="mt-2 text-sm text-slate-500">Ngân hàng câu hỏi của chứng chỉ này chưa được tạo. Bạn có thể bắt đầu bằng cách xây khung lý thuyết và thêm tài liệu.</p>
                  <button type="button" onClick={() => setSection("theory")} className="mt-4 text-sm font-medium text-indigo-600">Mở khung lý thuyết →</button>
                </article>
              )}
            </div>
          )}

          {workspaceReady && section === "exam" && (
            <div className="mx-auto max-w-4xl">
              {!examStartedAt ? (
                questions.length === 0 ? (
                  <article className="rounded-2xl border border-dashed border-slate-700 p-8 text-center">
                    <h2 className="text-xl font-semibold">Chưa có nội dung thi thử</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Chỉ bắt đầu mô phỏng khi có câu hỏi được biên soạn cho {activeCertification.name}.</p>
                    <button type="button" onClick={() => setSection("materials")} className="mt-4 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Thêm tài liệu</button>
                  </article>
                ) : (
                  <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 md:p-8">
                    <p className="text-sm font-medium text-indigo-300">Bài thi mô phỏng</p>
                    <h2 className="mt-2 text-2xl font-bold">Kiểm tra tổng hợp kiến thức</h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                      Bài thi chọn ngẫu nhiên câu hỏi thuộc {activeCertification.name}. Bạn có thể đánh dấu câu cần xem lại và nộp bài để nhận điểm cùng giải thích.
                    </p>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <ExamFact label="Số câu" value={`${examQuestionCount} câu ngẫu nhiên`} />
                      <ExamFact label="Thời gian" value="15 phút" />
                      <ExamFact label="Chấm điểm" value="Tỷ lệ câu đúng" />
                    </div>
                    <p className="mt-5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-200">
                      Đây là mô phỏng với nội dung luyện tập, không phải đề thi thật, không xác nhận độ sẵn sàng và không đại diện cho kết quả chứng chỉ chính thức.
                    </p>
                    <button type="button" onClick={startExam} className="mt-6 rounded-lg bg-indigo-500 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-400">
                      Bắt đầu bài thi thử
                    </button>
                    {examHistory.length > 0 && (
                      <div className="mt-8 border-t border-slate-800 pt-5">
                        <h3 className="text-sm font-semibold">Lịch sử thi thử</h3>
                        <ul className="mt-3 space-y-2">
                          {examHistory.slice(0, 5).map((result) => (
                            <li key={result.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/60 px-3 py-2 text-sm">
                              <span className="text-slate-500">{new Date(result.completedAt).toLocaleString()}</span>
                              <span className="font-semibold">{result.correct}/{result.total} · {result.percentage}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                )
              ) : (
                <>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                    <div>
                      <h2 className="font-semibold">{examSubmitted ? "Kết quả bài thi mô phỏng" : "Bài thi mô phỏng đang diễn ra"}</h2>
                      <p className="mt-1 text-xs text-slate-500">{examQuestions.length} câu hỏi · bộ nội dung luyện tập minh họa</p>
                    </div>
                    {!examSubmitted && (
                      <div className={`rounded-lg px-3 py-2 font-mono text-lg font-bold ${secondsLeft < 60 ? "bg-rose-500/15 text-rose-300" : "bg-slate-950 text-slate-100"}`}>
                        {String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}
                      </div>
                    )}
                    {examSubmitted && examResult && (
                      <div className="rounded-lg bg-indigo-500/15 px-4 py-2 text-lg font-bold text-indigo-200">
                        {examResult.correct}/{examResult.total} đúng · {examResult.percentage}%
                      </div>
                    )}
                  </div>
                  {examQuestions.map((question, index) => {
                    const selected = examAnswers[question.id];
                    return (
                      <article key={question.id} className="mb-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-500">Câu {index + 1} · {question.domain}</span>
                          {!examSubmitted && (
                            <button
                              type="button"
                              onClick={() => setMarkedForReview((current) => current.includes(question.id) ? current.filter((id) => id !== question.id) : [...current, question.id])}
                              className={`text-xs ${markedForReview.includes(question.id) ? "text-amber-300" : "text-slate-500 hover:text-amber-200"}`}
                            >
                              {markedForReview.includes(question.id) ? "★ Đánh dấu xem lại" : "☆ Đánh dấu xem lại"}
                            </button>
                          )}
                        </div>
                        <h3 className="mt-3 text-sm font-medium leading-6">{question.prompt}</h3>
                        <OptionList
                          question={question}
                          selected={selected}
                          onSelect={(optionId) => setExamAnswers((current) => ({ ...current, [question.id]: optionId }))}
                          revealAnswer={examSubmitted}
                        />
                        {examSubmitted && <p className="mt-3 text-sm leading-6 text-slate-400">{question.explanation}</p>}
                      </article>
                    );
                  })}
                  {!examSubmitted ? (
                    <div className="sticky bottom-4 flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950/95 p-3 shadow-xl backdrop-blur">
                      <p className="text-xs text-slate-400">Đã trả lời {Object.keys(examAnswers).length}/{examQuestions.length} câu</p>
                      <button type="button" onClick={submitExam} className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-400">
                        Nộp bài
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => { setExamStartedAt(null); setExamSubmitted(false); }} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm hover:border-indigo-400">
                      Quay lại trang thi thử
                    </button>
                  )}
                  {examSubmitted && <p className="mt-4 text-xs leading-5 text-slate-500">Kết quả chỉ phản ánh câu trả lời trong bộ câu hỏi minh họa này, không phải dự đoán kết quả kỳ thi thật.</p>}
                </>
              )}
            </div>
          )}

          {workspaceReady && section === "materials" && (
            <MaterialLibrary
              key={activeCertificationId}
              certification={activeCertification}
              materials={materials}
              onAdd={addMaterial}
              onDelete={deleteMaterial}
            />
          )}
        </section>
      </main>
    </div>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-slate-500">{detail}</p>
    </article>
  );
}

function ExamFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}

function mergeTheoryModules(
  defaults: TheoryModule[],
  saved: TheoryModule[],
): TheoryModule[] {
  const modules = new Map(defaults.map((theoryModule) => [theoryModule.id, theoryModule]));
  for (const theoryModule of saved) {
    const defaultModule = modules.get(theoryModule.id);
    if (!defaultModule) {
      modules.set(theoryModule.id, theoryModule);
      continue;
    }
    const lessons = new Map(defaultModule.lessons.map((lesson) => [lesson.id, lesson]));
    for (const lesson of theoryModule.lessons) {
      lessons.set(lesson.id, lesson);
    }
    modules.set(theoryModule.id, { ...defaultModule, ...theoryModule, lessons: [...lessons.values()] });
  }
  return [...modules.values()];
}
