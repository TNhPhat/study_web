# Implementation Plan — Study Web

**Branch** 001-practice-quizzes là mã tính năng Spec Kit. Git đang ở main cục bộ chưa có commit.  
**Date** 2026-12-21 · **Input** [Đặc tả](spec.md) · **Trạng thái** Thiết kế đề xuất, chưa triển khai.

## Summary

Một ứng dụng web tiếng Việt cho phép soạn đề từ Markdown, chia sẻ có phân quyền và học trên nhiều thiết bị. Dùng một dự án Next.js, Supabase Free lưu nội dung và ảnh, Better Auth quản lý tài khoản. Người học tự chạy prompt ở công cụ AI họ chọn. Xem [quyết định và chi phí](research.md).

## Technical Context

| Thành phần | Lựa chọn |
|---|---|
| Language/Version | TypeScript 5.9 strict, Node.js 22 LTS, Next.js 16 App Router, React 19, Tailwind CSS 4. Khóa bản vá tương thích trong package-lock khi khởi tạo |
| Primary Dependencies | Better Auth, Drizzle ORM, postgres.js, Supabase JS cho Storage, Zod, fflate, qrcode |
| Storage | PostgreSQL cho dữ liệu, private bucket cho PNG/JPEG. Không lưu ZIP gốc |
| Testing | Vitest cho bộ phân tích, chấm điểm và phân quyền. Kiểm thử tích hợp Postgres, Playwright cho trình duyệt và đổi thiết bị |
| Target Platform | Vercel, giao diện 360–1280 px và rộng hơn, bàn phím và cảm ứng |
| Project Type | Web toàn bộ trong một repo. API Node phía máy chủ xác minh từng thao tác |
| Performance Goals | Mục tiêu thử với 20 phiên đồng thời, p95 lưu lựa chọn dưới 1 giây khi dịch vụ đã khởi động. Bản xem trước 100 câu thuần chữ dưới 2 giây trên máy thử, đo riêng thời gian tải ảnh |
| Constraints | Ưu tiên không phát sinh phí, không gửi đề cho AI tự động, không công khai ảnh hoặc khóa đáp án. Không cam kết thi liên tục khi dịch vụ miễn phí tạm dừng |
| Scale/Scope | Thử nghiệm 100 tài khoản, 100 đề × 100 câu. Đây là bộ dữ liệu kiểm thử dự kiến, không phải công suất đã đo |

## Constitution Check

Trước thiết kế, .specify/memory/constitution.md chỉ là mẫu chưa phê chuẩn. Không có nguyên tắc riêng để áp dụng. Đối chiếu với FR-001–050 và SC-001–026. Sau thiết kế, các ràng buộc về liên kết tài khoản, dữ liệu cá nhân, đề có ảnh, quyền thu hồi và thời gian đã có hợp đồng và tình huống thử. Không có ngoại lệ cần phê duyệt. Kiểm thử sản phẩm chưa diễn ra.

## Project Structure

### Documentation (this feature)

Trong specs/001-practice-quizzes có [nghiên cứu](research.md), [mô hình dữ liệu](data-model.md), [API](contracts/api.md), [định dạng đề](contracts/import.md) và [hướng dẫn xác minh](quickstart.md).

### Source Code (repository root)

Cấu trúc dự kiến sau khi triển khai

~~~text
src/app/              trang đăng nhập, thư viện, soạn, học, kết quả, hồ sơ
src/app/api/          Route Handlers và callback xác thực
src/features/         import worker, editor, player, sharing
src/server/           session, quyền, truy vấn, chấm điểm, ảnh
src/db/               schema, ràng buộc, giao dịch
drizzle/              migration và tác vụ chốt bài
tests/                unit, integration, e2e và fixtures
~~~

**Structure Decision** Trình duyệt quản lý thao tác và xem trước. Máy chủ kiểm tra dữ liệu, quyền và kết quả. Không đưa đáp án vào dữ liệu trang của người làm trước khi được phép xem.

## Trình tự triển khai dự kiến

| Bước | Yêu cầu | Điều kiện chuyển bước |
|---|---|---|
| 1. Tài khoản và môn | FR-001–004, 011–012, 024–025 | Hai tài khoản tách biệt, đăng nhập và mở lại bản nháp |
| 2. Soạn, nhập và phiên bản | FR-005, 016–023, 030–033, 037–043, 047–048 | Nạp đề mẫu, duyệt phần AI, sửa bản chính mà vẫn giữ đề cũ |
| 3. Làm bài | FR-006–010, 013–015, 034–036, 044–046, 049–050 | Chấm đủ tập, tiếp tục trên thiết bị khác, chỉ Thi thử có giờ |
| 4. Chia sẻ | FR-026–029 | Thử URL, QR và quyền trực tiếp với ba người, kể cả thu hồi |
| 5. Kiểm chứng | SC-001–026 | Ghi kết quả thực nghiệm, kiểm tra dung lượng và phục hồi |

## Complexity Tracking

Không cần dịch vụ API riêng hoặc hàng đợi riêng. Phiên bản đề bất biến bảo vệ kết quả cũ. Tác vụ chốt bù dùng cùng giao dịch với nộp thủ công.
