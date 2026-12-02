import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { aifCertificationId, builtInCertifications, ckaCertificationId, claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "../src/modules/certifications/catalog";
import architectQuestions from "../public/question-banks/anthropic-ccar-f.json";
import claudeQuestions from "../public/question-banks/anthropic-ccdv-f.json";
import { ccdvDefaultBookmarks } from "../src/modules/learning/ccdv-bookmarks";
import saaQuestions from "../public/question-banks/aws-saa-c03.json";
import { saaTheoryModules } from "../src/modules/learning/saa-theory";

const labRoot = "./certifications/aws-saa-c03/labs/";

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
  await page.goto(`${labRoot}journal/?lab=kinesis-streaming`);
  const lab = page.locator("#hub-item-lab-journal-kinesis-streaming");
  await lab.getByRole("button", { name: "Chọn từ thư viện" }).click();
  await lab.getByRole("combobox", { name: "Tài liệu trong thư viện" }).selectOption({ label: fileName });
  await lab.getByRole("button", { name: "Gắn vào lab" }).click();
  await expect(lab.getByRole("status")).toHaveText("Đã gắn tài liệu vào lab.");
  await page.reload();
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
  await page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ }).click();
  await page.getByRole("list", { name: /^(Danh sách chứng chỉ|Certification list)$/ }).getByRole("button", { name: new RegExp(`^${examCode}`) }).click();
}

test("the certification picker loads all PNG badges and supports keyboard and mobile selection", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ });
  await expect(trigger).toContainText("SAA-C03");
  await expect(trigger.locator("img")).toHaveAttribute("src", /SAA-C03.*\.png$/i);
  await trigger.press("ArrowDown");
  const options = page.getByRole("list", { name: /^(Danh sách chứng chỉ|Certification list)$/ });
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
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
  const first = saaQuestions[0];
  const question = page.locator(`#hub-item-${first.id}`);
  await expect(language).toHaveValue("vi");
  await expect(question.getByRole("heading")).toHaveText(first.promptVi);
  await expect(question.getByText(first.options[0].translationVi, { exact: true })).toBeVisible();
  await expect(question.getByText(first.options[0].text, { exact: true })).toHaveCount(0);
  await language.selectOption("en");
  await expect(question.getByRole("heading")).toHaveText(first.prompt);
  await expect(question.getByText(first.options[0].translationVi, { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Practice questions" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(question.getByText(first.promptVi, { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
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
});

test("SAA links the queue lab to scoped practice and returns to the same question", async ({ page }) => {
  await page.goto(`${labRoot}decoupled-orders/`);
  const lab = page.locator("#hub-item-decoupled-orders");
  const labTitle = "Tách rời xử lý đơn hàng";
  await expect(lab.getByRole("heading", { name: "Kiểm tra kết quả" })).toBeVisible();
  const labPractice = lab.getByRole("button", { name: /^Luyện \d+ câu theo lab$/ });
  const labCount = Number((await labPractice.innerText()).match(/\d+/)?.[0]);
  expect(labCount).toBeGreaterThan(0);
  await labPractice.click();
  const scope = page.getByRole("region", { name: "Phạm vi luyện tập" });
  await expect(scope.getByRole("heading", { name: labTitle })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tất cả câu (" + labCount + ")" })).toBeVisible();
  const reader = page.locator(".question-study-card");
  const questionId = await reader.getAttribute("id");
  await expect(reader.getByText("Nội dung liên quan", { exact: true })).toHaveCount(0);
  await reader.getByRole("button", { name: "Hiện đáp án" }).click();
  await reader.getByText("Nội dung liên quan", { exact: true }).click();
  await reader.getByRole("button", { name: labTitle }).click();
  await lab.getByRole("button", { name: "Quay lại câu đang ôn" }).click();
  await expect(reader).toHaveAttribute("id", questionId!);
  await expect(reader).toBeFocused();
  await scope.getByRole("button", { name: "Quay lại nội dung" }).click();
  await expect(lab.getByRole("heading", { name: labTitle })).toBeVisible();
  await labPractice.click();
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
    workspaces: [{ ...blankWorkspace, completedLabIds: ["private-content"], completedLessonIds: [saaTheoryModules[0].lessons[0].id], lastExamScore: 80 }],
  };
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await navigation.getByRole("button", { name: "Cài đặt" }).click();
  const upload = page.locator('input[type="file"]');
  await upload.setInputFiles({ name: "v1-backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByRole("status").filter({ hasText: "Đã nhập 1 mục" })).toBeVisible();
  await navigation.getByRole("button", { name: "Tổng quan" }).click();
  await expect(page.getByRole("button", { name: /1\/\d+.*Lab đã hoàn thành/ })).toBeVisible();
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
  const certificationSelector = page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ });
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
  const certificationSelector = page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ });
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

test("website language defaults to Vietnamese and persists across certificates and reloads", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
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
  await expect(page.getByRole("heading", { name: "Cài đặt", level: 1 })).toBeVisible();
  await language.selectOption("en");
  await expect(page.getByRole("heading", { name: "Settings", level: 1 })).toBeVisible();
  await chooseCertification(page, claudeArchitectCertificationId);
  await page.getByRole("button", { name: "Open question bank" }).click();
  const architect = page.locator(`#hub-item-${architectQuestions[0].id}`);
  await expect(architect.getByRole("heading")).toHaveText(architectQuestions[0].prompt);
  await expect(architect.getByText(architectQuestions[0].options[0].translationVi, { exact: true })).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Open question bank" }).click();
  await expect(language).toHaveValue("en");
  await expect(architect.getByRole("heading")).toHaveText(architectQuestions[0].prompt);

  await language.selectOption("vi");
  await chooseCertification(page, saaCertificationId);
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Câu hỏi luyện tập", exact: true }).click();
  await expect(language).toHaveValue("vi");
  await expect(page.locator(`#hub-item-${saaQuestions[0].id}`).getByRole("heading")).toHaveText(saaQuestions[0].promptVi);
});

