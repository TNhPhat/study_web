# Hợp đồng Load MD

Đầu vào UTF-8 gồm một đề Markdown có thể kèm ảnh rời, hoặc ZIP chứa một đề ở gốc, giai-thich.md tùy chọn và images/ cho PNG, JPG, JPEG. Dùng [mẫu chữ](../de-mau.md) hoặc [mẫu có giải thích](../de-mau.zip).

1. Bình thường hóa BOM và xuống dòng. Giữ nguyên chữ, nhãn, toán tử và số liệu. Nhận tiêu đề # Tên bài, sau các khối ngữ cảnh tùy chọn là các mục ## Câu N liên tiếp từ 1. Nội dung đề ở trước lựa chọn đầu tiên. Mỗi lựa chọn chiếm một dòng.
2. Dấu [ ] là chưa chọn, [x] là đúng từ nguồn, [?] là AI đề xuất sau tiền tố gạch ngang và khoảng trắng. Nhiều dấu đúng được phép. Nếu có [?] cần duyệt từng câu. Trộn hai loại đáp án phải sửa. Cụm {{AI|trang 2|chữ đề xuất}} cần duyệt riêng. [CẦN KIỂM TRA] trong đề chặn công bố.
3. Giữ vị trí ảnh Markdown tương đối trong đề hoặc lựa chọn. Chặn đường dẫn tuyệt đối, ra ngoài thư mục, tệp trùng, ZIP lồng, ảnh ngoài và HTML thực thi. Xác minh định dạng thực, kích thước và số điểm ảnh. Giới hạn thử nghiệm đề xuất 20 MB ZIP, 50 MB sau giải nén, 300 tệp, 4 MB/ảnh, 1 MB mỗi tệp chữ. Dừng khi vượt hạn trong quá trình đọc. Dọn ảnh tạm chưa gắn sau 24 giờ.
4. Ghép lời giải theo số câu, không theo thứ tự đoạn. Mục lỗi hoặc trùng bị bỏ qua có cảnh báo. Thiếu lời giải vẫn hợp lệ. Nguồn chỉ mở khi người học chọn.
5. Lỗi cấu trúc báo dòng và chặn nhập. Lỗi nội dung cho lưu nháp. Trả tổng số câu, số câu cần duyệt không trùng và lỗi từng vị trí. Mặc định chỉ hiện câu cần xử lý. Mở rộng rồi thu gọn vẫn giữ chỉnh sửa. Hủy không tạo bài.
6. Nút sao chép ghép [prompt gốc](../prompt.txt), [chọn đáp án](../prompt-dap-an-ai.txt) nếu bật, rồi [giải thích](../prompt-giai-thich.txt) nếu bật. Hai tùy chọn độc lập, mặc định tắt. AI không chạy trong ứng dụng.

## Ngữ cảnh chung

Xem [đề Markdown](../de-context.md) và [ZIP có ảnh](../de-context.zip). Sau tên bài, mỗi dòng `## Context C01` mở một khối kéo dài đến tiêu đề Context hoặc Câu tiếp theo. Mã khớp C[0-9]+, phân biệt chính xác C1 và C01, duy nhất trong đề. Chỉ nhận khai báo trước câu đầu tiên. Một khối phải có nội dung, cho phép chỉ có ảnh. Giữ thứ tự văn bản, bảng, công thức, ảnh và mã trong khối ba dấu nháy ngược. Bên trong khối mã, các dòng giống tiêu đề hay lựa chọn đều là mã thuần.

Dòng không trống đầu tiên sau `## Câu N` có thể là `@context: C01`. Không có dòng này thì câu độc lập, không tự kế thừa. Trùng mã khai báo, nhiều tham chiếu trên một câu hoặc sai cú pháp chặn nhập và báo dòng. Mã chưa khai báo cho lưu nháp và sửa liên kết trước khi công bố. Cảnh báo ngữ cảnh không dùng. Lỗi ảnh và chữ cần duyệt gắn với mã ngữ cảnh và danh sách câu. Dùng số câu gốc để ghép lời giải. Đề cũ không khai báo Context vẫn hợp lệ.
