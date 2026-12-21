# Hợp đồng HTTP dự kiến

Đường dẫn dưới /api. JSON UTF-8, thời gian ISO UTC. Trừ đăng nhập, mọi yêu cầu cần phiên Better Auth hợp lệ. Kiểm tra nguồn yêu cầu ghi, quyền trên từng đối tượng và giới hạn tần suất. Không ghi token, đề hay đáp án vào nhật ký. Trả 401 khi thiếu phiên, 403 khi thiếu quyền, 404 khi không tồn tại hoặc liên kết hết hiệu lực, 409 khi phiên bản cũ, 422 khi dữ liệu sai, 429 khi cần chờ. Lỗi gồm code, message, field, questionNumber nếu có.

| Phương thức và đường dẫn | Dữ liệu vào → kết quả |
|---|---|
| GET/POST /auth/* | Better Auth quản lý đăng ký, tên đăng nhập/email và mật khẩu, Google, phiên, đăng xuất và liên kết chủ động. Trùng email chưa liên kết phải đăng nhập tài khoản cũ trước |
| GET/PATCH /me | Tên hiển thị → hồ sơ của phiên, lượt dở, kết quả gần nhất theo chế độ và phạm vi |
| GET/POST /subjects | Tên môn → danh sách cá nhân hoặc môn mới |
| GET/POST /subjects/{id}/quizzes | Tên, nội dung nháp tùy chọn → danh sách theo quyền hoặc nháp mới |
| POST /assets/uploads | Tên, loại, số byte → khóa tạm và URL tải trực tiếp. Máy chủ xác thực lại nội dung ảnh trước khi gắn. Đọc qua URL ngắn hạn sau kiểm tra quyền |
| POST /imports/validate | Nội dung đề, lời giải tùy chọn và khóa ảnh → previewId, counts, issues, questions. Không ghi đề vào thư viện |
| POST /imports/{id}/confirm | Môn, tên, nội dung đã duyệt, requestId → một draftId. Lặp cùng yêu cầu không tạo thêm bài |
| GET/PATCH /quizzes/{id}/draft | version và thay đổi câu, ảnh, đáp án, lời giải, xác nhận → phiên bản nháp mới. Chỉ người được sửa trong phạm vi cấp quyền |
| POST /quizzes/{id}/publish | version → revisionId sau kiểm tra toàn bộ |
| POST/PATCH/DELETE /grants[/{id}] | Mục tiêu, quyền, người nhận hoặc link → tạo, đổi hoặc thu hồi. Chỉ chủ. Tạo link trả URL để sao chép và tạo QR |
| POST /shares/resolve | Token → phạm vi và quyền hiệu lực. Đăng nhập xong quay lại đúng mục. Lưu tham chiếu bằng POST /library, sao chép bằng POST /duplicates với targetId, destinationId, title |
| POST /attempts | quizId, mode, scope, filter, count, shuffleQuestions, shuffleOptions, minutes, sourceAttemptId → attemptId, version, serverTime, deadlineAt, câu và lựa chọn theo thứ tự. Từ chối minutes trong Luyện tập |
| GET /attempts/{id} | Trả trạng thái, vị trí, thứ tự, câu đã chọn, kết quả được phép xem. Không bao gồm cờ đúng, nguồn hoặc metadata kiểm duyệt của câu chưa được mở |
| PATCH /attempts/{id} | version, questionKey, selectedKeys, position → version mới và savedAt. Xung đột giữ bản cục bộ để người dùng quyết định tải lại |
| POST /attempts/{id}/check | questionKey, selectedKeys, version → kết quả và lời giải của riêng câu vừa khóa. Chỉ Luyện tập |
| POST /attempts/{id}/{action} | pause hoặc resume cho Luyện tập, abandon sau xác nhận, submit với xác nhận nếu còn trống. Trả trạng thái mới hoặc kết quả và danh sách câu sai |

Mọi thao tác đọc hoặc ghi lượt phải kiểm tra người sở hữu lượt và quyền học hiện tại. URL ảnh đã ký có thời hạn ngắn, không thể thu hồi bản đã tải về. Tác vụ hết giờ và submit dùng chung giao dịch. Thời gian trên thiết bị chỉ phục vụ hiển thị.

## Ngữ cảnh chung

Nháp và bản xem trước nhận contexts gồm key, sourceCode, blocks theo thứ tự. Mỗi câu có contextKey hoặc null. Lỗi chung trả contextKey và affectedQuestionNumbers. Khi lưu nháp kiểm tra cùng phiên bản, khi công bố chặn tham chiếu hỏng. Tạo lượt lưu thứ tự sau khi nhóm. Khi mở, tiếp tục hoặc xem kết quả, chỉ trả các ngữ cảnh được dùng, mỗi mã một lần cùng ảnh theo quyền. Sao chép tạo ánh xạ khóa ngữ cảnh mới và cập nhật tham chiếu trên mọi câu.
