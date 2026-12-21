# Feature Specification: Tạo và làm bài trắc nghiệm theo môn

**Feature Branch**: main (cục bộ)
**Created**: 2026-12-21
**Status**: Draft
**Input**: Làm trang web đánh trắc nghiệm, hỗ trợ thêm môn mới và bài trắc nghiệm mới, đăng nhập, lưu tiến độ và hồ sơ cá nhân. Cung cấp prompt trích đề từ tài liệu và nạp bài từ Markdown. Chia sẻ môn hoặc một bài bằng liên kết hay mã QR. Sửa từng câu, nhập giải thích tùy chọn có nguồn và làm lại câu sai.

## Clarifications

### Session 2026-12-21

- Q: Website có hỗ trợ câu hỏi có nhiều đáp án đúng không? → A: Có, chỉ được điểm khi chọn đúng và đủ.
- Q: Người nhận có thể lưu và sử dụng nội dung chia sẻ thế nào? → A: Lưu bản đồng bộ vào thư viện. Chủ sở hữu chọn quyền làm bài, sao chép thành bản riêng hoặc sửa bản chính.
- Q: Chủ sở hữu cấp quyền bằng cách nào? → A: Hỗ trợ cả liên kết hoặc QR và cấp quyền riêng cho từng tài khoản theo tên đăng nhập hoặc email.
- Q: Khi nào người học được xem đáp án và lời giải? → A: Chọn Luyện tập để kiểm tra từng câu hoặc Thi thử để xem sau khi nộp bài.
- Q: Người học được tùy chỉnh gì trước khi làm bài? → A: Chọn chế độ, đặt giờ chỉ khi Thi thử, tiếp tục Luyện tập không giới hạn thời gian, chọn số câu, đảo câu và đáp án độc lập, lọc câu từng sai hoặc chưa từng làm.

## User Scenarios & Testing

### User Story 1 - Thêm môn học (Priority: P1)

Người học muốn chia bài theo môn để dễ tìm lại khi ôn tập.

**Why this priority** — Người mới cần tạo được môn đầu tiên từ thư viện trống.

**Independent Test** — Tạo hai môn, tải lại trang và mở từng môn.

**Acceptance Scenarios**

1. Khi thư viện trống, chọn “Thêm môn”, nhập “Khai phá dữ liệu” và lưu. Môn mới xuất hiện với 0 bài và nút “Thêm bài”.
2. Khi đã có một môn, thêm “Học máy” rồi tải lại. Cả hai môn vẫn mở được và có danh sách bài riêng.

### User Story 2 - Soạn nhiều bài cho từng môn (Priority: P1)

Người học muốn nhập câu hỏi, lưu phần đã soạn và quay lại hoàn tất bài.

**Why this priority** — Người học có thể tự bổ sung đề ôn tập ngay trong trang web.

**Independent Test** — Trong một môn có sẵn, tạo hai bài và hoàn tất riêng bài thứ nhất.

**Acceptance Scenarios**

1. Mở “Học máy”, chọn “Thêm bài”, đặt tên “Hồi quy”, nhập một câu chưa có đáp án đúng rồi lưu nháp. Mở lại sau khi tải trang vẫn thấy nội dung và tên môn.
2. Khi chọn “Hoàn tất” với câu chưa hợp lệ, trang chỉ rõ số câu và phần cần sửa, giữ nguyên dữ liệu đã nhập.
3. Bổ sung đáp án đúng và thêm một câu hợp lệ rồi hoàn tất. Bài hiện “Sẵn sàng” với 2 câu. Tạo thêm bản nháp “Phân loại” trong cùng môn. Môn hiển thị 2 bài, chỉ “Hồi quy” có thể làm và cả hai đều không xuất hiện ở môn khác.

### User Story 3 - Làm bài và xem lại đáp án (Priority: P1)

Người học muốn đổi lựa chọn trước khi nộp, biết mình sai ở đâu và thử lại.

**Why this priority** — Điểm và đáp án giúp người học xác định nội dung cần ôn.

**Independent Test** — Dùng bài có 4 câu biết trước đáp án, trả lời đúng 2 câu, sai 1 câu và bỏ trống 1 câu.

**Acceptance Scenarios**

1. Chọn A rồi đổi sang B, sang câu khác và quay lại. Chỉ B được chọn và tiến độ vẫn tính một câu đã trả lời.
2. Nộp khi còn một câu trống. Trang báo còn 1 câu, cho quay lại mà giữ lựa chọn hoặc xác nhận nộp.
3. Sau xác nhận, kết quả là 2/4 (50%), 1 sai và 1 bỏ trống. Xem lại từng câu thấy lựa chọn đã nộp và đáp án đúng.
4. Chọn “Làm lại” để bắt đầu với 0/4 câu đã trả lời và chưa hiện đáp án đúng.

5. Với câu chọn nhiều ở chế độ Luyện tập, chọn phương án đầu tiên chưa hiện kết quả. Bấm “Kiểm tra” sau khi chọn xong để xem đúng sai và lời giải riêng câu đó. Trong Thi thử, không có nút kiểm tra và không lộ kết quả trước khi nộp.

6. Với đề 10 câu, người học từng sai câu 2 rồi làm đúng lại, sai câu 5 và chưa từng trả lời câu 9, 10. Bộ lọc “Từng trả lời sai” trả về 2 và 5. Chuyển sang “Chưa từng làm” chỉ thấy 9 và 10. Chọn 1 câu thì lượt mới chỉ có một trong hai câu này.
7. Chọn Thi thử, bật cả hai tùy chọn đảo và đặt 10 phút. Tiếp tục trên máy khác sau đúng 3 phút vẫn thấy cùng câu, cùng thứ tự phương án, các lựa chọn đã lưu và còn 7 phút. Hết giờ, bài được nộp một lần dù còn câu trống.

8. Chuyển từ Thi thử có đặt giờ sang Luyện tập trước khi bắt đầu. Không còn tùy chọn đặt giờ. Kiểm tra câu 1, chọn đáp án câu 2 nhưng chưa kiểm tra rồi bấm “Tạm dừng”. Hôm sau đăng nhập trên điện thoại và chọn “Tiếp tục luyện tập”. Bài mở ở câu 2 với lựa chọn cũ, chưa lộ đáp án. Câu 1 vẫn hiện kết quả đã kiểm tra.

### User Story 4 - Đăng nhập và quản lý hồ sơ (Priority: P1)

Người học muốn có thư viện và hồ sơ riêng khi dùng chung máy hoặc đổi thiết bị.

**Why this priority** — Tài khoản xác định ai được mở bài và tiến độ đã lưu.

**Independent Test** — Dùng hai tài khoản trên cùng máy và mở lại tài khoản đầu trên điện thoại.

**Acceptance Scenarios**

