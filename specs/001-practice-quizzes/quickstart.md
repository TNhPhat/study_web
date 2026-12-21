# Kiểm chứng sau khi triển khai

Đây là quy trình dự kiến. Repo hiện có tài liệu thiết kế. Chỉ chạy sau khi đã có mã nguồn, package-lock, migration và các script tương ứng.

## Chuẩn bị

Dùng Node.js 22, npm, dự án Supabase thử nghiệm, bucket riêng và Google OAuth Web client. Cấu hình callback http://localhost:3000/api/auth/callback/google và URL tương ứng cho môi trường triển khai. Tạo .env.local từ .env.example với DATABASE_URL cho pooler, MIGRATION_DATABASE_URL cho migration, BETTER_AUTH_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SUPABASE_URL, SUPABASE_SECRET_KEY và STORAGE_BUCKET. Không đưa bí mật vào Git hoặc bundle trình duyệt. Chỉ áp dụng migration vào DB thử nghiệm trống.

~~~sh
npm ci
npm run db:migrate
npm run db:seed:test
npm run dev
~~~

Ở terminal thứ hai, chạy các lệnh từ gốc repo.

~~~sh
npm run typecheck
npm run lint
npm test
npm run test:integration
npx playwright install chromium
npm run test:e2e
~~~

## Kịch bản và kết quả cần thấy

1. Tạo hai tài khoản và hai môn, mỗi môn ba bài gồm nháp. Đăng xuất, quay lại và thử tài khoản khác. Không lộ hồ sơ. Thử Google trùng email, hủy rồi liên kết trong hồ sơ. Ba cách đăng nhập vào cùng thư viện sau khi xác nhận. SC-002, 007, 008, 013.
2. Làm theo [hợp đồng nhập](contracts/import.md) với hai mẫu đính kèm, sau đó với ảnh, câu mờ, đáp án AI, tệp trùng và lời giải đảo thứ tự. Kiểm tra bộ 50 câu chỉ hiện hai câu lỗi. Mở rộng và thu gọn không làm mất chỉnh sửa. SC-009–012, 017, 019–022.
3. Tạo câu có A và C đúng, thử C+A, A, A+B+C và bỏ trống. Chỉ C+A được điểm. Kiểm tra cả bốn tổ hợp đảo, hai bộ lọc, đề dùng chung và lời giải. Thi thử không trả đáp án sớm kể cả trong dữ liệu trang. SC-003, 018, 023.
4. Luyện tập kiểm tra câu đầu, trả lời câu sau rồi tạm dừng. Dùng đồng hồ kiểm thử đẩy qua 24 giờ, đăng nhập thiết bị khác để tiếp tục. Chạy Thi thử 10 phút, sau 3 phút còn 7 phút. Đóng trang, thử nộp đồng thời lúc hết giờ. Chỉ ghi một kết quả. SC-006, 023, 024.
5. Dùng ba tài khoản thử QR, URL và cấp quyền trực tiếp. Sao chép, sửa bản chính khi người khác đang làm, thu hồi từng quyền. Kiểm tra bản sao độc lập, lượt cũ giữ nội dung, từ chối truy cập sau khi hết quyền. SC-014–016.
6. Thử ở 360 và 1280 px với câu dài, bàn phím và phóng to ảnh. Đo thời gian thực tế với 5 người theo SC-001, 004, 005, 008. Ghi số người hoàn thành, số lỗi và thời gian. Tách kết quả người dùng thật khỏi kiểm thử tự động.

Đối chiếu [tiêu chí](spec.md) và [dữ liệu](data-model.md). Trước khi phát hành, đo tải và quota theo [kế hoạch](plan.md), thử phục hồi dữ liệu và ảnh vào môi trường riêng.

## Kiểm tra ngữ cảnh chung

Nhập [ZIP mẫu](de-context.zip) và chạy SC-025, SC-026. Thử mã trùng, mã chưa khai báo và hai tham chiếu cùng câu theo [hợp đồng](contracts/import.md). Làm sai riêng câu 2, luyện lại và kiểm tra ảnh khi mở lại. Nhập [mẫu cũ](de-mau.zip) để kiểm tra đề không có ngữ cảnh.
