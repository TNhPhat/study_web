# Mô hình dữ liệu

Các bảng nghiệp vụ dùng UUID, thời gian UTC và khóa ngoại. Tất cả dữ liệu lấy theo phiên phía máy chủ. Không cấp quyền truy cập bảng trực tiếp cho trình duyệt.

| Bảng | Trường chính và quy tắc |
|---|---|
| user, session, account, verification | Better Auth quản lý. Email và username chuẩn hóa duy nhất, username có thể trống với Google. Tên hiển thị không rỗng. Một danh tính nhà cung cấp chỉ thuộc một người |
| subjects | id, owner_id, name, normalized_name. Duy nhất theo chủ và tên sau trim, chuẩn hóa Unicode, bỏ phân biệt hoa thường |
| quizzes | id, subject_id, owner_id, title, active_revision_id, draft_id. Tên chuẩn hóa duy nhất trong môn. Chủ môn sở hữu đề gốc |
| revisions | id, quiz_id, number, status, edited_by, base_revision, lock_version. Nháp có thể sửa. Công bố tạo phiên bản bất biến và thay con trỏ hiện hành trong giao dịch |
| contexts | revision_id, context_key, source_code, blocks có thứ tự. Duy nhất theo phiên bản và mã. Ảnh dùng asset_refs như ảnh câu hỏi |
| questions, options | revision_id, question_key ổn định, context_key tùy chọn trên câu với khóa ngoại ghép cùng revision_id, option_key, position, nội dung và tham chiếu ảnh. Vị trí duy nhất trong cha. Hai phương án trở lên, không trùng, cho phép chỉ có hình |
| answer_keys, explanations | Lưu riêng tập option_key đúng không rỗng theo câu và phiên bản. Lời giải tùy chọn kèm danh sách nguồn, không trả về khi chưa đủ điều kiện |
| review_items | draft_id, đích là question_key hoặc context_key, option_key tùy chọn, loại lỗi, vị trí nguồn, đề xuất, trạng thái pending/accepted/corrected/rejected. Chặn công bố khi còn lỗi bắt buộc |
| assets, asset_refs | Khóa đối tượng riêng, chủ, loại, kích thước, trạng thái tạm/đã gắn, vị trí hiển thị. Chỉ xóa khi không còn tham chiếu kể cả bản cũ hoặc bản sao |
| grants | id, subject_id hoặc quiz_id, user_id hoặc mã băm token liên kết, quyền làm/sao chép/sửa, revoked_at. Mỗi cặp trường chọn đúng một. QR chứa URL chung, không có quyền riêng |
| library_refs | user_id, target, grant_id. Lưu tham chiếu đồng bộ sau khi nhận liên kết. Kiểm tra lại quyền mỗi lần mở. Sao chép tạo ID và chủ mới, giữ ảnh cùng lời giải, bỏ quyền và lịch sử |
| attempts | user_id, quiz_id, revision_id, mode, scope, source_attempt_id, started_at, deadline_at, status, version, current_position, danh sách khóa câu và phương án theo thứ tự, điểm và thống kê. Tối đa một lượt đang làm cho mỗi người, bài và chế độ |
| responses | attempt_id, question_key, selected_keys, checked_at, outcome. Một hàng mỗi câu đã tương tác. Tập lựa chọn phải thuộc câu, không trùng. Dùng khóa gốc để chấm khi đảo |
| question_history | user_id, quiz_id, question_key, ever_answered, ever_wrong. Cập nhật khi kiểm tra hoặc nộp, không tính bỏ trống. Không cần hiển thị toàn bộ lịch sử |

## Chuyển trạng thái và tính nhất quán

- Nháp → công bố sau kiểm tra → tạo nháp sửa từ bản hiện hành. Xung đột phiên bản trả về lựa chọn tải lại. Lượt dở và điểm cũ giữ revision ban đầu. Câu mới có khóa mới.
- Quyền làm là cơ sở. Đề xuất quyền sao chép và sửa độc lập, đều bao gồm làm bài. Hợp các quyền còn hiệu lực trên bài và môn. Chỉ chủ sở hữu thay đổi chia sẻ. Không cấp quyền xem điểm người khác.
- Luyện tập đang làm ↔ tạm dừng → đã nộp. Tạm dừng vẫn chiếm lượt đang làm. Hạn luôn trống. Câu đã kiểm tra khóa lựa chọn. Thi thử đang làm → đã nộp thủ công hoặc hết giờ. Mọi lượt dở có thể chuyển sang đã bỏ sau xác nhận.
- Mỗi lần lưu so phiên bản, trạng thái và hạn bằng thời gian DB. Khi nộp khóa hàng lượt làm, tính đúng khi hai tập bằng nhau, lưu kết quả và cập nhật lịch sử trong một giao dịch. Yêu cầu lặp trả lại kết quả đã lưu. Tạo chỉ mục cho hạn đang hoạt động, lượt theo người, quyền theo mục và lỗi theo nháp.
- Lượt luyện câu sai gắn phiên bản và các câu sai của lượt nguồn. Bộ lọc từng sai dùng lịch sử tích lũy. Điểm toàn bài, tùy chỉnh và luyện sai hiển thị riêng. Giữ lượt cần cho kết quả gần nhất từng loại, lượt dở và phiên bản còn tham chiếu. Đo dung lượng trước khi xây chính sách dọn dữ liệu.
