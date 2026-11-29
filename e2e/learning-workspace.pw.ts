import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { builtInCertifications, claudeArchitectCertificationId, claudeDeveloperCertificationId, saaCertificationId } from "../src/modules/certifications/catalog";
import architectQuestions from "../src/modules/learning/ccar-f-questions.json";
import claudeQuestions from "../src/modules/learning/ccdv-f-questions.json";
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
  await expect(options.locator("img")).toHaveCount(3);
  for (const [code, filename] of [
    ["SAA-C03", /SAA-C03.*\.png$/i],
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
  await expect(page.locator('article[id^="hub-item-saa-"]')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await menu.click();
  await drawer.getByRole("button", { name: "Thi thử", exact: true }).click();
  await expect(page.getByText("65 câu ngẫu nhiên", { exact: true })).toBeVisible();
  await expect(page.getByText("130 phút", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  await expect(page.locator('article[id^="exam-saa-"]')).toHaveCount(65);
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

test("a module lesson opens the reader and keeps notes and progress when moving between lessons", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("button", { name: "Lộ trình học" }).click();
  await page.getByRole("button", { name: /IAM: users, groups, roles/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /IAM: users, groups, roles/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Mục tiêu học tập" })).toHaveAttribute("href", "#lesson-objective");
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

test("Claude study supports the entire bank, saved bookmarks and fresh shuffled review", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  const bank = page.locator('article[id^="hub-item-"]');
  await expect(page.getByRole("button", { name: "Tất cả câu (95)", exact: true })).toBeVisible();
  await expect(bank.first().getByRole("heading")).toHaveText(claudeQuestions[0].prompt);
  await bank.first().getByRole("button", { name: "Đánh dấu câu", exact: true }).press("Enter");
  const visited = [];
  for (let index = 0; index < 10; index += 1) {
    visited.push(...await bank.locator("h3").allTextContents());
    if (index < 9) await page.getByRole("button", { name: "Trang sau", exact: true }).first().click();
  }
  expect(visited).toEqual(claudeQuestions.map(({ prompt }) => prompt));
  await bank.last().getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await expect(page.getByRole("button", { name: "Đã đánh dấu (2)", exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (2)", exact: true }).click();
  await expect(bank.locator("h3")).toHaveText([claudeQuestions[0].prompt, claudeQuestions[94].prompt]);
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Trộn câu và đáp án", exact: true }).click();
  await expect(bank.locator("h3")).toHaveText([claudeQuestions[94].prompt, claudeQuestions[0].prompt]);
  await expect(bank.first().getByRole("button").nth(1)).toContainText(claudeQuestions[94].options[1].text);
  const correct = claudeQuestions[94].options.find(({ id }) => id === claudeQuestions[94].correctOptionId)!;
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
  await expect(page.getByText("53 câu ngẫu nhiên")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { Math.random = () => 0; });
  await page.getByRole("button", { name: "Bắt đầu bài thi thử" }).click();
  const questions = page.locator('article[id^="exam-"]');
  await expect(questions).toHaveCount(53);
  const ids = await questions.evaluateAll((articles) => articles.map((article) => article.id));
  expect(new Set(ids).size).toBe(53);
  await expect(questions.first().getByRole("heading")).toHaveText(claudeQuestions[1].prompt);
  await expect(questions.first().getByRole("button").nth(1)).toContainText(claudeQuestions[1].options[1].text);
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  const correct = claudeQuestions[1].options.find(({ id }) => id === claudeQuestions[1].correctOptionId)!;
  const choice = questions.first().getByRole("button").filter({ hasText: correct.text });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Đã trả lời 1/53 câu", { exact: true })).toBeVisible();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Đã trả lời 0/53 câu", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Câu 1, chưa trả lời", exact: true })).toBeVisible();
  await choice.click();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByText("1/53 đúng · 2%")).toBeVisible();
  await expect(page.getByText("Đáp án đúng", { exact: true })).toHaveCount(53);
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
});

test("Claude keeps an answered question hidden when returning to it during review", async ({ page }) => {
  await page.goto("/");
  await chooseCertification(page, claudeDeveloperCertificationId);
  await page.getByRole("button", { name: "Mở ngân hàng câu hỏi" }).click();
  await page.getByRole("button", { name: "Đọc từng câu" }).click();
  const choice = page.getByRole("button").filter({ hasText: claudeQuestions[0].options[0].text });
  const correctAnswer = page.getByText("Đáp án đúng", { exact: true });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(correctAnswer).toHaveCount(0);
  await expect(page.getByText("Chính xác", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Chuyển đến câu ôn tập" })).toContainText("1/95 đã trả lời");
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(correctAnswer).toBeVisible();
  await page.getByRole("button", { name: "Ẩn đáp án", exact: true }).click();
  await expect(correctAnswer).toHaveCount(0);
  await page.getByRole("button", { name: "Câu tiếp", exact: true }).click();
  await page.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await expect(correctAnswer).toBeVisible();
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
  await expect(question.getByRole("heading")).toHaveText(architectQuestions[0].prompt);
  await question.getByRole("button", { name: "Đánh dấu câu", exact: true }).click();
  await page.getByRole("button", { name: "Đã đánh dấu (1)" }).click();
  await page.getByRole("button", { name: "Trộn câu và đáp án" }).click();
  await question.getByRole("button").filter({ hasText: architectQuestions[0].options[0].text }).click();
  await expect(question.getByText("Đáp án đúng", { exact: true })).toHaveCount(0);
  await question.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
  await question.getByText("Giải thích", { exact: true }).click();
  await expect(question.getByText(architectQuestions[0].explanation, { exact: true })).toBeVisible();
  await expect(question.getByText("Giải thích từng lựa chọn", { exact: true })).toBeVisible();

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