1. Người mới đăng ký bằng tên tài khoản, email và mật khẩu, đăng nhập và mở “Hồ sơ”. Trang hiển thị email, tên hiển thị và trạng thái chưa có bài đang làm.
2. Đổi tên hiển thị, lưu rồi đăng nhập trên điện thoại. Tên mới và thư viện của người học xuất hiện.
3. Đăng xuất rồi quay lại trang trước hoặc đăng nhập tài khoản khác. Không thấy hồ sơ, môn, bài hay kết quả của tài khoản đầu, kể cả khi mở đường dẫn cũ.

4. Người mới chọn “Tiếp tục với Google” và xác nhận thành công. Trang mở thư viện cá nhân mà không yêu cầu đặt mật khẩu. Đăng nhập lại với cùng tài khoản Google sẽ mở đúng hồ sơ cũ.
5. Khi hủy đăng nhập Google, người học trở về màn hình đăng nhập và vẫn có thể dùng tên tài khoản hoặc email kèm mật khẩu.
6. Nếu email Google trùng tài khoản đã có, người học đăng nhập tài khoản cũ và xác nhận liên kết Google trong hồ sơ. Sau đó cả hai cách đều mở cùng thư viện, kết quả và tiến độ. Nếu hủy, tài khoản cũ không thay đổi.

### User Story 5 - Tiếp tục bài đang làm (Priority: P1)

Người học muốn dừng giữa chừng rồi tiếp tục đúng câu trên thiết bị khác.

**Why this priority** — Người học có thể chia một bài dài thành nhiều buổi mà vẫn giữ các lựa chọn.

**Independent Test** — Làm một phần bài 10 câu trên máy tính, tiếp tục trên điện thoại rồi nộp.

**Acceptance Scenarios**

1. Trả lời 3 câu, đổi đáp án câu 2, chuyển đến câu 5 và đợi “Đã lưu”. Đăng nhập lại trên điện thoại, mở “Hồ sơ” và thấy tên môn, tên bài cùng tiến độ 3/10.
2. Chọn “Tiếp tục” từ hồ sơ hoặc trang môn. Bài mở ở câu 5, câu 2 giữ lựa chọn mới nhất và câu 4 vẫn trống.
3. Sau khi nộp, bài rời danh sách đang làm. Hồ sơ hiển thị điểm và cho xem lại lượt nộp gần nhất của từng chế độ cho bài đó. Làm lại bắt đầu từ 0/10 và giữ kết quả cũ đến khi nộp lượt mới.

### User Story 6 - Lấy prompt chuyển tài liệu thành đề Markdown (Priority: P1)

Người học có sẵn đề trong PDF hoặc ảnh chụp và muốn tránh gõ lại.

**Why this priority** — Prompt và trình nhập cần thống nhất cách biểu diễn đáp án.

**Independent Test** — Mở “Thêm bài”, lấy prompt và tải đề mẫu mà không cần gửi tài liệu cho trang web.

**Acceptance Scenarios**

1. Chọn “Lấy prompt”, xem và sao chép toàn bộ [prompt tiếng Việt](prompt.txt). Nếu sao chép tự động thất bại, vẫn chọn và sao chép văn bản thủ công được.
2. Hướng dẫn người học đính kèm PDF, PNG, JPG hoặc JPEG cùng prompt trong công cụ AI có khả năng đọc tệp, lưu kết quả thành .md hoặc .zip có ảnh rồi quay lại “Load MD”. Cho tải [đề mẫu](de-mau.md) để thử trực tiếp.

3. Với cùng đề gồm một câu có đáp án, một câu đủ dữ kiện nhưng không có đáp án và một câu bị mờ, bật “AI chọn đáp án khi đề thiếu”. Chỉ câu thứ hai có thể nhận dấu [?]. Tắt tùy chọn thì câu này để trống. Câu mờ luôn cần kiểm tra.

### User Story 7 - Load MD vào môn học (Priority: P1)

Người học muốn xem lại nội dung đã trích xuất rồi thêm thành một bài mới.

**Why this priority** — Người học có thể phát hiện lỗi đọc ảnh hoặc ghép sai đáp án trước khi luyện tập.

**Independent Test** — Nạp đề mẫu và một bản sao đã bỏ dấu x của câu 2.

**Acceptance Scenarios**

1. Trong một môn, chọn “Thêm bài” → “Load MD” và mở đề mẫu. Bản xem trước hiện đúng môn, tên bài, tổng 2 câu và “Không có câu cần xác nhận”. Chọn “Xem tất cả” để thấy cả 2 câu, mỗi câu 3 lựa chọn, đáp án lần lượt là lựa chọn thứ hai và thứ nhất. Hủy không tạo bài.
2. Xác nhận “Lưu nháp” tạo đúng một bài trong môn đã chọn. Mở lại, kiểm tra và hoàn tất theo FR-005. Chọn đúng cả hai câu cho kết quả 2/2.
3. Khi câu 2 thiếu đáp án, bản xem trước nêu rõ câu 2 và lý do. Có thể lưu nháp nhưng phải sửa trước khi hoàn tất. Nếu tên bài trùng, yêu cầu đổi tên, giữ nguyên bài cũ.

4. Với đề có hình, chọn gói ZIP do công cụ AI tạo. Chọn “Xem tất cả” để xem hình trong câu, từng lựa chọn và hình dùng chung. Sau khi lưu, đăng nhập trên thiết bị khác vẫn thấy đúng hình khi làm và xem lại bài.
5. Nếu thiếu ảnh hoặc ảnh hỏng, trang chỉ rõ câu, lựa chọn và tên tệp. Người học có thể lưu nháp, bổ sung hoặc thay ảnh rồi kiểm tra lại trước khi hoàn tất.

6. Nhập [đề mẫu dùng chung hình](de-context.zip). Hai câu đầu tham chiếu C01, câu 3 độc lập. Khi chỉ luyện lại câu 2, vẫn xem được biểu đồ nhưng không phải làm câu 1.

### User Story 8 - Chia sẻ môn hoặc một bài bằng liên kết và mã QR (Priority: P1)

Người học muốn gửi một đề cho bạn qua tin nhắn hoặc cho cả nhóm quét mã QR để ôn chung một môn.

**Why this priority** — Người nhận có thể bắt đầu làm ngay sau khi đăng nhập và lưu tiến độ riêng mà không cần nhập lại đề.

**Independent Test** — Dùng hai tài khoản và một môn có hai bài sẵn sàng cùng một bản nháp. Thử cả hai phạm vi bằng liên kết và camera điện thoại.

**Acceptance Scenarios**

