import { test, expect } from "@playwright/test";
import { account } from "../fixtures/accounts";
import type { BrowserContext, Page } from "@playwright/test";
let ownerCookies: Awaited<ReturnType<BrowserContext["cookies"]>> = [];
async function create(page: Page, subject = "Thống kê", recipient = false) {
  const a = account();
  await page.setViewportSize({
    width: page.viewportSize()?.width === 360 ? 360 : 1280,
    height: 800,
  });
  if (!recipient && ownerCookies.length)
    await page.context().addCookies(ownerCookies);
  await page.goto("/");
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  if (recipient || !ownerCookies.length) {
    await page.getByRole("button", { name: "Đăng ký", exact: true }).focus();
    await expect(
      page.getByRole("button", { name: "Đăng ký", exact: true }),
    ).toBeFocused();
    await click("Đăng ký");
    await page.locator("input[name=username]").fill(a.username);
    await page.locator("input[name=email]").fill(a.email);
    await page.locator("input[name=password]").fill(a.password);
    await click("Tạo tài khoản");
    await expect(
      page.getByRole("button", { name: "Thêm môn học", exact: true }).first(),
    ).toBeVisible();
    if (!recipient) ownerCookies = await page.context().cookies();
  }
  await click("Thêm môn học");
  await page.getByPlaceholder("Tên môn học").fill(subject);
  await click("Tạo môn");
  await page.getByText(subject, { exact: true }).first().click();
  await click("Thêm bài");
  return click;
}
test("shared image survives import and navigation on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const click = await create(page, "Biểu đồ");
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
  const click = await create(page, "Xác suất");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("specs/001-practice-quizzes/de-mau.zip");
  await expect(page.getByText("Không có câu cần xác nhận")).toBeVisible();
  await click("Hoàn tất");
  await click("Bắt đầu");
  await click("Bắt đầu học");
  await page.context().setOffline(true);
  await page.getByText("1/2", { exact: true }).first().click();
  await expect(page.getByRole("button", { name: "Thử lưu lại" })).toBeVisible();
  await page.context().setOffline(false);
  await expect(page.getByRole("button", { name: "Thử lưu lại" })).toHaveCount(
    0,
  );
  await click("Kiểm tra");
  await click("Câu tiếp");
  await click("Tạm dừng");
  await click("English");
  await expect(
    page.getByRole("button", { name: "Library", exact: true }).first(),
  ).toBeVisible();
  await click("Tiếng Việt");
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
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
  await page.addStyleTag({ content: "body{zoom:1.25}" });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(1280);
  await click("Xem tất cả");
  await expect(page.getByText("Câu 2", { exact: true })).toBeVisible();
  await click("Thu gọn");
  await click("English");
  await expect(page.getByPlaceholder("Question")).toHaveValue(/trang 1/);
  await click("Tiếng Việt");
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
test("subject QR, private copy, revocation and bilingual timed exam", async ({
  page,
  browser,
}) => {
  const click = await create(page, "Khoa học");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "quiz.md",
      mimeType: "text/markdown",
      buffer: Buffer.from(
        "# Biology\n## Câu 1\n" + "A".repeat(300) + "\n- [x] One\n- [ ] Two",
      ),
    });
  await click("Hoàn tất");
  await click("Chia sẻ môn");
  await page.locator("select[name=right]").selectOption("copy");
  await click("Cấp quyền");
  await expect(page.getByAltText("QR")).toBeVisible();
  const link = await page.locator("input[readonly]").inputValue();
  const other = await browser.newPage({
    viewport: { width: 360, height: 800 },
  });
  const tap = await create(other, "Cá nhân", true);
  await other.goto(link);

  other.once("dialog", (d) => d.accept("Bản sao"));
  await tap("Sao chép môn");
  await expect(other.getByRole("heading", { name: "Bản sao" })).toBeVisible();
  await click("Thu hồi");
  await expect(page.getByText("Thu hồi")).toHaveCount(0);
  await tap("Bắt đầu");
  await tap("Thi thử");
  await other.getByRole("checkbox").first().check();
  await tap("Bắt đầu thi");
  await expect(other.getByText("A".repeat(300), { exact: true })).toBeVisible();
  await tap("English");
  await expect(
    other.getByText("Mock Exam", { exact: true }).first(),
  ).toBeVisible();
  await tap("Tiếng Việt");
  await expect(other.getByText(/^\d+:\d\d$/).first()).toBeVisible();
  expect(
    await other.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await other.close();
});
test("Vietnamese prompt combinations, sample and explanation warnings", async ({
  page,
  context,
}) => {
  const { readFileSync } = await import("node:fs");
  const file = (n: string) =>
    readFileSync("specs/001-practice-quizzes/" + n, "utf8").replaceAll(
      "\r\n",
      "\n",
    );
  const click = await create(page, "Prompt");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const download = page.waitForEvent("download");
  await click("Tải đề mẫu ↓");
  expect(
    readFileSync(await (await download).path(), "utf8").replaceAll(
      "\r\n",
      "\n",
    ),
  ).toBe(file("de-mau.md"));
  await click("Xem prompt tiếng Việt");
  for (const [ai, extra] of [
    [false, false],
    [true, false],
    [true, true],
    [false, true],
  ]) {
    await page.getByLabel("AI chọn đáp án còn thiếu").setChecked(ai);
    await page.getByLabel("Kèm lời giải và nguồn").setChecked(extra);
    const expected = [
      file("prompt.txt"),
      ai && file("prompt-dap-an-ai.txt"),
      extra && file("prompt-giai-thich.txt"),
    ]
      .filter(Boolean)
      .join("\n\n");
    await click("Sao chép prompt");
    await expect
      .poll(() =>
        page.evaluate(async () =>
          (await navigator.clipboard.readText()).replaceAll("\r\n", "\n"),
        ),
      )
      .toBe(expected);
  }
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles([
      {
        name: "sample.md",
        mimeType: "text/markdown",
        buffer: Buffer.from(file("de-mau.md")),
      },
      {
        name: "giai-thich.md",
        mimeType: "text/markdown",
        buffer: Buffer.from(file("giai-thich.md") + "\n## Câu 2\nDuplicate"),
      },
    ]);
  await expect(page.getByRole("status")).toContainText("2");
  await page.getByText(/Lời giải đã nhập/).click();
  await expect(page.getByText(/Nguồn: Dữ kiện/).first()).toBeVisible();
  await click("Hoàn tất");
  await click("Bắt đầu");
  await click("Bắt đầu học");
  await expect(page.getByText(/Nguồn: Dữ kiện/)).toHaveCount(0);
  await page.context().setOffline(true);
  await page.getByText("1/2", { exact: true }).first().click();
  await expect(page.getByRole("button", { name: "Thử lưu lại" })).toBeVisible();
  await page.context().setOffline(false);
  await expect(page.getByRole("button", { name: "Thử lưu lại" })).toHaveCount(
    0,
  );
  await click("Kiểm tra");
  await expect(page.getByText(/Nguồn: Dữ kiện/).first()).toBeVisible();
});
test("manual draft, image replacement, option and question ordering survive reopening", async ({
  page,
}) => {
  const click = await create(page, "Anatomy");
  await click("Soạn thủ công");
  await page.getByPlaceholder("Tên bài").fill("Editor");
  await page.getByPlaceholder("Đề bài").fill("First");
  await page.getByLabel("Phương án 1", { exact: true }).fill("One");
  await page.getByLabel("Phương án 2", { exact: true }).fill("Two");
  await click("Lưu nháp");
  await click("Chỉnh sửa");
  await page.getByLabel("Đáp án đúng 1", { exact: true }).check();
  const asset = "specs/001-practice-quizzes/images/context-01.png";
  await page.getByLabel("Ảnh phương án").first().setInputFiles(asset);
  const img = page.locator(".choice-edit img").first();
  await expect(img).toBeVisible();
  const old = await img.getAttribute("src");
  await page.getByLabel("Thay ảnh").first().setInputFiles(asset);
  await expect(img).not.toHaveAttribute("src", old!);
  await click("Chuyển xuống");
  await expect(page.getByLabel("Đáp án đúng 2", { exact: true })).toBeChecked();
  await click("+ Thêm câu hỏi");
  await page.getByPlaceholder("Đề bài").last().fill("Second");
  await page
    .getByRole("button", { name: "Đưa câu lên", exact: true })
    .last()
    .click();
  await expect(page.getByPlaceholder("Đề bài").first()).toHaveValue("Second");
  await click("Xóa câu");
  await click("Hoàn tất");
  await click("Bắt đầu");
  await click("Bắt đầu học");
  await expect(page.locator(".figure img").first()).toBeVisible();
  await page.getByText("Two", { exact: true }).first().click();
  await click("Kiểm tra");
  await expect(page.getByText(/Chưa đúng/).first()).toBeVisible();
});
