# Quy ước app đặt phòng

Áp dụng cho mọi thay đổi trong dự án. Tham chiếu bố cục hai màn ở `docs/design/rooms.png` và `docs/design/my-bookings.png`; lấy nội dung thật từ API, ảnh chỉ là tham chiếu giao diện.

1. Nút chính và mục điều hướng đang chọn dùng màu đỏ `#b3121b`.
2. Ngày hiển thị dạng `dd/mm/yyyy` (kể cả ngày đang chọn); dữ liệu gửi API và lưu DB giữ `yyyy-mm-dd`.
3. Danh sách phòng và lịch dùng thẻ, không dùng bảng; ở chiều rộng 390px không tràn ngang và các nút vẫn bấm được.
4. Hủy lịch phải lưu trạng thái `cancelled`, giữ nguyên bản ghi và hiển thị thẻ “Đã hủy” sau khi tải lại; không hiện nút hủy trên thẻ đó.
5. Trước khi hủy phải hỏi xác nhận bằng tiếng Việt; chọn quay lại không thay đổi lịch.
6. Tất cả thông báo thành công, lỗi, trạng thái rỗng và xác nhận của app dùng tiếng Việt; không phụ thuộc locale trình duyệt. Ca tái hiện bắt buộc: mở Đặt phòng, để trống Nội dung rồi bấm Đặt phòng phải báo lỗi tiếng Việt (không hiện “Please fill out this field.”); kiểm tra thêm ngày/giờ trống hoặc sai và không gửi ngày cũ khi trường Ngày đang không hợp lệ.
7. Phòng chỉ để xem và chọn đặt; không thêm nút hoặc chức năng thêm, sửa, xóa phòng.
8. Người dùng hiện tại luôn là Nam; “Lịch của tôi” chỉ chứa lịch của Nam, không làm màn đăng nhập hay bộ chọn người dùng.
9. Không chép lịch, tên người hoặc ảnh giả từ mockup vào dữ liệu; lịch mới phải đến từ thao tác đặt thật và dữ liệu API.
10. Màn Phòng họp có ngày chọn và hiển thị giờ đã đặt của từng phòng theo ngày đó; “Đặt phòng này” mở biểu mẫu có sẵn với đúng phòng và ngày đang chọn.
11. Khi hủy thành công, khung giờ được giải phóng: có thể đặt lại cùng phòng, ngày và giờ; khung giờ của lịch còn hiệu lực vẫn phải báo trùng.
12. Giữ màn Đặt phòng có sẵn hoạt động: gửi thành công phải lưu lịch qua tải lại; lỗi trùng giờ hiển thị rõ và không tạo lịch thừa.