1. Chủ môn chọn “Chia sẻ môn”. Người nhận mở liên kết hoặc quét QR đều thấy đúng hai bài sẵn sàng. Khi chủ môn hoàn tất bài thứ ba, người nhận tải lại và thấy cả ba bài.
2. Chủ bài chọn “Chia sẻ bài” ở bài đầu tiên. Người nhận chưa đăng nhập quét QR, đăng nhập rồi được đưa thẳng tới bài đó, gồm cả ảnh. Liên kết này không cấp quyền mở các bài còn lại.
3. Hai người chọn đáp án khác nhau cho cùng câu. Mỗi người tiếp tục đúng lượt của mình và chỉ thấy điểm của mình. Người chỉ có quyền làm bài không thể sửa hoặc sao chép đề. Chỉ chủ sở hữu quản lý chia sẻ bản chính.
4. Thu hồi liên kết môn khiến cả URL và QR của môn mất hiệu lực. Liên kết riêng của bài đầu vẫn hoạt động. Sau khi thu hồi cả hai, người nhận không thể mở lại bản chính từ hồ sơ hoặc thư viện.
5. Lưu bài vào thư viện rồi sao chép khi được cấp quyền. Sửa bản sao không đổi bản chính. Sửa bản chính bằng tài khoản được phép cập nhật bản đồng bộ, không đổi bản sao. Sau thu hồi, bản sao vẫn sử dụng được.

6. Cấp quyền sửa trực tiếp cho An và bật liên kết chỉ làm bài. Bình nhận đường dẫn từ An chỉ được làm bài. Tắt liên kết khiến Bình mất quyền, An vẫn sửa được. Thu hồi quyền riêng của An thì An cũng mất quyền nếu không còn nguồn cấp nào khác.

### User Story 9 - Chỉnh từng câu (Priority: P1)

Chủ bài muốn sửa một câu bị trích sai mà không cần nhập lại cả đề.

**Why this priority** — Một hình bị cắt thiếu hoặc một đáp án đánh dấu sai có thể làm thay đổi điểm.

**Independent Test** — Mở bài đã chia sẻ có hai câu trong khi người khác đang làm.

**Acceptance Scenarios**

1. Chọn “Sửa câu” ở câu 2, sửa đề, thay ảnh, thêm lựa chọn có hình và chọn làm đáp án đúng. Hủy giữ nguyên bài. Lưu hợp lệ chỉ cập nhật câu 2 cho lượt mới.
2. Xóa lựa chọn đúng cuối cùng khiến thao tác cập nhật bị chặn đến khi chọn lại. Nếu có lời giải cũ, yêu cầu xác nhận còn khớp, sửa hoặc bỏ trước khi cập nhật.
3. Người đang làm vẫn được chấm theo phiên bản đã mở. Người bắt đầu sau cập nhật thấy câu mới qua cùng liên kết.

### User Story 10 - Đọc giải thích có nguồn (Priority: P1)

Người học muốn hiểu vì sao mình sai và tìm lại tài liệu được dùng để giải thích.

**Why this priority** — Người học có thể kiểm tra lập luận của AI và vẫn dùng đề chưa có lời giải.

**Independent Test** — Nhập [ZIP mẫu](de-mau.zip), sau đó nhập riêng đề cùng nội dung dưới tên bài khác.

**Acceptance Scenarios**

1. Bật “Kèm giải thích” rồi sao chép prompt. Văn bản gồm prompt trích đề và [hướng dẫn tạo lời giải](prompt-giai-thich.txt). Tắt tùy chọn chỉ sao chép prompt trích đề.
2. Nhập ZIP thấy 2/2 câu có lời giải trong bản xem trước. Trong Thi thử không thấy lời giải hoặc nguồn trước khi nộp. Sau khi nộp, mở “Xem giải thích” tại câu 2 thấy phép tính 3/5 và nguồn tương ứng.
3. Nhập đề riêng vẫn lưu và chấm điểm bình thường. Câu thiếu lời giải không hiện nút rỗng.

### User Story 11 - Làm lại câu sai (Priority: P1)

Người học muốn luyện riêng những câu vừa trả lời sai.

**Why this priority** — Người học có thể ôn lại phần chưa nắm mà không phải làm lại toàn bộ đề.

**Independent Test** — Nộp bài 5 câu có câu 2 và 4 sai, câu 5 bỏ trống, hai câu còn lại đúng.

**Acceptance Scenarios**

1. Chọn “Làm lại 2 câu sai”. Chỉ câu 2 và 4 xuất hiện theo thứ tự gốc, đủ hình, chưa chọn đáp án và chưa hiện lời giải.
2. Làm đúng một câu, sai một câu. Điểm luyện là 1/2, điểm toàn bài vẫn là 2/5. Luyện tiếp từ kết quả vừa nộp chỉ còn một câu.
3. Khi không có câu sai, không hiện nút luyện câu sai. Vẫn có thể làm lại toàn bài.

### Edge Cases

- Nếu bộ lọc không có câu phù hợp, hiện số 0, cho đổi bộ lọc và không cho bắt đầu. Không cho nhập số câu vượt số câu phù hợp hoặc thời gian đã bật dưới một phút.
- Nếu hết giờ khi mất mạng, khóa lượt và chấm theo lựa chọn đã lưu trước hạn. Khi kết nối lại, hiển thị kết quả và thông báo nếu có thay đổi chưa lưu.

- Lời giải có số câu trùng, không tồn tại hoặc nội dung rỗng phải được báo riêng. Bỏ qua mọi mục mơ hồ, không dồn lời giải sang câu khác. Nếu cả tệp không đọc được, cho nhập riêng đề sau khi xác nhận.
- Khi bài gốc đã thay đổi, lượt luyện từ kết quả cũ dùng đúng bản đã chấm và ghi rõ đó là phiên bản cũ. Vẫn phải có quyền truy cập. Nếu đã có lượt luyện dở, cho tiếp tục hoặc xác nhận bỏ lượt đó trước khi bắt đầu lượt khác.

- Không cho chia sẻ bản nháp hoặc môn chưa có bài sẵn sàng. Giải thích cần hoàn tất ít nhất một bài.
- Liên kết sai hoặc bị thu hồi hiển thị thông báo không còn truy cập được, không hé lộ nội dung. Nếu mất quyền khi đang làm, báo khi chuyển câu, lưu hoặc nộp tiếp theo và giữ tiến độ đã lưu trước đó.

- Tệp rỗng, sai định dạng, thiếu tiêu đề, số câu trùng hoặc gián đoạn, hay có dòng ngoài cấu trúc thì báo vị trí lỗi và cho chọn lại tệp. Không âm thầm bỏ câu hoặc tạo bài một phần.
- Câu không có ô đúng, thiếu lựa chọn hoặc chứa [CẦN KIỂM TRA] chỉ được lưu nháp đến khi sửa. Ngoài ảnh hợp lệ, nội dung tệp chỉ hiển thị dưới dạng văn bản, không chạy lệnh hay tự mở liên kết.

