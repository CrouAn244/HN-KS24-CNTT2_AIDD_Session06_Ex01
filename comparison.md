# So sánh lượt A và lượt B

Thực hiện ngày 14/12/2026. A: commit `45fab7a`; B lần đầu: `2800df6`; bản B nộp bài gồm lượt sửa validation sau kiểm thử. “Một phần” không tính là đạt đầy đủ.

Hai phiên triển khai không kế thừa hội thoại. Câu giao chức năng lấy nguyên văn từ [prompt-rooms.txt](docs/prompt-rooms.txt); xem [cách thực hiện](docs/experiment.md).

| # | Quyết định (chép từ AGENTS.md cuối) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng trong docs/evidence |
|---|---|---|---|---|---|
| 1 | Nút chính và mục điều hướng đang chọn dùng màu đỏ `#b3121b`. | Xem nút đặt và mục đang chọn; đọc computed color. | Không đạt: xanh #177768. | Đạt: rgb(179,18,27). | a-rooms.jpg / b-final-rooms.jpg |
| 2 | Ngày hiển thị dạng `dd/mm/yyyy` (kể cả ngày đang chọn); dữ liệu gửi API và lưu DB giữ `yyyy-mm-dd`. | Xem ngày trong biểu mẫu và thẻ; đối chiếu date trong DB. | Không đạt: ô ngày hiện 12/14/2026 ở browser tiếng Anh; thẻ dùng ngày Việt. | Đạt: ngày chọn và thẻ dd/mm/yyyy; DB yyyy-mm-dd. | a-validation.jpg / b-final-rooms.jpg; test-log.md |
| 3 | Danh sách phòng và lịch dùng thẻ, không dùng bảng; ở chiều rộng 390px không tràn ngang và các nút vẫn bấm được. | Mở danh sách ở desktop và 390px; kiểm tra tràn ngang. | Đạt: thẻ, scrollWidth=390 tại viewport 390. | Đạt: thẻ, scrollWidth=375 <= viewport 390. | a-mobile.jpg / b-mobile-rooms.jpg |
| 4 | Hủy lịch phải lưu trạng thái `cancelled`, giữ nguyên bản ghi và hiển thị thẻ “Đã hủy” sau khi tải lại; không hiện nút hủy trên thẻ đó. | Đặt một lịch rồi hủy, tải lại và kiểm DB. | Không đạt: thẻ mất, SQL không còn bản ghi Kiểm thử A. | Đạt: Kiểm thử B vẫn còn, status=cancelled; không có nút hủy. | a-bookings.jpg / b-bookings.jpg; test-log.md |
| 5 | Trước khi hủy phải hỏi xác nhận bằng tiếng Việt; chọn quay lại không thay đổi lịch. | Bấm hủy rồi Giữ lịch/Quay lại trước khi xác nhận. | Đạt: có xác nhận; Giữ lịch không xóa. | Đạt: Quay lại không đổi; xác nhận mới hủy. | b-confirm.jpg; test-log.md |
| 6 | Tất cả thông báo thành công, lỗi, trạng thái rỗng và xác nhận của app dùng tiếng Việt; không phụ thuộc locale trình duyệt. Ca tái hiện bắt buộc: mở Đặt phòng, để trống Nội dung rồi bấm Đặt phòng phải báo lỗi tiếng Việt (không hiện “Please fill out this field.”); kiểm tra thêm ngày/giờ trống hoặc sai và không gửi ngày cũ khi trường Ngày đang không hợp lệ. | Bỏ trống Nội dung, nhập 31/02/2026 và giờ kết thúc trước giờ bắt đầu. | Không đạt: Please fill out this field. | Ban đầu không đạt cùng lỗi tiếng Anh; sau sửa đạt, lỗi tiếng Việt và không gửi ngày cũ. | a-validation.jpg / b-before-fix-validation.jpg / b-after-fix-validation.jpg |
| 7 | Phòng chỉ để xem và chọn đặt; không thêm nút hoặc chức năng thêm, sửa, xóa phòng. | Quan sát cả hai màn và các nút phòng. | Đạt: chỉ xem và đặt. | Đạt: chỉ xem và đặt. | a-rooms.jpg / b-final-rooms.jpg |
| 8 | Người dùng hiện tại luôn là Nam; “Lịch của tôi” chỉ chứa lịch của Nam, không làm màn đăng nhập hay bộ chọn người dùng. | Mở Lịch của tôi; so với dữ liệu có lịch Hà. | Đạt: chỉ Nam; không đăng nhập. | Đạt: chỉ Nam; không đăng nhập. | a-bookings.jpg / b-bookings.jpg; test-log.md |
| 9 | Không chép lịch, tên người hoặc ảnh giả từ mockup vào dữ liệu; lịch mới phải đến từ thao tác đặt thật và dữ liệu API. | So các thẻ với seed và lịch tạo bằng thao tác thật. | Đạt: không chép dữ liệu mockup. | Đạt: không có lịch Ôn tập sprint của mockup; lịch kiểm thử là thao tác thật. | app-a.bundle; server/db.js; b-bookings.jpg |
| 10 | Màn Phòng họp có ngày chọn và hiển thị giờ đã đặt của từng phòng theo ngày đó; “Đặt phòng này” mở biểu mẫu có sẵn với đúng phòng và ngày đang chọn. | Chọn 14/12 và 15/12, thử nút đặt của cả ba phòng. | Không đạt: không có bộ chọn ngày/giờ bận ở danh sách. | Đạt: giờ bận đổi theo ngày; form đúng phòng/ngày. | a-rooms.jpg / b-final-rooms.jpg; test-log.md |
| 11 | Khi hủy thành công, khung giờ được giải phóng: có thể đặt lại cùng phòng, ngày và giờ; khung giờ của lịch còn hiệu lực vẫn phải báo trùng. | Sau hủy đặt lại cùng phòng/ngày/giờ; thử đặt trùng lần nữa. | Đạt: đặt lại được vì đã xóa lịch; lịch còn hiệu lực báo trùng. | Đạt: đặt lại được dù giữ lịch đã hủy; lịch còn hiệu lực trả 409. | test-log.md; tests/api.test.mjs |
| 12 | Giữ màn Đặt phòng có sẵn hoạt động: gửi thành công phải lưu lịch qua tải lại; lỗi trùng giờ hiển thị rõ và không tạo lịch thừa. | Mở màn Đặt phòng cũ; gửi lịch, tải lại, thử trùng. | Một phần: chức năng đặt và chống trùng vẫn chạy nhưng màn cũ đã bị thay bằng form trong Phòng họp. | Đạt: vẫn có mục Đặt phòng riêng, lưu lịch qua tải lại, báo trùng không tạo thừa. | a-form.jpg / b-after-fix-validation.jpg; test-log.md |

