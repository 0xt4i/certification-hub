import { expect, test } from "@playwright/test";
import { saaCertificationId } from "../src/modules/certifications/catalog";
import { saaTheoryModules } from "../src/modules/learning/saa-theory";

test("the question filter fits a phone and the drawer restores keyboard focus", async ({ page }) => {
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
  await expect(page.getByRole("combobox", { name: "Lọc theo module" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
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
  const certificationSelector = page.getByRole("combobox", { name: "Chọn chứng chỉ" });
  const originalCertification = await certificationSelector.inputValue();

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

  await certificationSelector.selectOption(originalCertification);
  await expect(page.getByRole("heading", { name: "Tổng quan học tập" })).toBeVisible();
  await page.reload();
  await expect(certificationSelector).toHaveValue(originalCertification);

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