- Nếu tên tài khoản hoặc email đã được dùng khi đăng ký hoặc thông tin đăng nhập sai, không mở phiên mới và cho phép thử lại. Từ chối tên hiển thị chỉ có khoảng trắng, giữ tên cũ.
- Nếu mất kết nối khi lưu, hiện “Chưa lưu”, giữ lựa chọn trên màn hình và tự thử lại khi có mạng. Cảnh báo trước khi đăng xuất nếu còn thay đổi chưa lưu.
- Nếu thiết bị khác đã cập nhật lượt làm, báo có phiên bản mới và cho tải lại. Không tự ghi đè tiến độ mới bằng bản cũ.

- Trong thư viện của từng tài khoản, từ chối tên môn trống hoặc trùng sau khi bỏ khoảng trắng hai đầu và bỏ qua hoa thường. Áp dụng quy tắc tương tự cho tên bài trong cùng môn. Hai môn khác nhau có thể có bài cùng tên.
- Bài có tên nhưng chưa có câu chỉ được lưu nháp. Khi xóa lựa chọn đúng cuối cùng trong lúc soạn, người học phải chọn lại đáp án trước khi hoàn tất.
- Nếu lưu thất bại, báo chưa lưu, giữ nội dung trên màn hình và cho thử lại.
- Nếu bỏ trống toàn bộ, sau xác nhận nộp, điểm bằng 0 và mọi câu được ghi là bỏ trống.

## Requirements

### Functional Requirements

- **FR-001** — Cho phép thêm môn có tên hợp lệ và mở từng môn để xem số bài, danh sách bài và thao tác thêm bài.
- **FR-002** — Mỗi bài mới thuộc đúng môn đang mở. Hiện tên môn khi soạn, tên bài, trạng thái và số câu trong danh sách. Tổng số bài gồm cả bản nháp.
- **FR-003** — Cho phép thêm, sửa, bỏ câu và lựa chọn trong bản nháp, đánh dấu hoặc bỏ đánh dấu từng đáp án đúng cho từng câu.
- **FR-004** — Cho phép lưu và mở lại bản nháp có tên hợp lệ dù chưa đủ câu. Giữ các môn, bài và nội dung đã lưu khi đóng rồi mở lại trang hoặc đăng nhập cùng tài khoản trên thiết bị khác.
- **FR-005** — Chỉ cho hoàn tất bài có ít nhất một câu và mọi câu đều có đề, ít nhất hai lựa chọn khác nhau, không có lựa chọn trống hoặc trùng và có ít nhất một đáp án đúng. Áp dụng cách so sánh tên ở Edge Cases cho lựa chọn trong cùng câu.
- **FR-006** — Chỉ cho bắt đầu bài đã hoàn tất. Hiện từng câu, số thứ tự, tổng số câu và số câu đã trả lời. Cho phép đi tới, quay lại, bỏ qua và thay đổi lựa chọn trước khi nộp với các câu chưa bấm “Kiểm tra”. Hiện “Chọn một” nếu có một đáp án đúng và “Chọn nhiều” nếu có nhiều đáp án đúng. Cho chọn và bỏ từng phương án độc lập khi chọn nhiều.
- **FR-007** — Trước mỗi lượt mới, kể cả làm lại câu sai, chọn Luyện tập hoặc Thi thử. Luyện tập cho bấm “Kiểm tra” khi đã chọn ít nhất một phương án để hiện đúng sai và đáp án của riêng câu đó. Thi thử ẩn toàn bộ kết quả đến khi nộp. Khi chủ động nộp còn câu trống, yêu cầu xác nhận số câu bỏ trống trước khi chấm. Nếu đã trả lời hết, chấm ngay khi chọn nộp.
- **FR-008** — Mỗi câu được 1 điểm khi tập lựa chọn khớp hoàn toàn với tập đáp án đúng, bất kể thứ tự. Chọn thiếu hoặc thừa tính sai, không chọn tính bỏ trống, đều 0 điểm. Hiện số đúng trên tổng số câu, tỷ lệ phần trăm làm tròn đến số nguyên gần nhất, số sai và số bỏ trống riêng biệt.
- **FR-009** — Cho xem lại từng câu với nhãn đúng, sai hoặc bỏ trống bằng chữ, lựa chọn đã nộp và đáp án đúng. “Làm lại toàn bài” tạo lượt trống với cùng bộ câu hỏi.
- **FR-010** — Cho phép hoàn thành cả 11 luồng bằng tiếng Việt trên điện thoại và máy tính, không phải cuộn ngang để đọc câu dài hoặc chọn đáp án.

- **FR-011** — Cho đăng ký với tên tài khoản duy nhất, email và mật khẩu. Cho đăng nhập bằng tên tài khoản hoặc email kèm mật khẩu, hoặc chọn “Tiếp tục với Google”. Cả hai cách đều hỗ trợ đăng xuất. Yêu cầu đăng nhập trước khi truy cập thư viện, làm bài hoặc mở hồ sơ. Chủ sở hữu và người có quyền sửa bản chính được chỉnh sửa nội dung trong phạm vi được cấp theo FR-026 đến FR-029. Hồ sơ, lượt làm và kết quả luôn riêng tư.
- **FR-012** — Hồ sơ hiển thị email, cho đổi và lưu tên hiển thị không trống, liệt kê các bài đang làm và kết quả gần nhất của từng bài đã nộp. Hiện thông báo khi từng danh sách trống.
- **FR-013** — Mỗi tài khoản có tối đa một lượt đang làm cho mỗi chế độ của từng bài. Tự lưu theo tài khoản sau mỗi lần chọn, đổi đáp án, kiểm tra câu, chuyển câu hoặc tạm dừng. Lưu chế độ, danh sách câu, thứ tự câu và lựa chọn đã tạo, hạn nộp nếu có, trạng thái đã kiểm tra từng câu, số câu hiện tại, các lựa chọn và thời điểm cập nhật. Phân biệt “Đang lưu”, “Đã lưu” và “Chưa lưu”.
- **FR-014** — Hồ sơ và trang môn hiển thị số câu đã trả lời trên tổng số câu và nút “Tiếp tục” cho từng lượt dở. Trong Luyện tập, cho “Tạm dừng” để lưu rồi thoát mà không nộp. Nút “Tiếp tục luyện tập” khôi phục trạng thái đã lưu mới nhất sau khi đóng trang, đăng xuất hoặc đổi thiết bị, kể cả với lượt làm lại câu sai. Nếu lưu thất bại, giữ bài mở và cho thử lại.
- **FR-015** — Khi nộp thành công, kết thúc lượt dở và lưu kết quả kèm lựa chọn để xem lại. Nếu nộp thất bại, giữ lượt dở và cho thử lại.

