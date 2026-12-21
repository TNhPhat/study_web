import { test, expect } from "@playwright/test";
import { account } from "../fixtures/accounts";
async function create(page: import("@playwright/test").Page) {
  const a = account();
  await page.goto("/");
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Đăng ký");
  await page.locator("input[name=username]").fill(a.username);
  await page.locator("input[name=email]").fill(a.email);
  await page.locator("input[name=password]").fill(a.password);
  await click("Tạo tài khoản");
  await click("Thêm môn học");
  await page.getByPlaceholder("Tên môn học").fill("Thống kê");
  await click("Tạo môn");
  await page.getByText("Thống kê", { exact: true }).first().click();
  await click("Thêm bài");
  return click;
}
test("shared image survives import and navigation on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const click = await create(page);
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("specs/001-practice-quizzes/de-context.zip");
  await expect(page.getByText("Không có câu cần xác nhận")).toBeVisible();
  await click("Hoàn tất");
  await click("Bắt đầu");
  await click("Bắt đầu học");
  const chart = page.getByAltText("Số sách đã đọc").first();
  await expect(chart).toBeVisible();
  await expect
    .poll(() => chart.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const url = await chart.getAttribute("src");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.getByText("Nhóm B", { exact: true }).first().click();
  await click("Kiểm tra");
  await click("Câu tiếp");
  await expect(chart).toHaveAttribute("src", url!);
});
test("register, create, practice, resume, grade and retry", async ({
  page,
}) => {
  const click = await create(page);
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("specs/001-practice-quizzes/de-mau.zip");
  await expect(page.getByText("Không có câu cần xác nhận")).toBeVisible();
  await click("Hoàn tất");
  await click("Bắt đầu");
  await click("Bắt đầu học");
  await page.getByText("1/2", { exact: true }).first().click();
  await click("Kiểm tra");
  await click("Câu tiếp");
  await click("Tạm dừng");
  await page.reload();
  await click("Tiếp tục học");
  await page.getByText("2/5", { exact: true }).click();
  await click("Nộp bài");
  await expect(page.getByText("50%", { exact: true })).toBeVisible();
  await click("Làm lại 1 câu sai");
  await click("Bắt đầu học");
  await expect(page.getByText("3/5", { exact: true })).toBeVisible();
});
test("only flagged questions appear and AI fragments require a decision", async ({
  page,
}) => {
  const click = await create(page);
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "quiz.md",
      mimeType: "text/markdown",
      buffer: Buffer.from(
        "# Test\n## Câu 1\n{{AI|trang 1|Một}} cộng một?\n- [?] Hai\n- [ ] Ba\n## Câu 2\nHai cộng hai?\n- [x] Bốn\n- [ ] Năm",
      ),
    });
  await expect(page.getByText("Câu 2", { exact: true })).toHaveCount(0);
  await click("Xem tất cả");
  await expect(page.getByText("Câu 2", { exact: true })).toBeVisible();
  await click("Thu gọn");
  await click("Giữ chữ đề xuất");
  await expect(page.getByPlaceholder("Đề bài")).toHaveValue("Một cộng một?");
  await page.getByRole("button", { name: /Dùng đáp án AI/ }).click();
  await expect(page.getByText("Không có câu cần xác nhận")).toBeVisible();
  const context = page.context();
  await test.step("owner compares stale changes and explicitly replaces only the draft", async () => {
    await click("Hoàn tất");
    await click("Chỉnh sửa");
    await page.getByPlaceholder("Tên bài").fill("Local title");
    const other = await context.newPage();
    await other.goto("/");
    await other.getByText("Thống kê", { exact: true }).first().click();
    await other
      .getByRole("button", { name: "Chỉnh sửa", exact: true })
      .first()
      .click();
    await other.getByPlaceholder("Tên bài").fill("Remote title");
    await other.getByRole("button", { name: "Hoàn tất", exact: true }).click();
    await expect(
      other.getByText("Remote title", { exact: true }).first(),
    ).toBeVisible();
    await click("Lưu nháp");
    await expect(page.getByPlaceholder("Tên bài")).toHaveValue("Local title");
    await expect(
      page.getByRole("alert").locator("textarea").last(),
    ).toHaveValue(/Remote title/);
    page.once("dialog", (d) => d.accept());
    await click("Ghi đè bản nháp");
    await expect(
      page.getByText("Local title", { exact: true }).first(),
    ).toBeVisible();
  });
});