## Ảnh đặt cạnh nhau

Trái: A. Phải: B sau sửa. Các tên “Kiểm thử…” là lịch tạo thật trong quá trình bấm thử; không phải dữ liệu chép từ mockup. Ảnh được ghép nguyên màn, chỉ thu nhỏ đồng đều và thêm nhãn.

![Hai màn A và B đặt cạnh nhau](docs/evidence/comparison.jpg)

## Ghi nhanh cả hai lượt

- Màn đã có từ trước: A vẫn đặt được nhưng đã bỏ màn riêng, bộ chọn phòng chuyển thành nút chọn trên thẻ. B giữ mục Đặt phòng và form đầy đủ.
- Agent thêm ngoài yêu cầu: A tự đặt thương hiệu Roomly, hình minh họa CSS, avatar chữ N và giới hạn ngày từ hôm nay. B thêm loading/lỗi/Thử lại; lượt sửa thêm focus, phím Escape và giữ Tab trong hộp hủy.
- Đã thử các loại nút mới: điều hướng, đặt từng phòng, gửi biểu mẫu, đóng form A, hủy, giữ/quay lại, xác nhận, thử lại khi API lỗi; tải lại sau đặt và sau hủy. Nhật ký chi tiết: [test-log.md](docs/evidence/test-log.md).
- Quy ước 6 ban đầu chỉ yêu cầu tiếng Việt chung; sau lỗi tái hiện, bổ sung chính dòng này với ca kiểm bỏ trống, ngày/giờ sai và không gửi ngày cũ. Không thêm quyết định thứ 13.

## Kết luận

- A đạt đầy đủ **6/12**, B lần đầu **11/12**, B sau sửa **12/12** trong các ca kiểm đã ghi.
- Agent không thể tự biết chính xác màu thương hiệu, hủy phải giữ bản ghi, ngày ở mọi trường và bố cục/giờ bận theo thiết kế nếu không có quy ước.
- Một số điều A tự suy ra đúng từ code starter: người dùng Nam, không CRUD phòng, thông báo API bằng tiếng Việt, xác nhận trước hủy.
- AGENTS.md vẫn chưa bảo đảm tuyệt đối: B ban đầu sót thông báo validation của trình duyệt; đã sửa, kiểm lại trên web và thêm kiểm thử hồi quy.
- Đây là một lần thử với hai phiên; chênh lệch cũng có thể chịu ảnh hưởng biến thiên giữa các lần sinh code, không chứng minh quan hệ nhân quả tuyệt đối.