- **FR-016** — Tại “Thêm bài”, cung cấp prompt có thể sao chép, hướng dẫn chuyển tài liệu thành tệp và đề mẫu tải xuống. Prompt yêu cầu giữ nguyên câu có sẵn, chỉ đề xuất đáp án khi bật FR-037 và đánh dấu nội dung khó đọc.
- **FR-017** — “Load MD” nhận một tệp .md UTF-8 cho một bài theo định dạng bên dưới. Bỏ qua dòng trắng và chấp nhận xuống dòng trên Windows hoặc Unix.
- **FR-018** — Trước khi lưu, hiển thị môn đích, tên bài có thể đổi, tổng số câu, các câu cần xác nhận theo FR-042, lựa chọn, dấu đáp án và danh sách lỗi theo câu hoặc dòng. Cho hủy hoặc chọn lại mà không thay đổi thư viện.
- **FR-019** — Chặn nhập khi sai cấu trúc. Với tệp đọc được, chỉ tạo một bản nháp mới khi xác nhận lưu với tên hợp lệ. Áp dụng FR-005 và chặn hoàn tất khi còn dấu [CẦN KIỂM TRA]. Không ghi đè bài cũ.

- **FR-020** — Prompt yêu cầu cắt trực tiếp hình liên quan từ tài liệu gốc, giữ nhãn, trục, đơn vị và chú giải, loại phần câu khác và lời giải. Nếu không thể xuất ảnh, đánh dấu vị trí và trang nguồn để bổ sung thủ công.
- **FR-021** — Load MD nhận cả .md riêng và .zip chứa một đề .md ở thư mục gốc, có thể kèm giai-thich.md và ảnh trong images/. Cho phép chọn thêm ảnh khi nhập .md riêng. Từ chối gói có nhiều đề, đường dẫn ra ngoài thư mục, tên tệp trùng hoặc tham chiếu ảnh bên ngoài. Không tự tải nội dung từ mạng.
- **FR-022** — Hiển thị ảnh theo thứ tự tại đúng vị trí trong đề hoặc lựa chọn, kể cả lựa chọn chỉ có hình. Cho phóng to khi xem trước, làm bài và xem kết quả. Cho gắn hoặc thay ảnh trong bản nháp. Chặn hoàn tất nếu còn ảnh thiếu hoặc không đọc được.
- **FR-023** — Lưu ảnh được tham chiếu cùng bài theo quyền của tài khoản. Sau khi lưu, người học không cần giữ tệp nguồn trên thiết bị. Một ảnh có thể được dùng ở nhiều câu.

- **FR-024** — Hiện “Tiếp tục với Google” cạnh biểu mẫu tài khoản và mật khẩu. Lần đầu đăng nhập Google thành công với email mới, tạo một hồ sơ duy nhất. Nếu hủy hoặc thất bại, không tạo hồ sơ hay phiên đăng nhập mới và cho thử lại.
- **FR-025** — Không tự gộp tài khoản chỉ vì trùng email. Chỉ liên kết sau khi người dùng xác thực cả tài khoản hiện có lẫn Google và xác nhận trong hồ sơ. Không tạo hồ sơ trùng trong lúc chờ liên kết.

- **FR-026** — Chỉ chủ sở hữu được bật chia sẻ ở trang môn hoặc từng bài sẵn sàng. Chủ sở hữu chọn quyền làm bài, sao chép hoặc sửa bản chính. Cho phép dùng đồng thời liên kết chung và cấp quyền trực tiếp cho tài khoản theo tên đăng nhập hoặc email. Hiện rõ phạm vi, người nhận và quyền của từng cách trước khi chia sẻ.
- **FR-027** — Khi bật liên kết chung, hiển thị một liên kết có thể sao chép và mã QR chứa chính liên kết đó. Nếu cần đăng nhập, đưa người nhận về đúng nội dung sau khi đăng nhập thành công.
- **FR-028** — Liên kết môn bao gồm các bài sẵn sàng hiện tại và bổ sung sau này. Liên kết bài chỉ cấp quyền cho bài được chọn. Người nhận có thể lưu tham chiếu đồng bộ vào thư viện. Quyền sao chép cho phép tạo bản độc lập gồm nội dung hiện có, hình và lời giải, không sao chép tiến độ hoặc quyền chia sẻ. Quyền sửa bản chính cho phép cập nhật đề gốc theo FR-030 và FR-031. Người nhận được xem hình, làm bài, tiếp tục và xem lại kết quả của chính mình theo các quy tắc như bài cá nhân.
- **FR-029** — Chủ sở hữu có thể đổi hoặc thu hồi quyền từng tài khoản và tắt liên kết chung độc lập. Chuyển tiếp đường dẫn không chuyển quyền cấp riêng. Thu hồi chặn các lần truy cập tiếp theo qua liên kết, QR, thư viện và hồ sơ nếu không còn quyền khác. Bật lại tạo liên kết và QR mới, không khôi phục liên kết cũ.

- **FR-030** — Chủ bài hoặc người được cấp quyền sửa bản chính trong phạm vi chia sẻ có thể sửa từng câu trong bản nháp hoặc bài sẵn sàng, gồm nội dung, thêm/thay/gỡ ảnh của đề và từng phương án, thêm/sửa/xóa/sắp xếp phương án, đổi đáp án đúng, sửa hoặc bỏ lời giải và nguồn. Khi đổi thứ tự, giữ dấu đúng và hình theo phương án.
- **FR-031** — Cho hủy thay đổi. Chỉ cập nhật bài sẵn sàng khi đạt FR-005, FR-022 và đã rà lại lời giải bị ảnh hưởng. Không đổi nội dung, đáp án, giải thích hay điểm của lượt đang làm và lượt đã nộp.
- **FR-032** — Tùy chọn “Kèm giải thích” mặc định tắt. Khi bật, yêu cầu một ZIP ngay cả với đề không ảnh. Prompt ưu tiên tài liệu người học cung cấp, cho phép giới hạn chỉ dùng tài liệu đó hoặc bổ sung nguồn ngoài đã kiểm tra. Phân biệt lời giải tự tính và nguồn chưa xác minh.
- **FR-033** — Load MD tự nhận giai-thich.md nếu có. Ghép theo số câu gốc khi nhập, không theo vị trí đoạn. Báo số câu có lời giải, lỗi và cho xem trước. Có thể bỏ qua tệp giải thích và lưu đề. Sau nhập, lời giải gắn với chính câu hỏi dù đổi thứ tự hoặc lọc câu sai.
- **FR-034** — Luyện tập cho xem lời giải và nguồn ngay khi kiểm tra từng câu. Thi thử chỉ cho xem sau khi nộp. Khi xem kết quả, cho mở lời giải từng câu có nội dung, bao gồm câu đúng, sai và bỏ trống. Hiện nguồn nếu có, giữ cảnh báo chưa xác minh và chỉ mở nguồn ngoài khi người học chủ động chọn.
- **FR-035** — Từ kết quả toàn bài hoặc lượt luyện, cho làm lại đúng các câu đã chọn sai ở lượt đó, loại câu bỏ trống. Giữ ảnh và nội dung gốc, giữ thứ tự nếu không bật đảo, đặt lại lựa chọn. Chỉ hiện nút khi số câu sai lớn hơn 0.
- **FR-036** — Lưu tiến độ và kết quả luyện riêng theo tài khoản, kể cả với bài được chia sẻ. Chấm trên số câu trong lượt luyện. Hồ sơ phân biệt điểm toàn bài và điểm luyện gần nhất. Làm lại toàn bài luôn mở toàn bộ đề hiện hành.

