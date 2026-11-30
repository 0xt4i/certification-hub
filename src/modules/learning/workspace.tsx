"use client";

import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { builtInCertifications, claudeDeveloperCertificationId, saaCertificationId } from "../certifications/catalog";
import { ccdvBookmarkBatch, ccdvDefaultBookmarks } from "./ccdv-bookmarks";
import type { Certification, CertificationWorkspaceState, ExamResult, Flashcard, LearningMaterial, QuestionAnnotation } from "../certifications/domain";
import { customCertificationInputSchema } from "../certifications/workspace-schemas";
import type { NewMaterialInput } from "../materials/material-form";
import { learningBackupSchema } from "../storage/backup-schema";
import { certificationRepository } from "../storage/indexeddb-repository";
import { getLearningContent, getLearningDocumentUrl, localTheoryModules, mergeTheoryModules } from "./content-registry";
import { applyLabEdits, applyLessonEdits, contentEditKey, contentEditPrefix, readContentEdits } from "./content-customizations";
import type { ContentEdit } from "./content-customizations";
import { Dashboard } from "./dashboard";
import type { LearningProgress } from "./dashboard";
import type { TheoryModule } from "./domain";
import { getLessonNote } from "./domain";
import { buildLearningConnections } from "./learning-connections";
import { loadBuiltInQuestionBank } from "./question-bank";
import { defaultQuestionLanguage, questionLanguageSchema, questionLanguageSetting } from "./question-language";
import { QuestionLanguageContext, QuestionLanguageSelect } from "./question-language-select";
import { createExamSession, restoreExamQuestions } from "./quiz-session";
import { isQuestionAnswered, scoreQuestions } from "./saa-data";
import type { PracticeQuestion, QuizAnswers } from "./saa-data";
import { combineSaaBanks, createSaaExamPool } from "./saa-question-bank";
import { readSavedSaaBank, saaBankSetting } from "./saa-question-import";
import { parseStudyPlan, studyPlanKey } from "./study-plan";
import type { StudyTask } from "./study-plan";
import { destinations, readWorkspaceHistory, workspaceHistoryState } from "./workspace-navigation";
import type { NavigationTarget, SearchEntry, WorkspaceHistoryEntry } from "./workspace-navigation";
import { buildContentSearchEntries, readCertificationSearchEntries } from "./workspace-search";
import { WorkspaceShell } from "./workspace-shell";
import { Button, Icon, ViewHeading } from "@/components/hub-ui";

const MaterialLibrary = lazy(() => import("../materials/material-library").then(({ MaterialLibrary }) => ({ default: MaterialLibrary })));
const TheorySection = lazy(() => import("./theory-section").then(({ TheorySection }) => ({ default: TheorySection })));
const LessonReader = lazy(() => import("./lesson-reader").then(({ LessonReader }) => ({ default: LessonReader })));
const ExamView = lazy(() => import("./assessment-views").then(({ ExamView }) => ({ default: ExamView })));
const LabsView = lazy(() => import("./assessment-views").then(({ LabsView }) => ({ default: LabsView })));
const PracticeView = lazy(() => import("./assessment-views").then(({ PracticeView }) => ({ default: PracticeView })));
const AnalyticsView = lazy(() => import("./workspace-views").then(({ AnalyticsView }) => ({ default: AnalyticsView })));
const CertificationsView = lazy(() => import("./workspace-views").then(({ CertificationsView }) => ({ default: CertificationsView })));
const FlashcardsView = lazy(() => import("./workspace-views").then(({ FlashcardsView }) => ({ default: FlashcardsView })));
const KnowledgeView = lazy(() => import("./workspace-views").then(({ KnowledgeView }) => ({ default: KnowledgeView })));
const PlannerView = lazy(() => import("./workspace-views").then(({ PlannerView }) => ({ default: PlannerView })));
const SettingsView = lazy(() => import("./workspace-views").then(({ SettingsView }) => ({ default: SettingsView })));

