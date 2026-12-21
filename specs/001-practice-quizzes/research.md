# Quyết định kỹ thuật cho Study Web

## 1. Chi phí và lưu trữ

Chọn [Supabase Free](https://supabase.com/pricing) cho PostgreSQL và Storage riêng tư. Gói miễn phí có 500 MB cơ sở dữ liệu, 1 GB tệp, 5 GB lưu lượng ra và 5 GB lưu lượng qua bộ nhớ đệm. Dự án có thể bị tạm dừng sau một tuần không hoạt động. Đây là phương án thử nghiệm nhóm nhỏ. Không dựa vào SLA hoặc sao lưu tự động. Xuất bản sao dữ liệu và ảnh riêng, kiểm tra phục hồi trước khi dùng dữ liệu thật.

Ví dụ 100 đề × 20 ảnh × 200 KB ≈ 400 MB. Nếu tải đủ 20 ảnh ở 1.000 lượt, riêng ảnh chiếm khoảng 4 GB truyền ra trước khi tính cache. Theo dõi từng loại quota ở mốc 70% và 90%. Xóa tệp tạm hết hạn, chỉ lưu ảnh được tham chiếu. Đo lại dung lượng bảng và chỉ mục sau khi tạo dữ liệu thử. Có thể chuyển Postgres sang nhà cung cấp khác, nhưng dùng hai nhà cung cấp cho DB và ảnh làm tăng cấu hình vận hành.

## 2. Tài khoản và kết nối

[Supabase Auth](https://supabase.com/docs/guides/auth/auth-identity-linking) tự liên kết email trùng, xung đột FR-025. Chọn [Better Auth](https://better-auth.com/docs/concepts/users-accounts) với disableImplicitLinking bật, liên kết thủ công qua linkSocial sau xác thực lại và xác nhận trong hồ sơ. Không cho liên kết email khác. Dùng [username](https://better-auth.com/docs/plugins/username) cùng email/password và Google. Kiểm tra đăng ký Google không bắt buộc có tên đăng nhập. Cần OAuth client riêng. Nếu triển khai xác minh email hoặc khôi phục mật khẩu, cấu hình dịch vụ gửi thư riêng và kiểm tra hạn mức.

Dùng Drizzle với postgres.js và [Supavisor transaction mode](https://supabase.com/docs/guides/database/connecting-to-postgres) cho truy vấn ngắn phía máy chủ, tắt prepared statements, dùng kết nối session riêng cho migration. Đặt bảng trong schema không công khai. Better Auth quản lý phiên nên không giả định auth.uid() của Supabase nhận diện được người học.

## 3. Web, nhập đề và thời gian

Chọn [Next.js trên Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) cho giao diện và API cùng dự án. So với tách Express riêng, giảm số dịch vụ phải vận hành. [Giới hạn Vercel Functions](https://vercel.com/docs/functions/limitations) khiến chuyển cả ZIP qua API không phù hợp. Đọc ZIP bằng fflate trong Web Worker, giới hạn kích thước khi giải nén, tải từng ảnh lên vùng tạm qua URL ký. Dùng trình phân tích theo dòng cho cú pháp riêng, không chạy HTML. AI hoạt động ngoài website theo prompt.

Dùng thời gian PostgreSQL cho hạn thi. [Vercel Hobby Cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) không phù hợp để chốt từng lượt. Kết hợp chốt khi truy cập với [Supabase Cron](https://supabase.com/docs/guides/cron) mỗi phút để quét các lượt quá hạn. Thời điểm tính điểm là hạn thi, dù tác vụ chạy muộn. Không có tác vụ giữ dự án thức. Khi dự án bị tạm dừng, xử lý lượt quá hạn trước khi cho phép ghi lại.

## 4. Kiểm chứng trước phát hành

Kiểm tra gói miễn phí thực tế trước triển khai. Thử hai phiên đồng thời, nhập ZIP ảnh lớn, thu hồi quyền, đổi thiết bị và đóng trình duyệt khi đếm giờ. Không coi hạn mức dịch vụ là kết quả đo hiệu năng.