- **FR-037** — “AI chọn đáp án khi đề thiếu” mặc định tắt, độc lập với “Kèm giải thích”. Khi bật, nối [phần hướng dẫn chọn đáp án](prompt-dap-an-ai.txt) vào prompt trích đề trước phần giải thích nếu có. Chỉ chọn trong các phương án có sẵn cho câu rõ ràng, đủ dữ kiện và không có đáp án nguồn.
- **FR-038** — Mọi tổ hợp prompt đều yêu cầu chép nguyên văn, kể cả lỗi chính tả, nhãn, dấu, số và công thức. Chỉ chuẩn hóa bố cục, tiêu đề và ký hiệu đánh dấu. Chỉ cho phép đề xuất phần chữ mờ hoặc mất có đủ ngữ cảnh theo FR-040. Không điền khoảng trống cố ý, tạo thêm câu hoặc phương án, viết lại phần đọc được hay dùng nguồn tham khảo làm đề. Nếu thiếu căn cứ, giữ [CẦN KIỂM TRA].
- **FR-039** — Load MD phân biệt [?] với [x]. Hiện số câu và nhãn “AI đề xuất” ở bản xem trước. Cho chủ bài xác nhận hoặc đổi đáp án từng câu trước khi hoàn tất. Không tự chấm theo đề xuất chưa xác nhận. Cho phép nhiều [x] hoặc nhiều [?]. Nếu có cả hai loại dấu trong một câu, báo lỗi cần rà soát. Giữ thông tin nguồn đáp án trong bản soạn, ẩn khi làm bài.

- **FR-040** — Khi Load MD hoặc ZIP, nhận từng đoạn `{{AI|trang 2|nội dung đề xuất}}` trong đề và lựa chọn. Tại bản xem trước, tô nổi bật đúng cụm chữ kèm nhãn “AI điền”, vị trí nguồn, tổng số đoạn chờ duyệt và chế độ mặc định “Cần xác nhận”. Không phụ thuộc tùy chọn AI chọn đáp án. Không tự chọn đáp án dựa trên phần chữ phục dựng.
- **FR-041** — Cho xác nhận, sửa rồi xác nhận hoặc bỏ từng đề xuất. Bỏ đề xuất để lại vị trí cần kiểm tra cho đến khi chủ bài nhập lại hoặc xác nhận không thiếu chữ. Lưu nháp giữ trạng thái từng đoạn. Nếu dấu sai cấu trúc, báo vị trí cần sửa. Chặn hoàn tất khi còn đoạn chưa xử lý. Khi làm bài chỉ hiển thị văn bản đã duyệt.

- **FR-042** — Khi mở bản xem trước MD hoặc ZIP, mặc định chỉ liệt kê câu còn cần xác nhận hoặc sửa, gồm chữ AI điền, đáp án AI đề xuất, nội dung chưa rõ, ảnh thiếu hoặc lỗi và câu chưa hợp lệ. Giữ số thứ tự gốc, hiển thị đủ nội dung và mọi lý do trên cùng một câu. Không tính thiếu lời giải tùy chọn là lỗi. Luôn hiện tổng số câu và số câu cần xác nhận. Khi xử lý xong vấn đề cuối cùng của một câu, cập nhật số đếm và bỏ câu đó khỏi danh sách thu gọn.
- **FR-043** — Nút “Xem tất cả (N câu)” mở toàn bộ đề theo thứ tự gốc ngay trong màn xem trước. Nút “Thu gọn” quay về các câu còn cần xác nhận. Chuyển chế độ giữ nguyên chỉnh sửa và trạng thái duyệt. Khi không còn câu cần xác nhận, hiển thị “Không có câu cần xác nhận” và vẫn cho mở toàn bộ đề. Không bắt buộc mở rộng để lưu bài.

- **FR-044** — Chỉ Thi thử hiển thị tùy chọn đặt thời gian theo số phút nguyên dương. Luyện tập không có hạn nộp, không đếm ngược và không tự nộp, kể cả khi trước đó đã đặt giờ Thi thử. Cả hai chế độ cho bật riêng từng tùy chọn đảo câu, đảo đáp án. Nếu không đảo, giữ thứ tự gốc. Nếu đảo, chỉ xáo trộn một lần khi bắt đầu, giữ đúng liên kết giữa lựa chọn, ảnh, đáp án và lời giải. Tiếp tục lượt dở không tạo lại đề.
- **FR-045** — Khi tạo lượt tùy chỉnh, chọn tất cả, chỉ câu từng trả lời sai hoặc chỉ câu chưa từng làm. Hai bộ lọc loại trừ nhau. Tính theo tài khoản và câu trong bài qua cả hai chế độ. Ghi nhận khi kiểm tra câu hoặc nộp bài. Từng sai gồm cả câu sau đó đã làm đúng. Chưa từng làm nghĩa là chưa có lần trả lời được chấm, kể cả chỉ từng bỏ trống. Lọc trước, rồi cho chọn từ 1 đến toàn bộ số câu phù hợp. Nếu bật đảo câu, chọn ngẫu nhiên không lặp, nếu tắt lấy các câu đầu tiên. Nút làm lại câu sai từ kết quả vẫn chỉ lấy câu sai ở lượt đó theo FR-035.
- **FR-046** — Chỉ với Thi thử đã bật giới hạn, thời gian tính từ khi bấm “Bắt đầu”, tiếp tục trôi khi đóng trang hoặc đổi thiết bị. Khi hết giờ, tự nộp đúng một lần, không yêu cầu xác nhận câu trống. Chấm trên số câu thực tế trong lượt, phân biệt điểm lượt tùy chỉnh với điểm toàn bài.