test("unsupported translations fall back to one complete original question", async ({ page }) => {
  const first = claudeQuestions[0];
  const translatedPrompt = "Comment organiser le code Claude pour faciliter la maintenance ?";
  await page.route("**/question-banks/anthropic-ccdv-f.json", (route) => route.fulfill({
    json: [{ ...first, promptVi: undefined, options: first.options.map((option) => ({ ...option, translationVi: undefined })),
      sourceLanguage: "en", translations: { fr: { prompt: translatedPrompt,
        options: Object.fromEntries(first.options.map(({ id }, index) => [id, `Proposition ${index + 1}`])) } } }, ...claudeQuestions.slice(1)],
  }));
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
  await expect(language.locator("option")).toHaveCount(2);
  const card = page.locator(`#hub-item-${first.id}`);
  await expect(card.getByRole("heading")).toHaveText(first.prompt);
  await expect(card.getByRole("heading")).toHaveAttribute("lang", "en");
  await expect(card.getByText(translatedPrompt, { exact: true })).toHaveCount(0);
  await expect(card.getByText(first.options[0].text, { exact: true })).toBeVisible();
});

test("an archived AIF-C01 theory history entry opens its lab journal", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, aifCertificationId);
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await expect(navigation.getByRole("button", { name: /Lộ trình học|Kho kiến thức/ })).toHaveCount(0);
  await page.evaluate((certificationId) => {
    history.pushState({ certificationHub: { position: 2, target: { certificationId, section: "theory", itemId: "rag-and-vector-search" } } }, "");
  }, aifCertificationId);
  await page.goBack();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Nhật ký lab", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Chưa có lab cho chứng chỉ này" })).toBeVisible();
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

test("browser back and forward restore lab journals, practice and certifications", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, aifCertificationId);
  const picker = page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ });
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await expect(picker).toContainText("AIF-C01");
  await navigation.getByRole("button", { name: "Nhật ký lab", exact: true }).click();
  const journal = page.getByRole("heading", { name: "Nhật ký lab", level: 1 });
  await expect(journal).toBeVisible();
  await navigation.getByRole("button", { name: "Câu hỏi luyện tập", exact: true }).click();
  const practice = page.getByRole("heading", { name: "Câu hỏi luyện tập", level: 1 });
  await expect(practice).toBeVisible();

  await page.goBack();
  await expect(journal).toBeVisible();
  await page.goBack();
  await expect(picker).toContainText("AIF-C01");
  await page.goBack();
  await expect(picker).toContainText("SAA-C03");
  await page.goForward();
  await expect(picker).toContainText("AIF-C01");
  await page.goForward();
  await expect(journal).toBeVisible();
  await page.goForward();
  await expect(practice).toBeVisible();
});

