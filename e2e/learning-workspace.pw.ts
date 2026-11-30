import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { aifCertificationId, builtInCertifications, claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "../src/modules/certifications/catalog";
import architectQuestions from "../public/question-banks/anthropic-ccar-f.json";
import claudeQuestions from "../public/question-banks/anthropic-ccdv-f.json";
import { ccdvDefaultBookmarks } from "../src/modules/learning/ccdv-bookmarks";
import saaQuestions from "../public/question-banks/aws-saa-c03.json";
import { saaTheoryModules } from "../src/modules/learning/saa-theory";

test("SAA lab can attach a saved Markdown file and accept a new upload without losing the library copy", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
  await nav.getByRole("button", { name: "Thư viện tài liệu", exact: true }).click();
  const fileName = "lab-001-kinesis-data-stream.md";
  await page.locator('input[type="file"]').setInputFiles({
    name: fileName, mimeType: "text/markdown", buffer: Buffer.from("## Các bước Kinesis\n\n1. [x] Xem lại đề bài"),
  });
  await page.getByRole("button", { name: "Lưu tài liệu" }).click();
  await page.getByRole("button", { name: `Xem ${fileName}`, exact: true }).click();
  let preview = page.getByRole("dialog", { name: fileName, exact: true });
  await expect(preview.getByRole("heading", { name: "Các bước Kinesis" })).toBeVisible();
  await preview.getByRole("button", { name: "Đóng tài liệu" }).click();
  await nav.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  const lab = page.locator("#hub-item-kinesis-streaming");
  await lab.getByRole("button", { name: "Chọn từ thư viện" }).click();
  await lab.getByRole("combobox", { name: "Tài liệu trong thư viện" }).selectOption({ label: fileName });
  await lab.getByRole("button", { name: "Gắn vào lab" }).click();
  await expect(lab.getByRole("status")).toHaveText("Đã gắn tài liệu vào lab.");
  await page.reload();
  await nav.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  await lab.getByRole("button", { name: `Xem ${fileName}`, exact: true }).click();
  preview = page.getByRole("dialog", { name: fileName, exact: true });
  await expect(preview.getByRole("heading", { name: "Các bước Kinesis" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await lab.getByRole("button", { name: "Tải tệp cho lab" }).click();
  await lab.locator('input[type="file"]').setInputFiles({
    name: "lab-extra.txt", mimeType: "text/plain", buffer: Buffer.from("Nội dung kiểm tra"),
  });
  await lab.getByRole("button", { name: "Lưu tài liệu" }).click();
  await expect(lab.getByRole("button", { name: "Xem lab-extra.txt", exact: true })).toBeVisible();
  await lab.getByRole("button", { name: `Gỡ ${fileName} khỏi lab` }).click();
  await expect(lab.getByRole("button", { name: `Xem ${fileName}`, exact: true })).toHaveCount(0);
  await nav.getByRole("button", { name: "Thư viện tài liệu", exact: true }).click();
  await expect(page.getByRole("button", { name: `Xem ${fileName}`, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Xem lab-extra.txt", exact: true })).toBeVisible();
});

async function chooseCertification(page: Page, id: string) {
  const { examCode } = builtInCertifications.find((certification) => certification.id === id)!;
  await page.getByRole("button", { name: "Chọn chứng chỉ", exact: true }).click();
  await page.getByRole("list", { name: "Danh sách chứng chỉ" }).getByRole("button", { name: new RegExp(`^${examCode}`) }).click();
}

test("the certification picker loads all PNG badges and supports keyboard and mobile selection", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Chọn chứng chỉ", exact: true });
  await expect(trigger).toContainText("SAA-C03");
  await expect(trigger.locator("img")).toHaveAttribute("src", /SAA-C03.*\.png$/i);
  await trigger.press("ArrowDown");
  const options = page.getByRole("list", { name: "Danh sách chứng chỉ" });
  await expect(options.getByRole("button").first()).toBeFocused();
  await expect(options.locator("img")).toHaveCount(4);
  for (const [code, filename] of [
    ["SAA-C03", /SAA-C03.*\.png$/i],
    ["AIF-C01", /AIF.*\.png$/i],
    ["CCAR-F", /claude-certified-architect-foundations.*\.png$/],
    ["CCDV-F", /claude-certified-developer-foundations.*\.png$/],
  ] as const) {
    const img = options.getByRole("button", { name: new RegExp(`^${code}`) }).locator("img");
    await expect(img).toHaveAttribute("src", filename);
    expect(await img.evaluate(async (element: HTMLImageElement) => { await element.decode(); return element.naturalWidth; })).toBeGreaterThan(0);
  }
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(options).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Mở menu" }).click();
  await chooseCertification(page, claudeArchitectCertificationId);
  await expect(page.getByRole("dialog", { name: "Menu không gian học tập" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Claude Certified Architect – Foundations" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the built-in SAA question bank fits a phone and the drawer restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();

  const menu = page.getByRole("button", { name: "Mở menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Menu không gian học tập" });
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();

  await menu.click();
  await drawer.getByRole("button", { name: "Câu hỏi luyện tập" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Câu hỏi luyện tập" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Tất cả câu (1345)" })).toBeVisible();
  await expect(page.locator("input[webkitdirectory]")).toHaveCount(0);
  await expect(page.locator('article[id^="hub-item-saa-"]')).toHaveCount(10);
  const language = page.getByLabel("Ngôn ngữ câu hỏi");
  const first = saaQuestions[0];
  const question = page.locator(`#hub-item-${first.id}`);
  await expect(language).toHaveValue("vi");
  await expect(question.getByRole("heading")).toHaveText(first.promptVi);
  await expect(question.getByText(first.options[0].translationVi, { exact: true })).toBeVisible();
  await expect(question.getByText(first.options[0].text, { exact: true })).toHaveCount(0);
  await language.selectOption("original");
  await expect(question.getByRole("heading")).toHaveText(first.prompt);
  await expect(question.getByText(first.options[0].translationVi, { exact: true })).toHaveCount(0);
  await language.selectOption("both:vi");
  await expect(question.getByRole("heading")).toHaveText(first.prompt);
  await expect(question.getByText(first.promptVi, { exact: true })).toBeVisible();
  await language.selectOption("vi");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await menu.click();
  await drawer.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(page.getByText("65 câu ngẫu nhiên", { exact: true })).toBeVisible();
  await expect(page.getByText("130 phút", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  await expect(page.locator('article[id^="exam-saa-"]')).toHaveCount(65);
  await expect(page.locator('article[id^="exam-saa-"] h3[lang="vi"]')).toHaveCount(65);
  await expect(page.getByText("Nội dung liên quan", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByText("Nội dung liên quan", { exact: true }).first()).toBeVisible();
});

test("SAA links the queue lesson, lab and scoped practice and returns to the same question", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  const lab = page.locator("#hub-item-decoupled-orders");
  const labTitle = "Tách rời xử lý đơn hàng";
  const lessonTitle = "SQS, retries, visibility timeout và DLQ";
  await lab.getByText(/^Lý thuyết liên quan/).click();
  await lab.getByRole("button", { name: lessonTitle }).click();
  await expect(page.getByRole("heading", { level: 1, name: lessonTitle })).toBeVisible();
  await page.getByRole("link", { name: "lab hàng đợi đơn hàng" }).click();
  await expect(lab.getByRole("heading", { name: "Kiểm tra kết quả" })).toBeVisible();
  await lab.getByRole("link", { name: "bài lý thuyết về SQS và visibility timeout" }).click();
  await expect(page.getByRole("heading", { level: 1, name: lessonTitle })).toBeVisible();

  const startPractice = page.getByRole("button", { name: /^Luyện \d+ câu theo bài$/ });
  const lessonCount = Number((await startPractice.innerText()).match(/\d+/)?.[0]);
  expect(lessonCount).toBeGreaterThan(0);
  await startPractice.click();
  const scope = page.getByRole("region", { name: "Phạm vi luyện tập" });
  await expect(scope.getByRole("heading", { name: lessonTitle })).toBeVisible();
  await expect(page.getByRole("button", { name: `Tất cả câu (${lessonCount})` })).toBeVisible();
  const reader = page.locator(".question-study-card");
  const questionId = await reader.getAttribute("id");
  await expect(reader.getByText("Nội dung liên quan", { exact: true })).toHaveCount(0);
  await reader.getByRole("button", { name: "Hiện đáp án" }).click();
  await reader.getByText("Nội dung liên quan", { exact: true }).click();
  await reader.getByRole("button", { name: labTitle }).click();
  await lab.getByRole("button", { name: "Quay lại câu đang ôn" }).click();
  await expect(scope.getByRole("heading", { name: lessonTitle })).toBeVisible();
  await expect(reader).toHaveAttribute("id", questionId!);
  await expect(reader).toBeFocused();

  await scope.getByRole("button", { name: "Quay lại nội dung" }).click();
  const lessonPractice = page.locator("#lesson-practice");
  await lessonPractice.getByRole("button", { name: "Mở lab" }).click();
  const labPractice = lab.getByRole("button", { name: /^Luyện \d+ câu theo lab$/ });
  const labCount = Number((await labPractice.innerText()).match(/\d+/)?.[0]);
  expect(labCount).toBeGreaterThan(0);
  await labPractice.click();
  await expect(scope.getByRole("heading", { name: labTitle })).toBeVisible();
  await expect(page.getByRole("button", { name: `Tất cả câu (${labCount})` })).toBeVisible();

  await scope.getByRole("button", { name: "Xem toàn bộ ngân hàng" }).click();
  await expect(page.getByRole("button", { name: "Tất cả câu (1345)" })).toBeVisible();
});

test("a version-1 backup restores SAA progress over an older blank workspace", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  const timestamp = "2026-01-01T00:00:00.000Z";
  const blankWorkspace = {
    certificationId: saaCertificationId,
    completedLabIds: [],
    completedLessonIds: [],
    practiceAnswers: {},
    lastExamScore: null,
    modules: saaTheoryModules,
    updatedAt: timestamp,
  };
  await page.evaluate((workspace) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("certification-hub", 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction("workspaces", "readwrite");
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
      transaction.objectStore("workspaces").put(workspace);
    };
  }), blankWorkspace);

  const backup = {
    format: "certification-hub-backup",
    version: 1,
    exportedAt: timestamp,
    certifications: [], notes: [], materials: [], flashcards: [], examResults: [], settings: [],
    workspaces: [{ ...blankWorkspace, completedLessonIds: [saaTheoryModules[0].lessons[0].id], lastExamScore: 80 }],
  };
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await navigation.getByRole("button", { name: "Cài đặt" }).click();
  const upload = page.locator('input[type="file"]');
  await upload.setInputFiles({ name: "v1-backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByRole("status").filter({ hasText: "Đã nhập 1 mục" })).toBeVisible();
  await navigation.getByRole("button", { name: "Tổng quan" }).click();
  await expect(page.getByRole("button", { name: /1\/33.*Bài học đã hoàn thành/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /80%.*Điểm thi thử gần nhất/ })).toBeVisible();

  await navigation.getByRole("button", { name: "Cài đặt" }).click();
  const conflictingBackup = { ...backup, workspaces: [{ ...backup.workspaces[0], lastExamScore: 10 }] };
  await upload.setInputFiles({ name: "v1-conflicting.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(conflictingBackup)) });
  await expect(page.getByRole("status").filter({ hasText: "Đã nhập 0 mục" })).toBeVisible();
  await navigation.getByRole("button", { name: "Tổng quan" }).click();
  await expect(page.getByRole("button", { name: /80%.*Điểm thi thử gần nhất/ })).toBeVisible();
});

test("keyboard search opens a saved plan from another certification after reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  const certificationSelector = page.getByRole("button", { name: "Chọn chứng chỉ", exact: true });
  await expect(certificationSelector).toContainText("SAA-C03");

  await navigation.getByRole("button", { name: "Chứng chỉ", exact: true }).click();
  await page.getByRole("button", { name: "Thêm chứng chỉ" }).click();
  await page.getByLabel("Nhà cung cấp").fill("Contoso");
  await page.getByLabel("Tên chứng chỉ").fill("Architecture Basics");
  await page.getByLabel("Mã kỳ thi").fill("CT-101");
  await page.getByRole("button", { name: "Tạo và mở" }).click();
  await expect(page.getByRole("heading", { name: "Architecture Basics" })).toBeVisible();

  await navigation.getByRole("button", { name: "Kế hoạch học" }).click();
  await page.getByLabel("Nội dung buổi học").fill("Ôn kiến trúc cơ bản");
  await page.getByLabel("Ngày học").fill("2026-12-01");
  await page.getByRole("button", { name: "Thêm buổi học" }).click();
  const task = page.getByRole("checkbox", { name: "Hoàn thành Ôn kiến trúc cơ bản" });
  await task.check();
  await expect(task).toBeEnabled();

  await chooseCertification(page, saaCertificationId);
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  await page.reload();
  await expect(certificationSelector).toContainText("SAA-C03");

  await page.keyboard.press("Control+k");
  const search = page.getByRole("searchbox", { name: "Từ khóa tìm kiếm" });
  await expect(search).toBeFocused();
  await search.fill("on kien truc co ban");
  await expect(page.getByRole("button", { name: /Ôn kiến trúc cơ bản.*CT-101/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(task).toBeChecked();
  await expect(page.locator(".hub-record").filter({ hasText: "Ôn kiến trúc cơ bản" })).toBeFocused();
});

test("search loads the question bank of another certification and opens the selected question", async ({ page }) => {
  await page.goto("/");
  const certificationSelector = page.getByRole("button", { name: "Chọn chứng chỉ", exact: true });
  await expect(certificationSelector).toContainText("SAA-C03");

  await page.keyboard.press("Control+k");
  const search = page.getByRole("searchbox", { name: "Từ khóa tìm kiếm" });
  const expected = claudeQuestions[0];
  await search.fill(expected.prompt.slice(0, 75));
  await page.getByRole("button", { name: /luồng điều khiển rối.*CCDV-F/ }).click();

  await expect(certificationSelector).toContainText("CCDV-F");
  const question = page.locator(`#hub-item-${expected.id}`);
  await expect(question.getByRole("heading")).toHaveText(expected.promptVi);
  await expect(question).toBeFocused();
});

test("settings follow the system theme until an explicit choice is saved", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  const settings = page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Cài đặt" });
  await settings.click();
  const dark = page.getByRole("button", { name: "Tối", exact: true });
  const light = page.getByRole("button", { name: "Sáng", exact: true });
  await expect(light).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await light.click();
  await expect(page.locator(".learning-shell")).toHaveCSS("color-scheme", "light");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  await settings.click();
  await expect(light).toHaveAttribute("aria-pressed", "true");
});

test("question language defaults to Vietnamese and persists across certificates and reloads", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const language = page.getByLabel("Ngôn ngữ câu hỏi");
  const expected = claudeQuestions[0];
  const question = page.locator(`#hub-item-${expected.id}`);
  const firstOption = expected.options[0];
  await expect(language).toHaveValue("vi");
  await expect(question.getByRole("heading")).toHaveText(expected.promptVi);
  await expect(question.getByRole("heading")).toHaveAttribute("lang", "vi");
  await expect(question.getByText(expected.prompt, { exact: true })).toHaveCount(0);
  await expect(question.getByText(firstOption.text, { exact: true })).toHaveCount(0);
  await expect(question.getByText(firstOption.translationVi, { exact: true })).toBeVisible();

  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Cài đặt", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hiển thị câu hỏi" })).toBeVisible();
  await language.selectOption("original");
  await chooseCertification(page, claudeArchitectCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const architect = page.locator(`#hub-item-${architectQuestions[0].id}`);
  await expect(architect.getByRole("heading")).toHaveText(architectQuestions[0].prompt);
  await expect(architect.getByText(architectQuestions[0].options[0].translationVi, { exact: true })).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await expect(language).toHaveValue("original");
  await expect(architect.getByRole("heading")).toHaveText(architectQuestions[0].prompt);

  await language.selectOption("vi");
  await chooseCertification(page, saaCertificationId);
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Câu hỏi luyện tập", exact: true }).click();
  await expect(language).toHaveValue("vi");
  await expect(page.locator(`#hub-item-${saaQuestions[0].id}`).getByRole("heading")).toHaveText(saaQuestions[0].promptVi);
});

test("question banks can offer an additional translated language with original fallback", async ({ page }) => {
  const first = claudeQuestions[0];
  const french = {
    prompt: "Comment organiser le code Claude pour faciliter la maintenance ?",
    options: Object.fromEntries(first.options.map(({ id }, index) => [id, `Proposition de test ${index + 1}`])),
  };
  await page.route("**/question-banks/anthropic-ccdv-f.json", (route) => route.fulfill({
    json: [{ ...first, sourceLanguage: "en", translations: { fr: french } }, ...claudeQuestions.slice(1)],
  }));
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const language = page.getByLabel("Ngôn ngữ câu hỏi");
  const card = page.locator(`#hub-item-${first.id}`);
  await language.selectOption("fr");
  await expect(card.getByRole("heading")).toHaveText(french.prompt);
  await expect(card.getByRole("heading")).toHaveAttribute("lang", "fr");
  await expect(card.getByText(first.promptVi, { exact: true })).toHaveCount(0);
  await expect(card.getByText(french.options[first.options[0].id], { exact: true })).toBeVisible();
  await expect(page.locator(`#hub-item-${claudeQuestions[1].id}`).getByRole("heading")).toHaveText(claudeQuestions[1].prompt);
  await language.selectOption("both:fr");
  await expect(card.getByRole("heading")).toHaveText(first.prompt);
  await expect(card.getByText(french.prompt, { exact: true })).toBeVisible();
});

test("the knowledge index shows AIF-C01 modules and filters by topic", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, aifCertificationId);
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Kho kiến thức" }).click();
  const index = page.getByRole("region", { name: "Chỉ mục bài học" });
  const modules = index.locator("details");
  await expect(modules).toHaveCount(5);
  await expect(index.getByRole("status")).toHaveText("5 module · 22 bài");
  const application = modules.filter({ has: page.locator("summary").filter({ hasText: "Ứng dụng foundation model" }) });
  const openRag = index.getByRole("button", { name: /^Mở bài học RAG, embedding/ });
  await expect(openRag).toBeHidden();
  await application.locator("summary").press("Enter");
  await expect(index.getByRole("heading", { name: "RAG và tùy chỉnh mô hình" })).toBeVisible();
  await expect(openRag).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  const search = index.getByRole("searchbox", { name: "Lọc bài học và ghi chú" });
  await search.fill("rag va tuy chinh mo hinh");
  await expect(index.getByRole("status")).toHaveText("1 module · 2 bài");
  await expect(modules).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await openRag.click();
  await expect(page.getByRole("heading", { level: 1, name: /^RAG, embedding/ })).toBeVisible();
});

test("AIF-C01 practice loads the bank, scores multiple answers and starts a timed simulation", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, aifCertificationId);
  const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
  await nav.getByRole("button", { name: "Câu hỏi luyện tập", exact: true }).click();
  await expect(page.getByRole("button", { name: "Tất cả câu (267)", exact: true })).toBeVisible();
  await page.getByText("Bộ lọc và tìm kiếm", { exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Tìm câu hỏi" });
  await search.fill("aif-1-016");
  const question = page.locator("#hub-item-aif-1-016");
  await expect(question.getByText("Chọn 2 đáp án", { exact: true })).toBeVisible();
  await question.getByRole("button", { name: /Amazon Transcribe/ }).click();
  await question.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(question.getByRole("status")).toContainText("Chưa chính xác");
  await question.getByRole("button", { name: "Ẩn đáp án", exact: true }).click();
  await question.getByRole("button", { name: /Amazon Rekognition/ }).click();
  await question.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(question.getByRole("status")).toContainText("Chính xác");
  await expect(question.getByText("Đáp án đúng", { exact: true })).toHaveCount(2);

  const collection = page.getByLabel("Bộ câu hỏi", { exact: true });
  await collection.selectOption("Bài test 3");
  await search.fill("aif-3-008");
  const threeAnswers = page.locator("#hub-item-aif-3-008");
  await expect(threeAnswers.getByText("Chọn 3 đáp án", { exact: true })).toBeVisible();
  for (const answer of [/Amazon Textract/, /Amazon Comprehend/, /summarization chatbot/]) {
    await threeAnswers.getByRole("button", { name: answer }).click();
  }
  await threeAnswers.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(threeAnswers.getByRole("status")).toContainText("Chính xác");
  await expect(threeAnswers.getByText("Đáp án đúng", { exact: true })).toHaveCount(3);

  await collection.selectOption("Bài test 4");
  await expect(threeAnswers).toHaveCount(0);
  await search.fill("aif-4-051");
  await expect(page.locator("#hub-item-aif-4-051").getByText("Chọn 2 đáp án", { exact: true })).toBeVisible();

  await collection.selectOption("Bài test 5");
  await search.fill("aif-5-056");
  await expect(page.locator("#hub-item-aif-5-056").getByRole("heading")).toContainText("few-shot examples");
  await search.fill("aif-5-058");
  await expect(page.locator('article[id^="hub-item-"]')).toHaveCount(0);

  await collection.selectOption("Bài test 6");
  await search.fill("aif-6-053");
  await expect(page.locator("#hub-item-aif-6-053").getByText("Chọn 2 đáp án", { exact: true })).toBeVisible();

  await nav.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(page.getByText("90 phút", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  await expect(page.getByRole("heading", { name: "Bài thi mô phỏng đang diễn ra" })).toBeVisible();
  await expect(page.locator('article[id^="exam-"]')).toHaveCount(65);
});

test("browser back and forward restore workspace sections, lessons and certifications", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, aifCertificationId);
  const picker = page.getByRole("button", { name: "Chọn chứng chỉ", exact: true });
  await expect(picker).toContainText("AIF-C01");
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Kho kiến thức" }).click();
  await page.getByRole("searchbox", { name: "Lọc bài học và ghi chú" }).fill("RAG, embedding");
  await page.getByRole("button", { name: /^Mở bài học RAG, embedding/ }).click();
  const lesson = page.getByRole("heading", { level: 1, name: /^RAG, embedding/ });
  await expect(lesson).toBeVisible();
  await page.getByRole("link", { name: "Tự kiểm tra", exact: true }).click();
  await expect(page).toHaveURL(/#lesson-section-tu-kiem-tra$/);
  await page.getByRole("button", { name: "Bài sau", exact: true }).click();
  const next = page.getByRole("heading", { level: 1, name: /^Pre-training, fine-tuning/ });
  await expect(next).toBeVisible();

  await page.goBack();
  await expect(lesson).toBeVisible();
  await expect(page).toHaveURL(/#lesson-section-tu-kiem-tra$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(lesson).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Kho kiến thức" })).toBeVisible();
  await page.goBack();
  await expect(picker).toContainText("AIF-C01");
  await page.goBack();
  await expect(picker).toContainText("SAA-C03");
  await page.goForward();
  await expect(picker).toContainText("AIF-C01");
  await page.goForward();
  await expect(page.getByRole("heading", { level: 1, name: "Kho kiến thức" })).toBeVisible();
  await page.goForward();
  await expect(lesson).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/#lesson-section-tu-kiem-tra$/);
  await page.goForward();
  await expect(next).toBeVisible();
});

test("canceling a browser history certification switch keeps the running exam", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
  await nav.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  await expect(page.getByRole("heading", { name: "Bài thi mô phỏng đang diễn ra" })).toBeVisible();
  await page.goBack();
  const picker = page.getByRole("button", { name: "Chọn chứng chỉ", exact: true });
  await expect(picker).toContainText("CCDV-F");

  const canceled = page.waitForEvent("dialog").then(async (dialog) => {
    expect(dialog.message()).toContain("Đổi chứng chỉ");
    await dialog.dismiss();
  });
  await page.goBack();
  await canceled;
  await expect(picker).toContainText("CCDV-F");
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Bài thi mô phỏng đang diễn ra" })).toBeVisible();
});

test("a module lesson opens the reader and keeps notes and progress when moving between lessons", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Lộ trình học" }).click();
  const secureModule = page.locator("#hub-item-secure-architectures");
  const moduleToggle = secureModule.getByRole("button", { name: /Bảo mật kiến trúc/ });
  await moduleToggle.click();
  await expect(secureModule.getByRole("heading", { name: "Danh tính và quyền truy cập" })).toBeHidden();
  await moduleToggle.click();
  await expect(secureModule.getByRole("heading", { name: "Danh tính và quyền truy cập" })).toBeVisible();
  await page.getByRole("button", { name: /IAM: users, groups, roles/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /IAM: users, groups, roles/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Mục tiêu học tập" })).toHaveAttribute("href", "#lesson-objective");
  const contents = page.getByRole("navigation", { name: "Mục lục bài học" });
  const designSection = contents.getByRole("link", { name: "Tình huống thiết kế" });
  await expect(designSection).toHaveAttribute("href", "#lesson-section-tinh-huong-thiet-ke");
  await designSection.click();
  await expect(page.getByRole("heading", { name: "Tình huống thiết kế" })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Danh sách bài học" }).getByRole("heading", { name: "Danh tính và quyền truy cập" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Bài trước" })).toBeDisabled();

  await page.getByRole("button", { name: "Thêm ghi chú" }).click();
  await page.getByRole("textbox", { name: /ghi chú của bạn/ }).fill("### Tóm tắt\n\nGhi chú thử nghiệm");
  await page.getByRole("button", { name: "Xong", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tóm tắt" })).toBeVisible();
  await page.getByRole("button", { name: "Đánh dấu hoàn thành" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");

  await page.getByRole("button", { name: "Bài sau" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Least privilege/ })).toBeVisible();
  await page.getByRole("button", { name: "Bài trước" }).click();
  await expect(page.getByText("Ghi chú thử nghiệm")).toBeVisible();
  await expect(page.getByRole("button", { name: "Đã hoàn thành", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Danh sách bài học" }).click();
  await expect(page.getByRole("navigation", { name: "Danh sách bài học" }).getByRole("button", { name: /IAM: users, groups, roles/ })).toHaveAttribute("aria-current", "page");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("button", { name: "Lộ trình học", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Lộ trình học" })).toBeVisible();
});

test("SAA theory and lab edits survive reload and can be restored independently", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Tiếp tục học", exact: true }).click();
  await page.getByRole("button", { name: "Thêm ghi chú" }).click();
  await page.locator("#lesson-note-input").fill("Ghi chú cá nhân về IAM.");
  await page.getByRole("button", { name: "Xong", exact: true }).click();
  await page.getByRole("button", { name: "Sửa bài lý thuyết" }).click();
  const lessonForm = page.getByRole("form", { name: "Chỉnh sửa bài lý thuyết" });
  await expect(lessonForm.getByLabel("Tên bài học")).toBeFocused();
  expect((await lessonForm.getByLabel("Nội dung Markdown").inputValue()).trim().length).toBeGreaterThan(0);
  await lessonForm.getByLabel("Tên bài học").fill("IAM theo cách của tôi");
  await lessonForm.getByLabel("Nội dung Markdown").fill("## Bản ôn IAM\n\n### Kiểm tra lại\n\nXem lại chính sách tài nguyên.\n\n## Bản ôn IAM\n\n| Dịch vụ | Công dụng |\n| --- | --- |\n| IAM | Quản lý quyền |");
  await lessonForm.getByRole("button", { name: "Lưu bài lý thuyết" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "IAM theo cách của tôi" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bản ôn IAM" })).toHaveCount(2);
  const contents = page.getByRole("navigation", { name: "Mục lục bài học" });
  await expect(contents.getByRole("link", { name: "Kiểm tra lại" })).toHaveAttribute("href", "#lesson-section-kiem-tra-lai");
  await expect(contents.getByRole("link", { name: "Bản ôn IAM" }).last()).toHaveAttribute("href", "#lesson-section-ban-on-iam-2");
  await expect(page.getByRole("table").getByText("Quản lý quyền")).toBeVisible();

  await page.locator("#lesson-practice").getByRole("button", { name: "Mở lab", exact: true }).click();
  const lab = page.locator("#hub-item-private-content");
  await lab.getByRole("button", { name: "Sửa lab" }).click();
  const labForm = lab.getByRole("form", { name: "Chỉnh sửa lab" });
  await labForm.getByLabel("Tên lab").fill(" ");
  await labForm.getByRole("button", { name: "Lưu lab" }).click();
  await expect(labForm.getByRole("alert")).toHaveText("Nhập tên lab.");
  await labForm.getByLabel("Tên lab").fill("Phân phối tài liệu riêng");
  await labForm.getByLabel("Các bước thực hành").fill("Chặn truy cập công khai.\nKiểm tra quyền đọc qua CloudFront.");
  await labForm.getByRole("button", { name: "Lưu lab" }).click();
  await expect(lab.getByRole("heading", { name: "Phân phối tài liệu riêng" })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Tiếp tục học", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Bản ôn IAM" })).toHaveCount(2);
  await expect(page.getByText("Ghi chú cá nhân về IAM.")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Khôi phục bài gốc" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /IAM: users, groups/ })).toBeVisible();
  await expect(contents.getByRole("link", { name: "Tình huống thiết kế" })).toBeVisible();
  await expect(page.getByText("Ghi chú cá nhân về IAM.")).toBeVisible();

  await page.locator("#lesson-practice").getByRole("button", { name: "Mở lab", exact: true }).click();
  await expect(lab.getByText("Kiểm tra quyền đọc qua CloudFront.", { exact: false })).toBeVisible();
  await lab.getByRole("button", { name: "Sửa lab" }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await labForm.getByRole("button", { name: "Khôi phục lab gốc" }).click();
  await expect(lab.getByRole("heading", { name: "Phân phối nội dung S3 riêng tư" })).toBeVisible();
});

test("a custom Claude lab can be linked to a custom theory lesson and stays in its certification", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  await page.getByRole("button", { name: "Thêm lab", exact: true }).click();
  const labForm = page.getByRole("form", { name: "Tạo lab" });
  await labForm.getByLabel("Tên lab").fill("Lab thực hành Claude");
  await labForm.getByLabel("Mục tiêu thực hành").fill("Viết yêu cầu rõ ràng.");
  await labForm.getByLabel("Tình huống").fill("Tóm tắt tài liệu trong một đoạn.");
  await labForm.getByLabel("Các bước thực hành").fill("Viết yêu cầu.\nĐối chiếu nội dung tóm tắt.");
  await labForm.getByRole("button", { name: "Tạo lab" }).click();
  await expect(page.getByRole("heading", { name: "Lab thực hành Claude" })).toBeVisible();

  await page.getByRole("button", { name: "Lộ trình học", exact: true }).click();
  await page.getByRole("button", { name: "Thêm module", exact: true }).click();
  await page.getByLabel("Tên module").fill("Module Claude cá nhân");
  await page.getByRole("button", { name: "Tạo module", exact: true }).click();
  await page.getByRole("button", { name: /Thêm bài học vào module/ }).click();
  await page.getByLabel("Tên bài học").fill("Lý thuyết yêu cầu rõ ràng");
  await page.getByRole("combobox", { name: /Lab liên quan/ }).selectOption({ label: "Lab thực hành Claude" });
  await page.getByRole("button", { name: "Thêm bài học", exact: true }).click();
  await page.getByRole("button", { name: "Sửa bài lý thuyết" }).click();
  await page.getByLabel("Nội dung Markdown").fill("## Tóm tắt có kiểm chứng");
  await page.getByRole("button", { name: "Lưu bài lý thuyết" }).click();
  await expect(page.getByRole("heading", { name: "Tóm tắt có kiểm chứng" })).toBeVisible();
  await page.getByRole("button", { name: "Mở lab", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lab thực hành Claude" })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lab thực hành Claude" })).toBeVisible();
  await chooseCertification(page, saaCertificationId);
  await page.getByRole("button", { name: "Thực hành lab", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lab thực hành Claude" })).toHaveCount(0);
});

test("Claude study supports the entire bank, saved bookmarks and fresh shuffled review", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByLabel("Ngôn ngữ câu hỏi").selectOption("original");
  const bank = page.locator('article[id^="hub-item-"]');
  await expect(page.getByRole("button", { name: "Tất cả câu (95)", exact: true })).toBeVisible();
  await expect(bank.first().getByRole("heading")).toHaveText(claudeQuestions[0].prompt);
  await expect(page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true })).toBeVisible();
  await bank.first().getByRole("button", { name: "Bỏ đánh dấu", exact: true }).press("Enter");
  const visited = [];
  for (let index = 0; index < 10; index += 1) {
    visited.push(...await bank.locator("h3").allTextContents());
    if (index < 9) await page.getByRole("button", { name: "Trang sau", exact: true }).first().click();
  }
  expect(visited).toEqual(claudeQuestions.map(({ prompt }) => prompt));
  const added = claudeQuestions.slice(90).find(({ id }) => !ccdvDefaultBookmarks.includes(id))!;
  await page.locator(`#hub-item-${added.id}`).getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true }).click();
  const marked = claudeQuestions.filter(({ id }, index) => id === added.id || (index !== 0 && ccdvDefaultBookmarks.includes(id)));
  await expect(bank.locator("h3")).toHaveText(marked.slice(0, 10).map(({ prompt }) => prompt));
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Trộn câu và đáp án", exact: true }).click();
  await expect(bank.locator("h3")).toHaveText(marked.slice(1, 11).map(({ prompt }) => prompt));
  await expect(bank.first().getByRole("button").nth(1)).toContainText(marked[1].options[1].text);
  const correct = marked[1].options.find(({ id }) => id === marked[1].correctOptionId)!;
  await bank.first().getByRole("button").filter({ hasText: correct.text }).click();
  await expect(bank.first().getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(bank.first().getByRole("status")).toHaveCount(0);
  await bank.first().getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(bank.first().getByRole("status")).toContainText("Chính xác");

  await page.getByRole("button", { name: "Tất cả câu (95)", exact: true }).click();
  await page.getByRole("button", { name: "Trộn câu và đáp án", exact: true }).click();
  await expect(bank.first().getByRole("heading")).toHaveText(claudeQuestions[1].prompt);
  await expect(bank.first().getByRole("button").nth(1)).toContainText(claudeQuestions[1].options[1].text);
  await expect(page.getByText("95 câu · Đã trộn")).toBeVisible();
});

test("Claude exam samples 53 questions, reveals answers on submit and fits a dark phone layout", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở khu vực thi thử" }).click();
  const language = page.getByLabel("Ngôn ngữ câu hỏi");
  await language.selectOption("both:vi");
  await expect(page.getByText("53 câu ngẫu nhiên")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  const questions = page.locator('article[id^="exam-"]');
  await expect(questions).toHaveCount(53);
  const ids = await questions.evaluateAll((articles) => articles.map((article) => article.id));
  expect(new Set(ids).size).toBe(53);
  await expect(questions.first().getByRole("heading")).toHaveText(claudeQuestions[1].prompt);
  await expect(questions.first().getByText(claudeQuestions[1].promptVi, { exact: true })).toBeVisible();
  await expect(questions.first().getByRole("button").nth(1)).toContainText(claudeQuestions[1].options[1].text);
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Bản dịch đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Từ khóa ôn tập", { exact: true })).toHaveCount(0);
  const correct = claudeQuestions[1].options.find(({ id }) => id === claudeQuestions[1].correctOptionId)!;
  const choice = questions.first().getByRole("button").filter({ hasText: correct.text });
  for (const option of claudeQuestions[1].options) {
    const button = questions.first().getByRole("button").filter({ hasText: option.text });
    await expect(button.getByText(option.translationVi, { exact: true })).toBeVisible();
  }
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await language.selectOption("vi");
  await expect(questions.first().getByRole("heading")).toHaveText(claudeQuestions[1].promptVi);
  await expect(questions.first().getByRole("button").filter({ hasText: correct.translationVi })).toHaveAttribute("aria-pressed", "true");
  await expect(choice).toHaveCount(0);
  await language.selectOption("both:vi");
  await expect(page.getByText("Đã trả lời 1/53 câu", { exact: true })).toBeVisible();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Đã trả lời 0/53 câu", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Câu 1, chưa trả lời", exact: true })).toBeVisible();
  await choice.click();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByText("1/53 đúng · 2%")).toBeVisible();
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(53);
  await expect(choice.getByText(correct.translationVi, { exact: true })).toBeVisible();
  await expect(choice.getByText("Đáp án đúng", { exact: true })).toBeVisible();
  await expect(questions.first().getByText(claudeQuestions[1].explanation, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(page.locator(".learning-shell")).toHaveCSS("color-scheme", "dark");
  await page.reload();
  await page.getByRole("button", { name: "Mở khu vực thi thử" }).click();
  await page.getByRole("button", { name: "Xem lại đề", exact: true }).click();
  await expect(page.getByText("1/53 đúng · 2%")).toBeVisible();
  await expect(questions).toHaveCount(53);
  expect(await questions.evaluateAll((articles) => articles.map((article) => article.id))).toEqual(ids);
  await expect(questions.first().getByRole("button").first()).toContainText(claudeQuestions[1].options[1].text);
  await expect(questions.first().getByRole("button").filter({ hasText: correct.text })).toHaveAttribute("aria-pressed", "true");
});

test("Claude practice finds English keywords case-insensitively and reveals the localized answer", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByText("Bộ lọc và tìm kiếm", { exact: true }).click();
  await page.getByRole("searchbox", { name: "Tìm câu hỏi" }).fill("SEPARATION OF CONCERNS");
  const expected = claudeQuestions[0];
  const card = page.locator(`#hub-item-${expected.id}`);
  await expect(page.locator('article[id^="hub-item-"]')).toHaveCount(1);
  await expect(card.getByText(expected.promptVi, { exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm câu hỏi" }).fill("luồng điều khiển rối");
  await expect(card.getByText(expected.promptVi, { exact: true })).toBeVisible();
  await expect(card.getByText("Từ khóa ôn tập", { exact: true })).toHaveCount(0);
  await card.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(card.getByText("separation of concerns", { exact: true })).toBeVisible();
  await expect(card.getByText(expected.explanation, { exact: true })).toBeVisible();
});

test("Claude single-question reader filters topics and keeps highlights and notes after reload", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Translator", {
      configurable: true,
      value: {
        create: async () => ({
          translate: async (text: string) => `Test translation: ${text}`,
          destroy() {},
        }),
      },
    });
  });
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByLabel("Ngôn ngữ câu hỏi").selectOption("original");
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  await page.getByText("Bộ lọc và tìm kiếm").click();
  await page.getByLabel("Chủ đề", { exact: true }).selectOption({ label: "MCP, Skills và Claude Code" });
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button")).toHaveCount(12);
  await expect(page.getByRole("heading", { name: claudeQuestions[1].prompt })).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm câu hỏi" }).fill("no-match");
  await expect(page.getByRole("heading", { name: "Không tìm thấy câu phù hợp" })).toBeVisible();
  await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button")).toHaveCount(95);
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await expect(page.getByRole("heading", { name: claudeQuestions[1].prompt })).toBeFocused();
  const prompt = page.locator(".question-study-card [data-question-field=prompt]");
  const firstWords = claudeQuestions[1].prompt.slice(0, 7);
  await prompt.evaluate((element, length) => {
    const selection = window.getSelection();
    const range = document.createRange();
    range.setStart(element.firstChild!, 0);
    range.setEnd(element.firstChild!, length);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, firstWords.length);
  await page.getByRole("button", { name: "Dịch đoạn đang chọn" }).click();
  await expect(page.getByText(`Test translation: ${firstWords}`)).toBeVisible();
  await page.getByRole("button", { name: "Tô sáng", exact: true }).click();
  await page.getByRole("button", { name: "Tô sáng đoạn đã chọn" }).click();
  await expect(prompt.locator("mark")).toHaveText(firstWords);
  await page.getByRole("button", { name: "Ghi chú", exact: true }).click();
  await page.getByLabel("Ghi chú cho câu này").fill("Nhớ chọn đúng transport MCP.");
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(page.getByText("Đáp án đúng", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Ẩn đáp án", exact: true }).click();
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  await page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button", { name: "Câu 2", exact: true }).click();
  await expect(prompt.locator("mark")).toHaveText(firstWords);
  await page.getByRole("button", { name: "Ghi chú", exact: true }).click();
  await expect(page.getByLabel("Ghi chú cho câu này")).toHaveValue("Nhớ chọn đúng transport MCP.");
  await page.evaluate(() => Object.defineProperty(window, "Translator", { configurable: true, value: undefined }));
  await page.getByRole("button", { name: "Dịch", exact: true }).click();
  await page.getByLabel("Dịch Anh–Việt").fill("tool calling");
  await page.getByRole("button", { name: "Dịch đoạn đã nhập" }).click();
  await expect(page.getByRole("link", { name: "Mở Google Dịch" })).toHaveAttribute("href", /text=tool%20calling/);
  await page.getByRole("button", { name: "Câu trước", exact: true }).click();
  await prompt.evaluate((element) => {
    const range = document.createRange();
    range.setStart(element.firstChild!, 0);
    range.setEnd(element.firstChild!, 7);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  });
  await page.getByRole("button", { name: "Tô sáng", exact: true }).click();
  await page.getByRole("button", { name: "Tô sáng đoạn đã chọn" }).click();
  await page.getByRole("button", { name: "Về danh sách", exact: true }).click();
  const marks = page.locator('article[id^="hub-item-"] mark');
  await expect(marks).toHaveCount(2);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Xóa tô sáng cho tất cả câu", exact: true }).click();
  await expect(marks).toHaveCount(0);
  await expect(page.getByRole("status").filter({ hasText: "Đã xóa tô sáng của tất cả câu trong chứng chỉ này." })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  await page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button", { name: "Câu 2", exact: true }).click();
  await expect(prompt.locator("mark")).toHaveCount(0);
  await page.getByRole("button", { name: "Ghi chú", exact: true }).click();
  await expect(page.getByLabel("Ghi chú cho câu này")).toHaveValue("Nhớ chọn đúng transport MCP.");
  await page.setViewportSize({ width: 390, height: 844 });
  const map = page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" });
  await map.getByRole("button", { name: /^Câu 95(?:,|$)/ }).click();
  await expect(page.getByRole("heading", { name: claudeQuestions[94].prompt })).toBeFocused();
  const cardTop = await page.locator(".question-study-card").evaluate((card) => card.getBoundingClientRect().top);
  expect(cardTop).toBeGreaterThanOrEqual(57);
  expect(cardTop).toBeLessThan(150);
  expect(await map.locator(".question-map").evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
});

test("Claude keeps an answered question hidden when returning to it during review", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  const first = claudeQuestions[0];
  const choice = page.getByRole("button").filter({ hasText: first.options.find(({ id }) => id === first.correctOptionId)!.translationVi });
  const questionMap = page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" });
  const correctAnswer = page.getByText("Đáp án đúng", { exact: true });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(correctAnswer).toHaveCount(0);
  await expect(page.getByText("Chính xác", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" })).toContainText("1/95 đã trả lời");
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(correctAnswer).toBeVisible();
  await expect(questionMap.getByRole("button", { name: /^Câu 1, đúng/ })).toHaveAttribute("data-result", "correct");
  await page.getByRole("button", { name: "Ẩn đáp án", exact: true }).click();
  await expect(correctAnswer).toHaveCount(0);
  await expect(questionMap.getByRole("button", { name: /^Câu 1, đã trả lời/ })).not.toHaveAttribute("data-result", /./);
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  const second = claudeQuestions[1];
  await page.getByRole("button").filter({ hasText: second.options.find(({ id }) => id !== second.correctOptionId)!.translationVi }).click();
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(correctAnswer).toBeVisible();
  await expect(questionMap.getByRole("button", { name: /^Câu 2, sai/ })).toHaveAttribute("data-result", "incorrect");
  await page.getByRole("button", { name: "Câu trước", exact: true }).click();
  await expect(correctAnswer).toHaveCount(0);
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(correctAnswer).toBeVisible();
});

test("CCAR-F reuses review controls and configurable mock exams with Vietnamese explanations", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeArchitectCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByLabel("Ngôn ngữ câu hỏi").selectOption("both:vi");
  await expect(page.getByRole("button", { name: "Tất cả câu (166)" })).toBeVisible();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  const question = page.locator(".question-study-card");
  await expect(question.getByRole("heading")).toHaveText(architectQuestions[0].prompt);
  await expect(question.getByText(architectQuestions[0].promptVi, { exact: true })).toBeVisible();
  for (const option of architectQuestions[0].options) {
    const button = question.getByRole("button").filter({ hasText: option.text });
    await expect(button.getByText(option.translationVi, { exact: true })).toBeVisible();
  }
  await question.getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (1)" }).click();
  await page.getByRole("button", { name: "Trộn câu và đáp án" }).click();
  await question.getByRole("button").filter({ hasText: architectQuestions[0].options[0].text }).click();
  await expect(question.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await question.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await question.getByText("Giải thích", { exact: true }).click();
  await expect(question.getByText(architectQuestions[0].explanation, { exact: true })).toBeVisible();
  await expect(question.getByText("Giải thích từng lựa chọn", { exact: true })).toBeVisible();
  const localizedAnswer = architectQuestions[0].options.find(({ id }) => id === architectQuestions[0].correctOptionId)!;
  await expect(question.getByText(localizedAnswer.translationVi!, { exact: true })).toBeVisible();
  await expect(question.getByText(architectQuestions[0].keywords[0], { exact: true })).toBeVisible();

  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Thi thử" }).click();
  const sizes = page.getByLabel("Số câu thi thử", { exact: true });
  await expect(sizes).toHaveValue("53");
  await sizes.selectOption("15");
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  const exam = page.locator('article[id^="exam-"]');
  await expect(exam).toHaveCount(15);
  const ids = await exam.evaluateAll((cards) => cards.map(({ id }) => id));
  expect(new Set(ids).size).toBe(15);
  const firstChoice = exam.first().getByRole("button").nth(1);
  await firstChoice.click();
  await firstChoice.click();
  await expect(firstChoice).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Giải thích từng lựa chọn", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByText("0/15 đúng · 0%")).toBeVisible();
  await expect(exam.first().getByText("Giải thích từng lựa chọn", { exact: true })).toBeVisible();
});