- **FR-047** — Chủ bài và người có quyền sửa có thể tạo, sửa và gán ngữ cảnh chung cho nhiều câu. Ngữ cảnh gồm các đoạn văn, bảng, công thức, mã hoặc hình xen kẽ theo thứ tự gốc. Mỗi câu tham chiếu tối đa một ngữ cảnh trong cùng phiên bản. Cho xem các câu bị ảnh hưởng trước khi lưu. Muốn xóa phải gỡ hoặc đổi hết liên kết. Bản sao có ngữ cảnh riêng, lượt cũ giữ nguyên nội dung.
- **FR-048** — Khi nhập, chỉ hiện một cảnh báo cho mỗi lỗi chung, liệt kê số câu liên quan và cho sửa tại nguồn. Mỗi câu bị ảnh hưởng chỉ tính một lần trong tổng cần duyệt. Không công bố nếu thiếu hình, thiếu ngữ cảnh được tham chiếu hoặc còn chữ AI điền chưa duyệt. Khi mở rộng, hiển thị ngữ cảnh hợp lệ cùng các câu liên quan.
- **FR-049** — Trong lúc làm và xem lại, đặt ngữ cảnh trên câu đang xem, cho thu gọn, mở rộng và phóng to ảnh. Hiển thị ngay cả khi vào thẳng một câu ở giữa nhóm. Khi tiếp tục, khôi phục ngữ cảnh đúng phiên bản. Giữ nguyên câu dẫn gốc, phân biệt số câu gốc và vị trí trong lượt.
- **FR-050** — Lọc và lấy đúng số câu theo FR-045 trước khi nhóm. Nếu đảo câu, xáo trộn các nhóm như một khối, coi câu độc lập là nhóm một câu và giữ thứ tự gốc bên trong mỗi nhóm. Nếu không đảo, giữ thứ tự đề. Chỉ mang theo ngữ cảnh của các câu được chọn. Không thêm câu cùng nhóm khi làm lại câu sai. Ngữ cảnh không tính vào số câu hay điểm.

### Tệp giải thích tùy chọn

Đặt [giai-thich.md](giai-thich.md) cạnh de-thi.md trong ZIP. Dòng đầu là `# Giải thích`. Mỗi mục bắt đầu bằng `## Câu N` khớp đúng số trong đề, tiếp theo là nội dung và các dòng `Nguồn: …` nếu có. Có thể thiếu mục hoặc đảo thứ tự. Nguồn có thể là tên tài liệu và trang, liên kết tham khảo, ghi chú tự tính hoặc chưa xác minh. Không bắt buộc đính kèm tài liệu nguồn. Dấu [CẦN KIỂM TRA] trong lời giải là cảnh báo riêng, không chặn hoàn tất đề hợp lệ.

### Định dạng Load MD

Ảnh PNG, JPG hoặc JPEG dùng đường dẫn tương đối như `![Biểu đồ câu 3](images/cau-003-hinh-01.png)`. Đặt hình của đề trước lựa chọn đầu tiên. Hình của lựa chọn nằm cùng dòng với ô chọn, ví dụ `- [ ] ![Hình B](images/cau-003-b-01.png)`. Có thể đặt nhiều hình theo thứ tự gốc. Mô tả ảnh không tiết lộ đáp án.

Dòng đầu tiên có nội dung là `# Tên bài`. Có thể khai báo các khối `## Context C01` sau tiêu đề bài và trước câu đầu tiên. Tham chiếu bằng dòng `@context: C01` ngay dưới tiêu đề câu theo [quy tắc nhập](contracts/import.md). Mỗi câu mở bằng `## Câu N` với N tăng liên tiếp từ 1. Phần đề gồm các dòng văn bản hoặc hình trước lựa chọn đầu tiên. Mỗi lựa chọn chiếm một dòng, bắt đầu bằng `- [ ] ` hoặc `- [x] ` (nguồn xác nhận) hoặc `- [?] ` (AI đề xuất) rồi đến nội dung. Sau lựa chọn chỉ chấp nhận lựa chọn tiếp theo, tiêu đề câu mới hoặc hết tệp, ngoài các dòng trắng. Không bao tệp trong khối mã. Xem [tệp mẫu](de-mau.md).

### Key Entities

- **Ngữ cảnh chung** có mã trong phiên bản đề và danh sách khối nội dung. Nhiều câu có thể trỏ đến cùng một ngữ cảnh.

- **Tài khoản và hồ sơ** gồm phương thức đăng nhập, tên tài khoản nếu có, email, tên hiển thị và thư viện cá nhân. Mỗi tài khoản sở hữu các môn, lượt làm và kết quả riêng.

- **Môn học** có tên và chứa từ 0 đến nhiều bài.
- **Bài trắc nghiệm** có tên, môn sở hữu, trạng thái nháp hoặc sẵn sàng và danh sách câu theo thứ tự soạn.
- **Câu hỏi** gồm đề, các lựa chọn và đáp án đúng khi hoàn tất.
- **Lượt làm** gắn với một tài khoản và một bài, lưu chế độ Luyện tập hoặc Thi thử, phạm vi toàn bài, tập tùy chọn hoặc câu sai, thứ tự hiển thị và hạn nộp nếu có, có trạng thái đang làm hoặc đã nộp, vị trí câu hiện tại và thời điểm lưu gần nhất, ghi nhận lựa chọn theo câu và kết quả khi nộp.

- **Quyền trực tiếp** gắn một tài khoản với môn hoặc bài, độc lập với liên kết chung và các tài khoản khác.
- **Liên kết chia sẻ** thuộc một môn hoặc một bài, có chủ sở hữu, quyền được cấp và trạng thái hiệu lực. Mã QR biểu diễn cùng liên kết.

- **Giải thích** thuộc một câu trong phiên bản đề, có nội dung và danh sách nguồn tùy chọn.
- **Lượt luyện câu sai** ghi nhận phiên bản đề, tập câu sai từ lần nộp được chọn, tiến độ và điểm riêng.

## Success Criteria

### Measurable Outcomes

- **SC-001** — Ít nhất 4/5 người dùng mới tự tạo được một môn và hoàn tất bài 3 câu trong 5 phút khi có sẵn nội dung để nhập.
- **SC-002** — Với 2 môn, mỗi môn 3 bài gồm cả bản nháp, sau khi đóng và mở lại trang, cả 6 bài giữ đúng môn, trạng thái và nội dung đã lưu.
- **SC-003** — Kết quả khớp đáp án đối chiếu trong 100% lượt thử gồm đúng hết, sai hết, bỏ trống hết, đổi đáp án và trả lời một phần.
- **SC-004** — Ít nhất 4/5 người thử tự tìm được câu sai, chỉ ra đáp án đúng và bắt đầu lượt mới trong 1 phút sau khi nộp.
- **SC-005** — Cả 11 luồng hoàn thành được ở chiều rộng 360 và 1280 điểm ảnh với dữ liệu thử có một câu dài 300 ký tự mà không phải cuộn ngang.

- **SC-006** — Trong 10 lần chuyển thiết bị sau khi thấy “Đã lưu”, cả 10 lần mở đúng câu, đúng số câu đã trả lời và đúng từng lựa chọn gần nhất.
- **SC-007** — Trong 20 lần thử mở dữ liệu riêng qua đường dẫn cũ hoặc nút quay lại sau đăng xuất hoặc đổi tài khoản, không lần nào đọc hoặc thay đổi được dữ liệu của tài khoản trước.
- **SC-008** — Ít nhất 4/5 người thử tự đổi tên hiển thị và mở lại bài đang làm từ hồ sơ trong 1 phút sau khi đăng nhập.