export function CertificationHub() {
  const [target, setTarget] = useState<NavigationTarget>({ section: "overview" });
  const { section, itemId, practiceScope, openQuestionReader, returnToQuestion } = target;
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [activeCertificationId, setActiveCertificationId] = useState("");
  const activeId = useRef("");
  const [workspaceStatus, setWorkspaceStatus] = useState<"loading" | "ready" | "error">("loading");
  const [refreshKey, setRefreshKey] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">();
  const [questionLanguage, setQuestionLanguage] = useState(defaultQuestionLanguage);
  const [completedLabIds, setCompletedLabIds] = useState<string[]>([]);
  const [practiceAnswers, setPracticeAnswers] = useState<QuizAnswers>({});
  const [builtInQuestions, setBuiltInQuestions] = useState<PracticeQuestion[]>([]);
  const [questionBankError, setQuestionBankError] = useState(false);
  const [importedSaaQuestions, setImportedSaaQuestions] = useState<PracticeQuestion[]>([]);
  const [bookmarkedQuestionIds, setBookmarkedQuestionIds] = useState<string[]>([]);
  const [questionAnnotations, setQuestionAnnotations] = useState<Record<string, QuestionAnnotation>>({});
  const [questionModuleFilter, setQuestionModuleFilter] = useState("all");
  const [lastExamScore, setLastExamScore] = useState<number | null>(null);
  const [modules, setModules] = useState<TheoryModule[]>([]);
  const [contentEdits, setContentEdits] = useState<ContentEdit[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const initialProgress = useRef<CertificationWorkspaceState | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [examHistory, setExamHistory] = useState<ExamResult[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [planError, setPlanError] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  const [backupBusy, setBackupBusy] = useState(false);
  const [showCertificationForm, setShowCertificationForm] = useState(false);
  const [editingCertification, setEditingCertification] = useState<Certification>();
  const [certificationPending, setCertificationPending] = useState(false);
  const [certificationFormError, setCertificationFormError] = useState("");
  const [examQuestions, setExamQuestions] = useState<PracticeQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<QuizAnswers>({});
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);
  const [examStartedAt, setExamStartedAt] = useState<number | null>(null);
  const [examSessionDuration, setExamSessionDuration] = useState<number | null>(null);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const submitted = useRef(false);
  const requestedFocus = useRef<NavigationTarget | null>(null);
  const historyEntry = useRef<WorkspaceHistoryEntry | null>(null);
  const activeCertification = certifications.find(({ id }) => id === activeCertificationId);
  const { assessment } = getLearningContent(activeCertificationId);
  const isSaa = activeCertificationId === saaCertificationId;
  const { questions, examPool, labs, learningModules, connections, restorableLabIds } = useMemo(() => {
    const content = getLearningContent(activeCertificationId);
    const questions = isSaa ? combineSaaBanks(builtInQuestions, importedSaaQuestions) : builtInQuestions;
    const labs = applyLabEdits(content.labs, contentEdits);
    const learningModules = applyLessonEdits(modules, contentEdits);
    const restorableLabIds = new Set(contentEdits.filter((edit) =>
      edit.kind === "lab" && content.labs.some((lab) => lab.id === edit.id)).map(({ id }) => id));
    return {
      questions,
      examPool: isSaa ? createSaaExamPool(questions) : questions,
      labs,
      learningModules,
      restorableLabIds,
      connections: buildLearningConnections(learningModules, labs, questions, isSaa),
    };
  }, [activeCertificationId, builtInQuestions, contentEdits, importedSaaQuestions, isSaa, modules]);
  const studyModes = assessment?.studyModes === true;
  const translationLanguages = useMemo(() => [...new Set(questions.flatMap(({ translations }) =>
    Object.keys(translations ?? {})))].sort(), [questions]);
  const examQuestionCount = Math.min(assessment?.examSize ?? 0, examPool.length);
  const examDurationSeconds = assessment?.durationSeconds ?? null;
  const readingModule = section === "theory" && workspaceStatus === "ready"
    ? learningModules.find((module) => module.lessons.some((lesson) => lesson.id === itemId))
    : undefined;
  const readingLesson = readingModule?.lessons.find((lesson) => lesson.id === itemId);
  const readingLessonEdit = readingLesson && contentEdits.find((edit) => edit.kind === "lesson" && edit.id === readingLesson.id);

  const reportStorageError = useCallback((message: string, error: unknown) => {
    console.error(message, error);
    setStorageError(message);
  }, []);
  const focusCertificationVendor = useCallback((input: HTMLInputElement | null) => {
    input?.focus();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function initializeWorkspace() {
      try {
        await certificationRepository.initialize();
        const [savedCertifications, selectedId, savedTheme, savedQuestionLanguage] = await Promise.all([
          certificationRepository.listCertifications(),
          certificationRepository.getSetting("activeCertificationId"),
          certificationRepository.getSetting("theme"),
          certificationRepository.getSetting(questionLanguageSetting),
        ]);
        if (cancelled) return;
        const available = savedCertifications.length ? savedCertifications : builtInCertifications;
        const selected = available.find((item) => item.id === selectedId)
          ?? available.find((item) => item.id === builtInCertifications[0].id)
          ?? available[0];
        setCertifications(available);
        activeId.current = selected.id;
        const position = readWorkspaceHistory(window.history.state)?.position ?? 0;
        const state = workspaceHistoryState({ section: "overview" }, selected.id, position);
        window.history.replaceState(state, "");
        historyEntry.current = state.certificationHub;
        setActiveCertificationId(selected.id);
        if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
        const savedLanguage = questionLanguageSchema.safeParse(savedQuestionLanguage);
        if (savedLanguage.success) setQuestionLanguage(savedLanguage.data);
      } catch (error) {
        if (cancelled) return;
        console.error("Could not open the learning database.", error);
        setWorkspaceStatus("error");
        setStorageError("Không thể mở dữ liệu học tập trên thiết bị này.");
      }
    }
    void initializeWorkspace();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!activeCertificationId) return;
    let cancelled = false;
    async function loadCertificationWorkspace() {
      try {
        const [saved, savedNotes, savedMaterials, savedHistory, savedFlashcards, savedPlan, savedBank, builtInBank, savedContent] = await Promise.all([
          certificationRepository.getWorkspaceState(activeCertificationId),
          certificationRepository.listNotes(activeCertificationId),
          certificationRepository.listMaterials(activeCertificationId),
          certificationRepository.listExamResults(activeCertificationId),
          certificationRepository.listFlashcards(activeCertificationId),
          certificationRepository.getSetting(studyPlanKey(activeCertificationId)),
          activeCertificationId === saaCertificationId ? certificationRepository.getSetting(saaBankSetting) : undefined,
          loadBuiltInQuestionBank(activeCertificationId).catch((error: unknown) => {
            console.error("Could not load the built-in question bank.", error);
            return null;
          }),
          certificationRepository.listSettings(contentEditPrefix(activeCertificationId)),
        ]);
        if (cancelled || activeId.current !== activeCertificationId) return;
        setBuiltInQuestions(builtInBank ?? []);
        setQuestionBankError(builtInBank === null);
        const loaded = {
          certificationId: activeCertificationId,
          completedLabIds: saved?.completedLabIds ?? [],
          completedLessonIds: saved?.completedLessonIds ?? [],
          practiceAnswers: saved?.practiceAnswers ?? {},
          bookmarkedQuestionIds: saved?.bookmarkedQuestionIds ?? [],
          questionAnnotations: saved?.questionAnnotations ?? {},
          lastExamScore: saved?.lastExamScore ?? null,
          modules: mergeTheoryModules(getLearningContent(activeCertificationId).modules, saved?.modules ?? []),
          updatedAt: saved?.updatedAt ?? "",
        };
        if (activeCertificationId === claudeDeveloperCertificationId && builtInBank) {
          const available = new Set(builtInBank.map(({ id }) => id));
          if (ccdvDefaultBookmarks.every((id) => available.has(id))) {
            loaded.bookmarkedQuestionIds = await certificationRepository.seedQuestionBookmarks(
              { ...loaded, modules: saved?.modules ?? [] }, ccdvBookmarkBatch, ccdvDefaultBookmarks,
            );
          }
        }
        if (cancelled || activeId.current !== activeCertificationId) return;
        initialProgress.current = loaded;
        setCompletedLabIds(loaded.completedLabIds);
        setCompletedLessonIds(loaded.completedLessonIds);
        setPracticeAnswers(loaded.practiceAnswers);
        setBookmarkedQuestionIds(loaded.bookmarkedQuestionIds);
        setQuestionAnnotations(loaded.questionAnnotations);
        setLastExamScore(loaded.lastExamScore);
        setModules(loaded.modules);
        const customizations = readContentEdits(activeCertificationId, savedContent);
        setContentEdits(customizations.edits);
        if (customizations.invalid) setStorageError("Một số bản chỉnh nội dung trên thiết bị không đọc được.");
        try {
          setImportedSaaQuestions(readSavedSaaBank(savedBank));
        } catch (error) {
          setImportedSaaQuestions([]);
          reportStorageError("Không thể đọc các câu hỏi SAA-C03 đã lưu trên thiết bị.", error);
        }
        setNotes(Object.fromEntries(savedNotes.map((note) => [note.lessonId, note.content])));
        setMaterials(savedMaterials);
        setExamHistory(savedHistory.sort((left, right) => right.completedAt.localeCompare(left.completedAt)));
        setFlashcards(savedFlashcards.sort((left, right) => right.createdAt.localeCompare(left.createdAt)));
        try {
          setTasks(parseStudyPlan(savedPlan));
          setPlanError(false);
        } catch {
          setTasks([]);
          setPlanError(true);
        }
        setWorkspaceStatus("ready");
      } catch (error) {
        if (cancelled || activeId.current !== activeCertificationId) return;
        initialProgress.current = null;
        setWorkspaceStatus("error");
        reportStorageError("Không thể tải dữ liệu của chứng chỉ đang chọn.", error);
      }
    }
    void loadCertificationWorkspace();
    return () => { cancelled = true; };
  }, [activeCertificationId, refreshKey, reportStorageError]);

  useEffect(() => {
    const initial = initialProgress.current;
    if (workspaceStatus !== "ready" || !initial || initial.certificationId !== activeCertificationId) return;
    if (initial.completedLabIds === completedLabIds && initial.completedLessonIds === completedLessonIds &&
      initial.practiceAnswers === practiceAnswers && initial.bookmarkedQuestionIds === bookmarkedQuestionIds &&
      initial.questionAnnotations === questionAnnotations && initial.lastExamScore === lastExamScore && initial.modules === modules) return;
    const snapshot = { certificationId: activeCertificationId, completedLabIds, completedLessonIds, practiceAnswers, bookmarkedQuestionIds, questionAnnotations, lastExamScore,
      modules: localTheoryModules(getLearningContent(activeCertificationId).modules, modules), updatedAt: new Date().toISOString() };
    initialProgress.current = snapshot;
    void certificationRepository.saveWorkspaceState(snapshot).catch((error: unknown) => {
      reportStorageError("Không thể lưu tiến độ học tập. Kiểm tra bộ nhớ của trình duyệt.", error);
    });
  }, [activeCertificationId, bookmarkedQuestionIds, completedLabIds, completedLessonIds, lastExamScore, modules, practiceAnswers, questionAnnotations, reportStorageError, workspaceStatus]);

  const submitExam = useCallback(() => {
    if (submitted.current || !examStartedAt || examQuestions.length === 0) return;
    submitted.current = true;
    const result = scoreQuestions(examQuestions, examAnswers);
    const record: ExamResult = {
      ...result, id: crypto.randomUUID(), certificationId: activeCertificationId, completedAt: new Date().toISOString(),
      review: studyModes ? {
        questions: examQuestions.map(({ id, options }) => ({ id, optionIds: options.map((option) => option.id) })),
        answers: examAnswers, flaggedIds: markedForReview,
      } : undefined,
    };
    setLastExamScore(record.percentage);
    setExamHistory((current) => [record, ...current]);
    setExamSubmitted(true);
    void certificationRepository.saveExamResult(record).catch((error: unknown) => {
      reportStorageError("Không thể lưu lịch sử thi thử.", error);
    });
  }, [activeCertificationId, examAnswers, examQuestions, examStartedAt, markedForReview, reportStorageError, studyModes]);

  useEffect(() => {
    if (examStartedAt === null || examSubmitted || examSessionDuration === null) return;
    const remaining = examStartedAt + examSessionDuration * 1000 - Date.now();
    const timeout = window.setTimeout(submitExam, Math.max(0, remaining));
    return () => window.clearTimeout(timeout);
  }, [examSessionDuration, examStartedAt, examSubmitted, submitExam]);

  function resetExam() {
    setExamQuestions([]);
    setExamAnswers({});
    setMarkedForReview([]);
    setExamStartedAt(null);
    setExamSessionDuration(null);
    setExamSubmitted(false);
    submitted.current = false;
  }

  function startExam(size: number) {
    if (size < 1 || size > examPool.length || (size !== examQuestionCount && !assessment?.examSizes?.includes(size))) return;
    const session = createExamSession(examPool, size, assessment?.shuffleOptions ?? false);
    resetExam();
    setExamQuestions(session.questions);
    setExamStartedAt(session.startedAt);
    setExamSessionDuration(examDurationSeconds);
    navigate({ section: "exam" });
  }

  function openExamReview(result: ExamResult) {
    if (!result.review || result.certificationId !== activeCertificationId) return;
    const restored = restoreExamQuestions(questions, result.review);
    if (!restored?.length || restored.length !== result.total) {
      setStorageError("Không thể mở chi tiết lượt thi này với bộ câu hỏi hiện tại.");
      return;
    }
    submitted.current = true;
    setExamQuestions(restored);
    setExamAnswers(result.review.answers);
    setMarkedForReview(result.review.flaggedIds);
    setExamStartedAt(Date.parse(result.completedAt));
    setExamSubmitted(true);
    navigate({ section: "exam" });
  }

  function saveQuestionAnnotation(id: string, annotation: QuestionAnnotation) {
    setQuestionAnnotations((current) => {
      const next = { ...current };
      if (annotation.note.trim() || annotation.highlights.length) next[id] = annotation;
      else delete next[id];
      return next;
    });
  }

  function clearQuestionHighlights() {
    setQuestionAnnotations((current) => Object.fromEntries(Object.entries(current).flatMap(([id, annotation]) => {
      if (annotation.highlights.length === 0) return [[id, annotation]];
      return annotation.note.trim() ? [[id, { ...annotation, highlights: [] }]] : [];
    })));
  }

  async function saveContentEdit(edit: ContentEdit) {
    await certificationRepository.saveSetting(contentEditKey(activeCertificationId, edit.kind, edit.id), JSON.stringify(edit));
    if (activeId.current !== activeCertificationId) return;
    setContentEdits((current) => {
      const index = current.findIndex(({ kind, id }) => kind === edit.kind && id === edit.id);
      return index === -1 ? [...current, edit] : current.map((item, position) => position === index ? edit : item);
    });
  }

  async function resetContentEdit(kind: ContentEdit["kind"], id: string) {
    await certificationRepository.deleteSetting(contentEditKey(activeCertificationId, kind, id));
    if (activeId.current === activeCertificationId) {
      setContentEdits((current) => current.filter((edit) => edit.kind !== kind || edit.id !== id));
    }
  }

  function applyNavigation(next: NavigationTarget) {
    if (next.certificationId && next.certificationId !== activeId.current) {
      if (examStartedAt && !examSubmitted && !window.confirm("Đổi chứng chỉ sẽ kết thúc bài thi mô phỏng đang làm. Tiếp tục?")) return false;
      const nextId = next.certificationId;
      activeId.current = nextId;
      setActiveCertificationId(nextId);
      setWorkspaceStatus("loading");
      setStorageError("");
      setQuestionModuleFilter("all");
      resetExam();
      void certificationRepository.saveSetting("activeCertificationId", nextId).catch((error: unknown) => {
        reportStorageError("Không thể lưu chứng chỉ đang chọn.", error);
      });
    }
    if (next.section === "practice" && (next.itemId || next.practiceScope)) setQuestionModuleFilter("all");
    requestedFocus.current = next;
    setTarget(next);
    return true;
  }

  function navigate(next: NavigationTarget) {
    const current = historyEntry.current;
    if (!current) {
      applyNavigation(next);
      return;
    }
    const state = workspaceHistoryState(next, next.certificationId ?? activeId.current, current.position + 1);
    const entry = state.certificationHub;
    if (!applyNavigation(entry.target)) return;
    const { hash, pathname, search } = window.location;
    if (!hash && JSON.stringify(entry.target) === JSON.stringify(current.target)) return;
    window.history.pushState(state, "", hash ? pathname + search : undefined);
    historyEntry.current = entry;
  }

  const restoreNavigation = useEffectEvent((event: PopStateEvent) => {
    const entry = readWorkspaceHistory(event.state);
    const current = historyEntry.current;
    if (!entry || !current) return;
    if (JSON.stringify(entry.target) !== JSON.stringify(current.target) && !applyNavigation(entry.target)) {
      window.history.go(current.position - entry.position);
      return;
    }
    historyEntry.current = entry;
  });

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => restoreNavigation(event);
    function navigateToFragment(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      const current = historyEntry.current;
      const hash = link.hash;
      const fragment = hash && document.getElementById(hash.slice(1));
      if (!current || !fragment) return;
      event.preventDefault();
      // Use pushState so the new fragment inherits the App Router's history state.
      if (hash !== window.location.hash) {
        const state = workspaceHistoryState(current.target, current.target.certificationId, current.position + 1);
        window.history.pushState(state, "", hash);
        historyEntry.current = state.certificationHub;
      }
      fragment.focus({ preventScroll: true });
      fragment.scrollIntoView();
    }
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("click", navigateToFragment);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", navigateToFragment);
    };
  }, []);

  function changeTheme(next: "light" | "dark") {
    setTheme(next);
    void certificationRepository.saveSetting("theme", next).catch((error: unknown) => {
      reportStorageError("Không thể lưu tùy chọn giao diện.", error);
    });
  }

  function changeQuestionLanguage(next: string) {
    setQuestionLanguage(next);
    void certificationRepository.saveSetting(questionLanguageSetting, next).catch((error: unknown) => {
      reportStorageError("Không thể lưu tùy chọn ngôn ngữ câu hỏi.", error);
    });
  }

  function changeNote(lessonId: string, content: string) {
    if (!activeCertificationId) return;
    setNotes((current) => ({ ...current, [lessonId]: content }));
    void certificationRepository.saveNote({
      id: `${activeCertificationId}:${lessonId}`,
      certificationId: activeCertificationId,
      lessonId,
      content,
      updatedAt: new Date().toISOString(),
    }).catch((error: unknown) => reportStorageError("Không thể lưu ghi chú.", error));
  }

  function openCertificationForm(item?: Certification) {
    setEditingCertification(item);
    setShowCertificationForm(true);
    setCertificationFormError("");
  }

  async function saveCertification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = customCertificationInputSchema.safeParse(values);
    if (!parsed.success) {
      setCertificationFormError(parsed.error.issues[0]?.message ?? "Thông tin chứng chỉ không hợp lệ.");
      return;
    }
    setCertificationPending(true);
    setCertificationFormError("");
    const certification = editingCertification
      ? { ...editingCertification, ...parsed.data }
      : { ...parsed.data, id: crypto.randomUUID(), isBuiltIn: false, createdAt: new Date().toISOString() };
    try {
      await certificationRepository.saveCertification(certification);
      setCertifications((current) => editingCertification
        ? current.map((item) => item.id === certification.id ? certification : item)
        : [...current, certification]);
      setShowCertificationForm(false);
      setEditingCertification(undefined);
      if (!editingCertification) navigate({ section: "overview", certificationId: certification.id });
    } catch (error) {
      console.error("Could not add a certification.", error);
      setCertificationFormError("Không thể lưu chứng chỉ. Vui lòng thử lại.");
    } finally {
      setCertificationPending(false);
    }
  }

  async function addMaterial(input: NewMaterialInput, labId?: string) {
    if (labId && !labs.some(({ id }) => id === labId)) throw new Error("Không tìm thấy lab của chứng chỉ này.");
    const material: LearningMaterial = { ...input, ...(labId ? { labId } : {}), id: crypto.randomUUID(), certificationId: activeCertificationId, createdAt: new Date().toISOString() };
    await certificationRepository.saveMaterial(material);
    if (activeId.current === activeCertificationId) setMaterials((current) => [material, ...current]);
  }

  async function linkLabMaterial(id: string, labId?: string, previousLabId?: string) {
    if (labId && !labs.some((lab) => lab.id === labId)) throw new Error("Không tìm thấy lab của chứng chỉ này.");
    const updated = await certificationRepository.setMaterialLab(id, activeCertificationId, labId, previousLabId);
    if (activeId.current === activeCertificationId) setMaterials((current) => current.map((item) => item.id === id ? updated : item));
  }

  async function deleteMaterial(id: string) {
    await certificationRepository.deleteMaterial(id);
    if (activeId.current === activeCertificationId) setMaterials((current) => current.filter((item) => item.id !== id));
  }

  async function saveFlashcard(input: Pick<Flashcard, "front" | "back">, previous?: Flashcard) {
    const now = new Date().toISOString();
    const card = { ...input, id: previous?.id ?? crypto.randomUUID(), certificationId: activeCertificationId, createdAt: previous?.createdAt ?? now, updatedAt: now };
    await certificationRepository.saveFlashcard(card);
    if (activeId.current === activeCertificationId) setFlashcards((current) => previous ? current.map((item) => item.id === card.id ? card : item) : [card, ...current]);
  }

  async function deleteFlashcard(id: string) {
    await certificationRepository.deleteFlashcard(id);
    if (activeId.current === activeCertificationId) setFlashcards((current) => current.filter((card) => card.id !== id));
  }

  async function savePlan(next: StudyTask[]) {
    if (planError) throw new Error("The saved study plan is invalid.");
    setTasks(next);
    try {
      await certificationRepository.saveSetting(studyPlanKey(activeCertificationId), JSON.stringify(next));
    } catch (error) {
      if (activeId.current === activeCertificationId) setTasks((current) => current === next ? tasks : current);
      throw error;
    }
  }

  async function exportBackup() {
    if (!window.confirm("Bản sao lưu có thể chứa tài liệu và ghi chú riêng tư. Hãy cất tệp ở nơi an toàn. Tiếp tục xuất?")) return;
    setBackupBusy(true);
    setBackupMessage("");
    setStorageError("");
    try {
      const backup = learningBackupSchema.parse(await certificationRepository.createBackup());
      const file = new Blob([JSON.stringify(backup)], { type: "application/json" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `certification-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupMessage("Đã xuất bản sao lưu.");
    } catch (error) {
      reportStorageError("Không thể xuất bản sao lưu. Kiểm tra dữ liệu rồi thử lại.", error);
    } finally {
      setBackupBusy(false);
    }
  }

  async function importBackup(file: File) {
    setBackupBusy(true);
    setBackupMessage("");
    setStorageError("");
    try {
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(await file.text());
      } catch {
        setStorageError("Không thể nhập tệp. Chọn bản sao lưu JSON hợp lệ của Certification Hub và thử lại.");
        return;
      }
      const parsed = learningBackupSchema.safeParse(parsedJson);
      if (!parsed.success) {
        setStorageError("Không thể nhập tệp. Chọn bản sao lưu JSON hợp lệ của Certification Hub và thử lại.");
        return;
      }
      const result = await certificationRepository.importBackup(parsed.data);
      setCertifications(await certificationRepository.listCertifications());
      const savedLanguage = questionLanguageSchema.safeParse(await certificationRepository.getSetting(questionLanguageSetting));
      if (savedLanguage.success) setQuestionLanguage(savedLanguage.data);
      setWorkspaceStatus("loading");
      setRefreshKey((current) => current + 1);
      setBackupMessage(`Đã nhập ${result.imported} mục. Giữ nguyên ${result.skipped} mục đã tồn tại.`);
    } catch (error) {
      reportStorageError("Không thể lưu dữ liệu đã nhập. Kiểm tra bộ nhớ của trình duyệt rồi thử lại.", error);
    } finally {
      setBackupBusy(false);
    }
  }

  const allLessons = learningModules.flatMap((module) => module.lessons);
  const scopedLesson = practiceScope?.kind === "lesson" ? allLessons.find(({ id }) => id === practiceScope.id) : undefined;
  const scopedLab = practiceScope?.kind === "lab" ? labs.find(({ id }) => id === practiceScope.id) : undefined;
  const completedLabQuestions = useMemo(() => {
    const byId = new Map(completedLabIds.flatMap((id) => connections.questionsByLab.get(id) ?? [])
      .map((question) => [question.id, question]));
    const related = [...byId.values()];
    return isSaa ? createSaaExamPool(related) : related;
  }, [completedLabIds, connections, isSaa]);
  const practiceContext = scopedLesson
    ? { selection: { kind: "lesson", id: scopedLesson.id } as const, title: scopedLesson.title, returnTarget: { section: "theory", itemId: scopedLesson.id } as const }
    : scopedLab
      ? { selection: { kind: "lab", id: scopedLab.id } as const, title: scopedLab.title, returnTarget: { section: "labs", itemId: scopedLab.id } as const }
      : practiceScope?.kind === "completedLabs"
        ? { selection: practiceScope, title: "Các lab đã hoàn thành", returnTarget: { section: "overview" } as const }
        : undefined;
  const practiceQuestions = scopedLesson ? connections.questionsByLesson.get(scopedLesson.id) ?? []
    : scopedLab ? connections.questionsByLab.get(scopedLab.id) ?? []
      : practiceScope?.kind === "completedLabs" ? completedLabQuestions : questions;
  const progress: LearningProgress = {
    lessons: { complete: allLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length, total: allLessons.length },
    labs: { complete: labs.filter((lab) => completedLabIds.includes(lab.id)).length, total: labs.length },
    questions: { complete: questions.filter((question) => isQuestionAnswered(question, practiceAnswers[question.id])).length, total: questions.length },
    lastExamScore,
  };

  const searchEntries: SearchEntry[] = [
    ...destinations.map(({ id, label }) => ({ section: id, title: label, detail: "Đi đến trang" })),
    ...certifications.map((item): SearchEntry => ({ section: "overview", certificationId: item.id, title: item.name, detail: [item.vendor, item.examCode].filter(Boolean).join(" · ") })),
    ...(workspaceStatus === "ready" ? buildContentSearchEntries({ modules: learningModules, labs, questions, notes, materials, flashcards, tasks }, questionLanguage) : []),
  ];
  const loadOtherSearchEntries = useCallback(() =>
    readCertificationSearchEntries(certifications.filter((item) => item.id !== activeCertificationId), questionLanguage),
  [activeCertificationId, certifications, questionLanguage]);
  const questionLanguageControl = <QuestionLanguageSelect value={questionLanguage} languages={translationLanguages} onChange={changeQuestionLanguage}/>;

  const certificationForm = showCertificationForm && (
    <form key={editingCertification?.id ?? "new"} id="hub-certification-form" className="hub-panel hub-form hub-certification-form" onSubmit={(event) => void saveCertification(event)}>
      <h2>{editingCertification ? "Sửa chứng chỉ" : "Thêm chứng chỉ"}</h2>
      <label>Nhà cung cấp<input ref={focusCertificationVendor} name="vendor" maxLength={100} required defaultValue={editingCertification?.vendor} placeholder="Ví dụ: Microsoft, Google Cloud"/></label>
      <label>Tên chứng chỉ<input name="name" maxLength={160} required defaultValue={editingCertification?.name}/></label>
      <label>Mã kỳ thi <span>(không bắt buộc)</span><input name="examCode" maxLength={40} defaultValue={editingCertification?.examCode} placeholder="Ví dụ: AZ-900"/></label>
      <label>Cấp độ <span>(không bắt buộc)</span><input name="level" maxLength={60} defaultValue={editingCertification?.level}/></label>
      <label className="hub-form-wide">Mô tả <span>(không bắt buộc)</span><input name="description" maxLength={500} defaultValue={editingCertification?.description} placeholder="Mục tiêu hoặc phiên bản kỳ thi"/></label>
      {certificationFormError && <p role="alert" className="hub-alert hub-form-wide">{certificationFormError}</p>}
      <div className="hub-actions hub-form-wide"><Button type="submit" variant="primary" disabled={certificationPending}>{certificationPending ? "Đang lưu…" : editingCertification ? "Lưu thay đổi" : "Tạo và mở"}</Button><Button disabled={certificationPending} onClick={() => { setShowCertificationForm(false); setCertificationFormError(""); }}>Hủy</Button></div>
    </form>
  );

  return <WorkspaceShell certification={activeCertification} certifications={certifications} section={section} reading={Boolean(readingLesson)} theme={theme} searchEntries={searchEntries} loadOtherSearchEntries={loadOtherSearchEntries} onNavigate={navigate} onThemeChange={() => {
    const effectiveTheme = theme ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    changeTheme(effectiveTheme === "dark" ? "light" : "dark");
  }}>
    {storageError && <div role="alert" className="hub-alert hub-alert-dismiss"><p>{storageError}</p>{workspaceStatus !== "error" && <Button variant="quiet" className="hub-icon-button" icon="close" aria-label="Bỏ thông báo" onClick={() => setStorageError("")}/>}</div>}
    {backupMessage && <p role="status" className="hub-notice">{backupMessage}</p>}
    {questionBankError && activeCertification && workspaceStatus === "ready" && <div role="alert" className="hub-alert hub-alert-dismiss">
      <p>Không thể tải ngân hàng câu hỏi {activeCertification.examCode || activeCertification.name}.</p>
      <Button onClick={() => { setWorkspaceStatus("loading"); setRefreshKey((current) => current + 1); }}>Thử lại</Button>
    </div>}
    <Suspense fallback={<p role="status" className="hub-loading">Đang mở trang…</p>}>
    <WorkspaceFocus target={target} requestedFocus={requestedFocus} pending={workspaceStatus === "loading" && section !== "settings"} reading={Boolean(readingLesson)}/>
    {section === "settings" ? <SettingsView theme={theme} questionLanguageControl={questionLanguageControl} pending={backupBusy} onSetTheme={changeTheme} onExport={() => void exportBackup()} onImport={(file) => void importBackup(file)}/>
      : workspaceStatus === "loading" ? <div className="hub-loading" role="status"><span className="hub-tile"><Icon name="logo"/></span><h1 id="hub-view-title" tabIndex={-1}>Đang mở không gian học tập</h1><p>Đang đọc dữ liệu lưu trên thiết bị…</p></div>
      : workspaceStatus === "error" || !activeCertification ? <div className="hub-section-stack"><ViewHeading title="Không thể mở không gian học tập">Kiểm tra quyền lưu trữ của trình duyệt rồi tải lại.</ViewHeading><div><Button onClick={() => window.location.reload()}>Tải lại</Button></div></div>
      : <QuestionLanguageContext value={questionLanguage}>
        {section === "overview" && <Dashboard certification={activeCertification} modules={learningModules} completedLessonIds={completedLessonIds} progress={progress} tasks={tasks} examQuestionCount={examQuestionCount} examDurationSeconds={examDurationSeconds} recommendedCount={completedLabQuestions.length} onNavigate={navigate}/>}
        {section === "certifications" && <CertificationsView certifications={certifications} activeId={activeCertificationId} onOpen={(certificationId) => navigate({ section: "overview", certificationId })} onEdit={openCertificationForm} form={certificationForm} formOpen={showCertificationForm && !editingCertification} onToggleForm={() => showCertificationForm && !editingCertification ? setShowCertificationForm(false) : openCertificationForm()}/>}
        {section === "theory" && (readingModule && readingLesson ? (
          <LessonReader key={`${activeCertificationId}:${readingLesson.id}`} certification={activeCertification} lesson={readingLesson} module={readingModule}
            lessonContentUrl={getLearningDocumentUrl(activeCertificationId, "theory", readingLesson.id)}
            lessonMarkdown={readingLessonEdit?.kind === "lesson" ? readingLessonEdit.data.markdown : undefined}
            modules={learningModules} completedLessonIds={completedLessonIds} note={getLessonNote(notes, readingLesson.id)} labs={labs} connections={connections} returnToQuestion={returnToQuestion} onNavigate={navigate}
            onSaveLesson={(data) => saveContentEdit({ kind: "lesson", id: readingLesson.id, data })}
            onResetLesson={readingLessonEdit ? () => resetContentEdit("lesson", readingLesson.id) : undefined}
            onNoteChange={(value) => changeNote(readingLesson.id, value)} onToggleComplete={() => setCompletedLessonIds((current) =>
              current.includes(readingLesson.id) ? current.filter((id) => id !== readingLesson.id) : [...current, readingLesson.id])}/>
        ) : <div className="hub-section-stack"><ViewHeading title="Lộ trình học">Xây module, theo dõi bài học và ghi chú kiến thức.</ViewHeading>
          <TheorySection key={`${activeCertificationId}:${itemId ?? ""}`} selectedId={itemId} certification={activeCertification} modules={learningModules} completedLessonIds={completedLessonIds} notes={notes} labs={labs} connections={connections}
            onAddModule={(module) => setModules((current) => [...current, module])}
            onAddLesson={(moduleId, lesson) => setModules((current) => current.map((module) => module.id === moduleId ? { ...module, lessons: [...module.lessons, lesson] } : module))}
            onCompletedLessonIdsChange={setCompletedLessonIds} onNoteChange={changeNote} onNavigate={navigate}/>
        </div>)}
        {section === "knowledge" && <KnowledgeView key={activeCertificationId} modules={learningModules} notes={notes} onNavigate={navigate}/>}
        {section === "materials" && <div className="hub-section-stack"><ViewHeading title="Thư viện tài liệu">Tập hợp tệp và liên kết để học lại bất cứ lúc nào.</ViewHeading><MaterialLibrary key={activeCertificationId} certification={activeCertification} materials={materials} onAdd={addMaterial} onDelete={deleteMaterial}/></div>}
        {section === "flashcards" && <FlashcardsView key={`${activeCertificationId}:${itemId ?? ""}`} cards={flashcards} selectedId={itemId} onSave={saveFlashcard} onDelete={deleteFlashcard}/>}
        {section === "planner" && (planError ? <div className="hub-section-stack"><ViewHeading title="Kế hoạch học">Quản lý buổi học của chứng chỉ đang chọn.</ViewHeading><p role="alert" className="hub-alert">Dữ liệu kế hoạch đã lưu không hợp lệ. Bản ghi gốc vẫn còn trong thiết bị.</p></div> : <PlannerView key={activeCertificationId} tasks={tasks} onSave={savePlan}/>)}
        {section === "analytics" && <AnalyticsView progress={progress} history={examHistory}/>}
        {section === "labs" && <div className="hub-section-stack"><ViewHeading title="Thực hành lab">Áp dụng kiến thức qua các tình huống thực hành.</ViewHeading>
          <LabsView key={activeCertificationId} certificationId={activeCertificationId} labs={labs} connections={connections} materials={materials} completedLabIds={completedLabIds} targetLabId={itemId} returnToQuestion={returnToQuestion} restorableLabIds={restorableLabIds}
            onSaveLab={(id, data) => saveContentEdit({ kind: "lab", id, data })} onResetLab={(id) => resetContentEdit("lab", id)}
            onNavigate={navigate} onUpload={addMaterial} onLink={linkLabMaterial} toggleLab={(id) => setCompletedLabIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])}/>
        </div>}
        {section === "practice" && <div className="hub-section-stack">
          <ViewHeading title="Câu hỏi luyện tập">Trả lời từng câu và kiểm tra đáp án.</ViewHeading>
          {questions.length > 0 && questionLanguageControl}
          <PracticeView key={`${activeCertificationId}:${practiceScope?.kind ?? ""}:${scopedLesson?.id ?? scopedLab?.id ?? itemId ?? ""}`}
            targetQuestionId={itemId} openQuestionReader={openQuestionReader} labs={labs} questions={practiceQuestions} connections={connections} scope={practiceContext}
            practiceAnswers={practiceAnswers} setPracticeAnswers={setPracticeAnswers} questionModuleFilter={questionModuleFilter} setQuestionModuleFilter={setQuestionModuleFilter}
            questionAnnotations={questionAnnotations} saveQuestionAnnotation={saveQuestionAnnotation} onClearHighlights={clearQuestionHighlights}
            bookmarks={studyModes ? { ids: bookmarkedQuestionIds, onToggle: (id) => setBookmarkedQuestionIds((current) =>
              current.includes(id) ? current.filter((item) => item !== id) : [...current, id]) } : undefined} onNavigate={navigate}/>
        </div>}
        {section === "exam" && <div className="hub-section-stack">
          <ViewHeading title="Thi thử">Làm bài thi mô phỏng và xem lại đáp án sau khi nộp bài.</ViewHeading>
          {examQuestionCount > 0 && questionLanguageControl}
          <ExamView key={activeCertificationId} activeCertification={activeCertification} connections={connections} durationSeconds={examStartedAt === null ? examDurationSeconds : examSessionDuration} shuffleOptions={assessment?.shuffleOptions} examQuestionCount={examQuestionCount} examSizes={assessment?.examSizes} examHistory={examHistory} examStartedAt={examStartedAt} examSubmitted={examSubmitted} examQuestions={examQuestions} examAnswers={examAnswers} setExamAnswers={setExamAnswers} markedForReview={markedForReview} setMarkedForReview={setMarkedForReview} startExam={startExam} submitExam={submitExam} resetExam={resetExam} openExamReview={openExamReview} questionAnnotations={questionAnnotations} onNavigate={navigate}/>
        </div>}
      </QuestionLanguageContext>
    }
    </Suspense>
  </WorkspaceShell>;
}

function WorkspaceFocus({ target, requestedFocus, pending, reading }: {
  target: NavigationTarget;
  requestedFocus: RefObject<NavigationTarget | null>;
  pending: boolean;
  reading: boolean;
}) {
  useEffect(() => {
    if (pending || requestedFocus.current !== target) return;
    const frame = window.requestAnimationFrame(() => {
      const prefix = target.section === "exam" ? "exam" : "hub-item";
      const item = target.itemId ? document.getElementById(`${prefix}-${target.itemId}`) : null;
      if (item) {
        item.focus({ preventScroll: true });
        if (reading) window.scrollTo(0, 0);
        else item.scrollIntoView({ block: "start" });
      } else {
        document.getElementById("hub-view-title")?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      requestedFocus.current = null;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pending, reading, requestedFocus, target]);
  return null;
}