test("canceling a browser history certification switch keeps the running exam", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  const nav = page.getByRole("navigation", { name: "Điều hướng chính" });
  await nav.getByRole("button", { name: "Thi thử", exact: true }).click();
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  await expect(page.getByRole("heading", { name: "Bài thi mô phỏng đang diễn ra" })).toBeVisible();
  await page.goBack();
  const picker = page.getByRole("button", { name: /^(Chọn chứng chỉ|Choose certification)$/ });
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

test("SAA opens compact module lists and dedicated static docs with diagrams", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.goto("/");
  await page.getByRole("button", { name: "Mở phòng lab" }).click();
  await expect(page).toHaveURL(/\/certifications\/aws-saa-c03\/labs\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Thực hành AWS" })).toBeVisible();
  await expect(page.locator(".lab-module-card")).toHaveCount(4);
  await expect(page.locator("main pre")).toHaveCount(0);
  await page.getByRole("link", { name: /Thiết kế kiến trúc bảo mật/ }).click();
  await expect(page).toHaveURL(/\/modules\/secure-architectures\/$/);
  await expect(page.getByRole("link", { name: "Học lý thuyết bên ngoài" })).toHaveAttribute("href", /preporato\.com/);
  await page.getByRole("button", { name: "Đánh dấu đã học lý thuyết" }).click();
  await expect(page.getByRole("button", { name: "Đã học lý thuyết" })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByRole("button", { name: "Đã học lý thuyết" })).toHaveAttribute("aria-pressed", "true");
  const vpc = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Thiết kế VPC bảo mật" }) });
  await vpc.getByRole("link", { name: "Bắt đầu lab" }).click();
  await expect(page).toHaveURL(/\/labs\/secure-vpc\/$/);
  const reader = page.locator(".lab-document");
  await expect(reader.getByRole("heading", { level: 1, name: "Thiết kế VPC bảo mật" })).toBeVisible();
  const breadcrumb = page.getByRole("navigation", { name: "Đường dẫn lab" });
  await expect(breadcrumb.getByRole("link", { name: "Thiết kế kiến trúc bảo mật" })).toBeVisible();
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("Thiết kế VPC bảo mật");
  await expect(page.getByRole("navigation", { name: "Điều hướng chính" })).toBeHidden();
  const menu = page.getByRole("button", { name: "Mở menu" });
  await menu.click();
  await expect(page.getByRole("dialog", { name: "Menu không gian học tập" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(reader.locator("pre .hljs span").first()).toBeVisible();
  const diagram = reader.getByRole("img", { name: "Sơ đồ kiến trúc Mermaid" });
  await expect(diagram).toBeVisible();
  await expect.poll(() => diagram.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Chế độ đọc tập trung" }).click();
  await expect(page.getByRole("navigation", { name: "Điều hướng lab" })).toBeHidden();
  await page.getByRole("button", { name: "Thoát chế độ đọc" }).click();
  await expect(page.getByRole("navigation", { name: "Điều hướng lab" })).toBeVisible();
  await page.getByRole("navigation", { name: "Chuyển lab" }).getByRole("link", { name: /Lab tiếp theo/ }).click();
  await expect(page).toHaveURL(/\/labs\/private-content\/$/);
  await page.goBack();
  await expect(reader.getByRole("heading", { level: 1, name: "Thiết kế VPC bảo mật" })).toBeVisible();
  await page.goto(`${labRoot}enterprise-capstone/`);
  await expect(page.getByRole("heading", { level: 1, name: "Nền tảng dữ liệu doanh nghiệp đa tài khoản trên AWS" })).toBeVisible();
  const figure = page.getByRole("img", { name: "Sơ đồ kiến trúc nền tảng đặt chỗ" }).first();
  await expect.poll(() => figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.locator(".lab-document").getByRole("link", { name: "nền tảng bảo mật", exact: true }).click();
  await expect(page).toHaveURL(/\/labs\/secure-foundation\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Nền tảng đám mây doanh nghiệp an toàn" })).toBeVisible();
});

test("CKA opens its own static labs, switches language and persists verification evidence", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, ckaCertificationId);
  await page.getByRole("button", { name: "Mở phòng lab" }).click();
  await expect(page).toHaveURL(/\/certifications\/cncf-cka\/labs\/$/);
  await expect(page.getByRole("heading", { name: "Thực hành Kubernetes" })).toBeVisible();
  await expect(page.locator(".lab-module-card")).toHaveCount(5);
  await expect(page.locator(".lab-module-card").last()).toContainText("30% đề thi");
  await page.getByRole("link", { name: "Bắt đầu thực hành" }).click();
  await expect(page).toHaveURL(/\/certifications\/cncf-cka\/labs\/kind-sandbox\/$/);
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
  await language.selectOption("en");
  await expect(page.getByRole("heading", { level: 1, name: "Create a kind cluster" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Chuẩn bị" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Verification" })).toBeVisible();
  await language.selectOption("vi");
  const workflow = page.getByRole("region", { name: "Tiến độ thực hành" });
  await workflow.getByRole("button", { name: "Thực hành", exact: true }).click();
  await workflow.getByRole("button", { name: "Xác nhận lab" }).click();
  const dialog = page.getByRole("dialog", { name: "Xác nhận lab" });
  await dialog.getByLabel("Môi trường đã dùng").selectOption({ label: "Tự kiểm tra trên cluster thử nghiệm" });
  await dialog.getByLabel("Kết quả kiểm tra").fill("Hai node Ready, CoreDNS rollout thành công.");
  await dialog.getByRole("button", { name: "Lưu xác nhận và hoàn thành" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Mở nhật ký thực hành" }).click();
  await expect(page).toHaveURL(/\/cncf-cka\/labs\/journal\/\?lab=kind-sandbox$/);
  await page.reload();
  await expect(page.getByText("Hai node Ready, CoreDNS rollout thành công.")).toBeVisible();
  await page.goto(labRoot);
  await expect(page.getByRole("heading", { name: "Thực hành AWS" })).toBeVisible();
  await expect(page.getByText("Hai node Ready, CoreDNS rollout thành công.")).toHaveCount(0);
});

test("the dedicated IAM reader and journal work on a phone with one language at a time", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(`${labRoot}iam-users-groups-roles/#5-kiem-tra-ca-hai-danh-tinh`);
  const lab = page.locator("#hub-item-iam-users-groups-roles");
  await expect(lab.getByRole("link", { name: /Mở bài học nguồn/ })).toHaveAttribute("href", /preporato\.com\/study-guide/);
  await expect(lab.getByRole("heading", { name: "5. Kiểm tra cả hai danh tính" })).toBeVisible();
  const code = lab.locator(".learning-code").filter({ hasText: "aws s3api get-object" }).first();
  const pre = code.locator("pre");
  const original = await pre.textContent();
  const wrap = code.getByRole("button", { name: "Ngắt dòng" });
  await expect(wrap).toHaveAttribute("aria-pressed", "true");
  expect(await pre.evaluate((el) => el.scrollWidth)).toBe(await pre.evaluate((el) => el.clientWidth));
  await wrap.click();
  await expect(wrap).toHaveAttribute("aria-pressed", "false");
  expect(await pre.evaluate((el) => el.scrollWidth)).toBeGreaterThan(await pre.evaluate((el) => el.clientWidth));
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
    writeText: async (value: string) => { document.documentElement.dataset.copiedCommand = value; },
  } }));
  await code.getByRole("button", { name: "Sao chép" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-copied-command", original!);
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
  await language.selectOption("en");
  await expect(lab.getByRole("heading", { name: "5. Verify both identities" })).toBeVisible();
  await expect(lab.getByRole("heading", { name: "5. Kiểm tra cả hai danh tính" })).toHaveCount(0);
  await language.selectOption("vi");
  await lab.getByRole("link", { name: "Mở nhật ký thực hành" }).click();
  const journal = page.locator("#hub-item-lab-journal-iam-users-groups-roles");
  await expect(journal.getByRole("heading", { name: /Lab IAM về người dùng/ })).toBeVisible();
  await expect(journal.locator("pre")).toHaveCount(0);
  await journal.getByRole("button", { name: "Ghi nhật ký", exact: true }).click();
  const form = journal.getByRole("form", { name: "Ghi nhật ký lab" });
  await form.getByLabel("Ngày thực hành").fill("2026-01-01");
  await form.getByLabel("Ghi chép triển khai (Markdown)").fill("## Kết quả AWS\n\nPhiên role tải được tệp mẫu.");
  await form.getByRole("button", { name: "Lưu nhật ký" }).click();
  await expect(journal.getByRole("heading", { name: "Kết quả AWS" })).toBeVisible();
  await page.reload();
  await expect(journal.getByText("Phiên role tải được tệp mẫu.")).toBeVisible();
  await expect(journal.locator("time")).toHaveAttribute("datetime", "2026-01-01");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("button", { name: "Tìm kiếm trong không gian học tập" }).click();
  await page.getByRole("searchbox", { name: "Từ khóa tìm kiếm" }).fill("Phiên role tải được tệp mẫu");
  await page.getByRole("button", { name: /Lab IAM về người dùng.*Nhật ký thực hành/ }).click();
  await expect(journal).toBeFocused();
});

test("lab implementation verifies results separately from reading and unlocks its dependent lab", async ({ page }) => {
  await page.goto(`${labRoot}iam-role-prefix/#lab-evidence`);
  const workflow = page.getByRole("region", { name: "Tiến độ thực hành" });
  await expect(workflow.getByRole("button", { name: "Thực hành", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(workflow.getByRole("button", { name: "Xác nhận lab" })).toBeDisabled();
  await expect(workflow.getByText("Còn 1 điều kiện")).toBeVisible();
  await workflow.getByRole("link", { name: /Lab IAM về người dùng/ }).click();
  await expect(workflow.getByRole("status")).toHaveText("Chưa bắt đầu");
  await expect(workflow.getByRole("button", { name: "Tài liệu lab" })).toHaveAttribute("aria-pressed", "true");
  await workflow.getByRole("button", { name: "Thực hành", exact: true }).click();
  await expect(workflow.getByRole("status")).toHaveText("Chưa bắt đầu");
  await workflow.getByRole("button", { name: "Đánh dấu đang thực hành" }).click();
  await expect(workflow.getByRole("status")).toHaveText("Đang thực hành");
  const verify = workflow.getByRole("button", { name: "Xác nhận lab" });
  await verify.click();
  const dialog = page.getByRole("dialog", { name: "Xác nhận lab" });
  const environment = dialog.getByLabel("Môi trường đã dùng");
  await expect(environment).toBeFocused();
  await expect(environment).toHaveValue("");
  await dialog.getByLabel("Kết quả kiểm tra").fill("Đã đối chiếu kết quả trong bài mô phỏng.");
  await environment.selectOption("simulation");
  await dialog.getByRole("button", { name: "Lưu xác nhận và hoàn thành" }).click();
  await expect(dialog).toBeHidden();
  await expect(workflow.getByRole("status")).toHaveText("Mô phỏng đã tự xác nhận");
  const edit = workflow.getByRole("button", { name: "Sửa bằng chứng" });
  await edit.click();
  await expect(page.getByRole("dialog", { name: "Sửa bằng chứng" }).getByLabel("Môi trường đã dùng")).toHaveValue("simulation");
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await page.reload();
  await expect(workflow.getByRole("status")).toHaveText("Mô phỏng đã tự xác nhận");
  await page.goto(`${labRoot}iam-role-prefix/#lab-evidence`);
  await expect(workflow.getByText("Đủ điều kiện")).toBeVisible();
  await expect(workflow.getByRole("button", { name: "Xác nhận lab" })).toBeEnabled();
});

test("previously authored content and evidence remain readable without changing the official README", async ({ page }) => {
  await page.goto("/");
  const timestamp = "2026-01-01T00:00:00.000Z";
  const labId = "iam-users-groups-roles";
  const backup = {
    format: "certification-hub-backup", version: 1, exportedAt: timestamp,
    certifications: [], workspaces: [], notes: [], materials: [], flashcards: [], examResults: [],
    settings: [
      { key: `learning-content:aws-saa-c03:lab:${labId}`, value: JSON.stringify({
        kind: "lab", id: labId, data: { title: "Hướng dẫn đã sửa trên thiết bị", objective: "Sửa nhanh", domain: "",
          difficulty: "Cơ bản", duration: "40 phút", services: [], scenario: "", steps: [], region: "", costNote: "",
          markdown: "Nội dung riêng trước khi chuyển sang README." },
      }) },
      { key: "hands-on:aws-saa-c03:validation:secure-iam", value: JSON.stringify({
        kind: "validation", id: "secure-iam", data: { mode: "sandbox", evidence: "Kết quả sandbox cũ.", decision: "", inventory: "" },
      }) },
    ],
  };
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Cài đặt" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "old-lab-backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) });
  await expect(page.getByRole("status").filter({ hasText: "Đã nhập 2 mục" })).toBeVisible();
  await page.goto(`${labRoot}${labId}/`);
  await expect(page.getByRole("heading", { level: 1, name: /Lab IAM về người dùng/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sửa lab" })).toHaveCount(0);
  await expect(page.getByText("Sandbox đã tự xác nhận")).toBeVisible();
  await page.getByRole("link", { name: "Mở nhật ký thực hành" }).click();
  await expect(page.getByText("Kết quả sandbox cũ.")).toBeVisible();
  await page.getByText("Nội dung cá nhân đã lưu trước đây", { exact: true }).click();
  await expect(page.getByText("Nội dung riêng trước khi chuyển sang README.")).toBeVisible();
});

test("a custom lab can be created from a source URL and stays in its certification", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở nhật ký lab", exact: true }).click();
  await page.getByRole("button", { name: "Thêm lab", exact: true }).click();
  const labForm = page.getByRole("form", { name: "Tạo lab" });
  await labForm.getByLabel("Tên lab").fill("Lab thực hành Claude");
  await labForm.getByLabel("URL bài học hoặc nguồn tham khảo").fill("https://preporato.com/courses");
  await labForm.getByLabel("Mục tiêu thực hành").fill("Viết yêu cầu rõ ràng.");
  await labForm.getByRole("button", { name: "Tạo lab" }).click();
  const lab = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Lab thực hành Claude" }) });
  await expect(lab.getByRole("link", { name: "Mở bài học nguồn" })).toHaveAttribute("href", "https://preporato.com/courses");

  await page.reload();
  await page.getByRole("button", { name: "Mở nhật ký lab", exact: true }).click();
  await expect(lab).toBeVisible();
  await chooseCertification(page, saaCertificationId);
  await page.getByRole("button", { name: "Mở nhật ký thực hành", exact: true }).click();
  await expect(lab).toHaveCount(0);
});

test("Claude study supports the entire bank, saved bookmarks and fresh shuffled review", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const bank = page.locator('article[id^="hub-item-"]');
  await expect(page.getByRole("button", { name: "Tất cả câu (95)", exact: true })).toBeVisible();
  await expect(bank.first().getByRole("heading")).toHaveText(claudeQuestions[0].promptVi);
  await expect(page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true })).toBeVisible();
  await bank.first().getByRole("button", { name: "Bỏ đánh dấu", exact: true }).press("Enter");
  const visited = [];
  for (let index = 0; index < 10; index += 1) {
    visited.push(...await bank.locator("h3").allTextContents());
    if (index < 9) await page.getByRole("button", { name: "Trang sau", exact: true }).first().click();
  }
  expect(visited).toEqual(claudeQuestions.map(({ promptVi }) => promptVi));
  const added = claudeQuestions.slice(90).find(({ id }) => !ccdvDefaultBookmarks.includes(id))!;
  await page.locator(`#hub-item-${added.id}`).getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (28)", exact: true }).click();
  const marked = claudeQuestions.filter(({ id }, index) => id === added.id || (index !== 0 && ccdvDefaultBookmarks.includes(id)));
  await expect(bank.locator("h3")).toHaveText(marked.slice(0, 10).map(({ promptVi }) => promptVi));
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Trộn câu và đáp án", exact: true }).click();
  await expect(bank.locator("h3")).toHaveText(marked.slice(1, 11).map(({ promptVi }) => promptVi));
  await expect(bank.first().getByRole("button").nth(1)).toContainText(marked[1].options[1].translationVi);
  const correct = marked[1].options.find(({ id }) => id === marked[1].correctOptionId)!;
  await bank.first().getByRole("button").filter({ hasText: correct.translationVi }).click();
  await expect(bank.first().getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(bank.first().getByRole("status")).toHaveCount(0);
  await bank.first().getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(bank.first().getByRole("status")).toContainText("Chính xác");

  await page.getByRole("button", { name: "Tất cả câu (95)", exact: true }).click();
  await page.getByRole("button", { name: "Trộn câu và đáp án", exact: true }).click();
  await expect(bank.first().getByRole("heading")).toHaveText(claudeQuestions[1].promptVi);
  await expect(bank.first().getByRole("button").nth(1)).toContainText(claudeQuestions[1].options[1].translationVi);
  await expect(page.getByText("95 câu · Đã trộn")).toBeVisible();
});

test("Claude exam samples 53 questions, reveals answers on submit and fits a dark phone layout", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở khu vực thi thử" }).click();
  const language = page.getByRole("combobox", { name: /Ngôn ngữ trang web|Website language/ });
  await expect(page.getByText("53 câu ngẫu nhiên")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  const questions = page.locator('article[id^="exam-"]');
  await expect(questions).toHaveCount(53);
  const ids = await questions.evaluateAll((articles) => articles.map((article) => article.id));
  expect(new Set(ids).size).toBe(53);
  await expect(questions.first().getByRole("heading")).toHaveText(claudeQuestions[1].promptVi);
  await expect(questions.first().getByText(claudeQuestions[1].prompt, { exact: true })).toHaveCount(0);
  await expect(questions.first().getByRole("button").nth(1)).toContainText(claudeQuestions[1].options[1].translationVi);
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Bản dịch đáp án đúng", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Từ khóa ôn tập", { exact: true })).toHaveCount(0);
  const correct = claudeQuestions[1].options.find(({ id }) => id === claudeQuestions[1].correctOptionId)!;
  const choice = questions.first().getByRole("button").filter({ hasText: correct.translationVi });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await language.selectOption("en");
  await expect(questions.first().getByRole("heading")).toHaveText(claudeQuestions[1].prompt);
  await expect(questions.first().getByRole("button").filter({ hasText: correct.text })).toHaveAttribute("aria-pressed", "true");
  await expect(choice).toHaveCount(0);
  await language.selectOption("vi");
  await expect(page.getByText("Đã trả lời 1/53 câu", { exact: true })).toBeVisible();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Đã trả lời 0/53 câu", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Câu 1, chưa trả lời", exact: true })).toBeVisible();
  await choice.click();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByText("1/53 đúng · 2%")).toBeVisible();
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(53);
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
  await expect(questions.first().getByRole("button").first()).toContainText(claudeQuestions[1].options[1].translationVi);
  await expect(questions.first().getByRole("button").filter({ hasText: correct.translationVi })).toHaveAttribute("aria-pressed", "true");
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
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  await page.getByText("Bộ lọc và tìm kiếm").click();
  await page.getByLabel("Chủ đề", { exact: true }).selectOption({ label: "MCP, Skills và Claude Code" });
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button")).toHaveCount(12);
  await expect(page.getByRole("heading", { name: claudeQuestions[1].promptVi })).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm câu hỏi" }).fill("no-match");
  await expect(page.getByRole("heading", { name: "Không tìm thấy câu phù hợp" })).toBeVisible();
  await page.getByRole("button", { name: "Xóa bộ lọc" }).click();
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" }).getByRole("button")).toHaveCount(95);
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await expect(page.getByRole("heading", { name: claudeQuestions[1].promptVi })).toBeFocused();
  const prompt = page.locator('.question-study-card [data-question-field="translation:vi:prompt"]');
  const firstWords = claudeQuestions[1].promptVi.slice(0, 7);
  await prompt.evaluate((element, length) => {
    const selection = window.getSelection();
    const range = document.createRange();
    range.setStart(element.firstChild!, 0);
    range.setEnd(element.firstChild!, length);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, firstWords.length);
  await expect(page.getByRole("button", { name: "Dịch đoạn đang chọn" })).toBeDisabled();
  await page.getByLabel("Dịch Anh–Việt").fill("tool calling");
  await page.getByRole("button", { name: "Dịch đoạn đã nhập" }).click();
  await expect(page.getByText("Test translation: tool calling")).toBeVisible();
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
  await expect(page.getByRole("heading", { name: claudeQuestions[94].promptVi })).toBeFocused();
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
  await expect(page.getByRole("button", { name: "Tất cả câu (166)" })).toBeVisible();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  const question = page.locator(".question-study-card");
  await expect(question.getByRole("heading")).toHaveText(architectQuestions[0].promptVi);
  await expect(question.getByText(architectQuestions[0].prompt, { exact: true })).toHaveCount(0);
  for (const option of architectQuestions[0].options) {
    const button = question.getByRole("button").filter({ hasText: option.translationVi });
    await expect(button.getByText(option.translationVi, { exact: true })).toBeVisible();
  }
  await question.getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (1)" }).click();
  await page.getByRole("button", { name: "Trộn câu và đáp án" }).click();
  await question.getByRole("button").filter({ hasText: architectQuestions[0].options[0].translationVi }).click();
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