- **SC-009** — Văn bản sao chép khớp nội dung prompt đã công bố. Với 3 tệp Markdown đã đối chiếu từ đề PDF, PNG và JPEG, bản xem trước mở rộng giữ đúng 100% câu, thứ tự lựa chọn và dấu đáp án trong tệp.
- **SC-010** — Khi thử tệp rỗng, thiếu tiêu đề, trùng số câu hoặc sai dòng lựa chọn sau một lựa chọn hợp lệ, cả 4 lần đều báo lỗi và không tạo bài. Thiếu đáp án chặn hoàn tất. Với đáp án A và C, chọn C và A được 1 điểm, chỉ chọn A hoặc chọn A, B, C đều sai và được 0 điểm.

- **SC-011** — Đối chiếu gói đề có hai hình trong một câu, một lựa chọn chỉ có ảnh và một hình chung cho hai câu. Tất cả 5 vị trí phải hiển thị đúng ở bản xem trước mở rộng, lúc làm bài trên thiết bị thứ hai và khi xem kết quả. Không mất nhãn hoặc chú giải so với bản gốc.
- **SC-012** — Thử riêng từng trường hợp thiếu ảnh, ảnh hỏng và dấu cần kiểm tra. Cả 3 đều chỉ đúng vị trí cần sửa và không cho hoàn tất trước khi sửa.

- **SC-013** — Sau khi liên kết, đăng nhập lần lượt bằng Google, tên tài khoản kèm mật khẩu và email kèm mật khẩu. Cả 3 lần đều mở cùng hồ sơ và khôi phục đúng bài đang làm. Hủy Google hoặc từ chối liên kết không tạo thêm hồ sơ.

- **SC-014** — Cả 4 tổ hợp môn hoặc bài với URL hoặc QR đều mở đúng phạm vi ở cả hai trạng thái đã và chưa đăng nhập sau khi hoàn tất đăng nhập nếu cần. Không lần nào lộ bản nháp hoặc điểm người khác.
- **SC-015** — Sau khi thu hồi rồi bật lại chia sẻ, cả URL và QR cũ đều bị từ chối ở cả hai phạm vi. Liên kết còn hiệu lực khác vẫn mở đúng nội dung.

- **SC-016** — Trong thử nghiệm sửa câu 2 của bài hai câu, câu 1 giữ nguyên. Cả lượt đã nộp và lượt đang làm giữ đáp án cũ, lượt mới dùng đáp án mới.
- **SC-017** — Thử 5 gói có lời giải đầy đủ, thiếu một mục, đảo thứ tự, trùng số câu và không có tệp giải thích. Cả 5 đều nhập được đề hợp lệ, không gắn nhầm lời giải và chỉ hiện lời giải đúng thời điểm theo FR-034.
- **SC-018** — Với tình huống 5 câu ở luồng 11, hai lượt luyện lần lượt có 2 và 1 câu. Sau khi đăng nhập lại, điểm toàn bài vẫn là 2/5.

- **SC-019** — Thử cả 4 tổ hợp hai tùy chọn trên cùng đề có đáp án gốc, câu thiếu đáp án và câu mờ. Không thay đáp án nguồn, không đánh dấu AI khi tắt, không cho hoàn tất khi còn đề xuất chưa xác nhận.
- **SC-020** — Đối chiếu từng câu và lựa chọn với bản gốc trong bộ thử có lỗi chính tả, dấu âm, từ phủ định và công thức. Ngoài thay đổi định dạng đã nêu, yêu cầu 0 câu thêm, 0 phương án thêm và 0 thay đổi chữ ở phần đọc được. Phần mờ phải có cảnh báo.

- **SC-021** — Nhập một câu có hai đoạn mờ trong đề và một đoạn trong lựa chọn. Bản xem trước đánh dấu đủ 3 vị trí. Xác nhận một, sửa và xác nhận một, bỏ một rồi mở lại bản nháp. Chỉ vị trí cuối còn cần kiểm tra. Sau khi xử lý, đề không hiển thị ký hiệu phục dựng.

- **SC-022** — Với 50 câu chỉ có câu 3 và 17 cần duyệt, mặc định hiện đúng hai câu dù câu 3 có hai lỗi. Sửa một lỗi ở câu 3, mở rộng thấy đủ 50 câu và phần vừa sửa. Duyệt xong câu 17 rồi thu gọn chỉ thấy câu 3. Sửa nốt lỗi cuối, danh sách trống và vẫn mở lại được cả 50 câu.

- **SC-023** — Trong hai tình huống 6 và 7 của luồng 3, danh sách lọc đúng toàn bộ, số câu và thứ tự không đổi khi tiếp tục, thời gian không đặt lại và chỉ có một kết quả khi hết giờ. Cùng lựa chọn đúng phải cho cùng điểm trong cả 4 tổ hợp đảo câu và đáp án.

- **SC-024** — Trong tình huống 8 của luồng 3, sau 24 giờ, lượt Luyện tập vẫn chưa nộp. Khi tiếp tục, vị trí, thứ tự câu và phương án, lựa chọn và trạng thái kiểm tra từng câu đều khớp lần lưu cuối. Kiểm tra cả lượt toàn bài và lượt làm lại câu sai.

- **SC-025** — Với đề mẫu C01, khi đảo, câu 1 và 2 luôn liền nhau theo thứ tự gốc, câu 3 không có hình chung. Chọn riêng câu 2, tiếp tục trên thiết bị khác rồi xem kết quả vẫn thấy đúng ảnh và điểm tính trên một câu.
- **SC-026** — Khi bỏ ảnh chung khỏi ZIP, bản xem trước báo một lỗi ảnh cho hai câu, không thể hoàn tất. Bổ sung ảnh một lần khắc phục cả hai. Sửa ngữ cảnh và công bố lại không đổi lượt cũ hoặc bản sao.

## Assumptions

- Lưu bản đồng bộ không tự tạo bản sao. Bản sao đã tạo thuộc người sao chép và tồn tại độc lập sau khi thu hồi. Người nhận cần tài khoản để lưu tiến độ. Liên kết có hiệu lực cho đến khi chủ sở hữu thu hồi.

- Người học tự chọn công cụ AI bên ngoài để đọc tài liệu. Trang web cung cấp prompt và đọc đề Markdown kèm ảnh. Việc cắt ảnh phụ thuộc công cụ AI được chọn. Người học cần đối chiếu nội dung với nguồn vì AI có thể trích sai ngay cả khi tệp hợp lệ.

- Người dùng có thể chọn Google hoặc tài khoản và mật khẩu. Cần kết nối mạng để lưu theo tài khoản và tiếp tục trên thiết bị khác.
- Người học tự cung cấp câu hỏi và đáp án, mỗi câu có một hoặc nhiều đáp án đúng. Thi thử mặc định không giới hạn thời gian cho đến khi bật đặt giờ. Luyện tập luôn không giới hạn thời gian.
- Chưa bao gồm nhập tự động từ bản Vercel, lịch sử toàn bộ lượt nộp.
