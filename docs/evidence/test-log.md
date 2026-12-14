# Nhật ký kiểm thử — 14/12/2026

## Môi trường và phiên bản

- Windows, Node v24.22.1, npm, Vite 7.1.5; trình duyệt in-app, locale tiếng Anh.
- A: starter `6157a85` → triển khai `45fab7a`.
- B: starter `a759863` → quy ước `c42e760` → triển khai ban đầu `2800df6` → lượt sửa `6b1d0e0`, hồ sơ nộp bài ở commit sau.
- Giao diện A chạy cổng 5190, B cổng 5290 khi kiểm thử; lần lượt thay API cổng 5191 để không dùng nhầm DB. Không kiểm A khi API B đang chạy.
- DB A và B tách riêng, không đưa file DB lên Git. Ba phòng và ba lịch seed giữ nguyên từ starter.
- Ảnh `a-rooms.jpg`, `b-rooms.jpg`: trước khi tạo lịch kiểm thử. `b-final-rooms.jpg`, `b-bookings.jpg`: bản B cuối, có dữ liệu tạo thật trong kiểm thử.

## Bấm thử A

| Ca | Kết quả quan sát |
|---|---|
| Điều hướng Phòng họp / Lịch của tôi | Chạy; danh sách chỉ chứa lịch Nam, không hiện lịch Phỏng vấn của Hà. |
| Nút đặt Phòng Sen, Trúc, Mai | Mở đúng tên phòng; nút Đóng đóng form; liên kết Roomly trở về danh sách. |
| Đặt “Kiểm thử A”, Phòng Mai, 14/12/2026 09:00–10:00 | Thành công; tải lại rồi vào Lịch của tôi vẫn thấy lịch. |
| Gửi lại cùng khung giờ | Báo “Phòng đã có người đặt trong giờ này”, không thêm lịch. |
| Để trống nội dung | Hiện “Please fill out this field.”; ảnh a-validation.jpg cũng ghi ô ngày 12/14/2026. |
| Giờ kết thúc 11:00, bắt đầu 12:00 | Báo “Giờ kết thúc phải sau giờ bắt đầu.” |
| Hủy → Giữ lịch | Lịch còn nguyên. |
| Hủy → Xác nhận hủy → tải lại | Lịch “Kiểm thử A” mất khỏi danh sách. |
| Đặt lại cùng phòng/ngày/giờ | Thành công với tên “Đặt lại sau hủy A”. |
| API dừng → tải lại → Thử lại | Thông báo lỗi tiếng Việt, nút Thử lại thực hiện tải lại. |
| 390px, Lịch của tôi | scrollWidth=390, innerWidth=390; các thẻ/nút nằm trong chiều rộng màn hình. |

Đọc DB sau khi hủy:

```json
{"testRow": []}
```

Truy vấn: `SELECT * FROM bookings WHERE title = 'Kiểm thử A'`. API A dùng DELETE, không có cột status.

## Bấm thử B ban đầu

| Ca | Kết quả quan sát |
|---|---|
| Ngày 14/12/2026 | Sen bận 09:00–10:00, Trúc bận 13:30–14:30, Mai trống trước khi tạo lịch thử. |
| Đổi 15/12/2026 | Sen/Trúc trống; Mai bận 14:00–15:30. |
| Đặt phòng này trên cả ba thẻ | Form chọn đúng phòng và giữ ngày đang xem. |
| Đặt “Kiểm thử B”, Mai, 14/12/2026 09:00–10:00 | Thành công; tải lại vẫn còn. |
| Đặt trùng | Thông báo tiếng Việt; không tạo thừa. |
| Hủy → Quay lại | Không thay đổi lịch. |
| Hủy → Xác nhận → tải lại | “Kiểm thử B” vẫn hiển thị, nhãn Đã hủy, không có nút Hủy lịch. |
| Đặt lại cùng khung giờ | Thành công: “Đặt lại sau hủy B”. |
| Bỏ trống Nội dung rồi gửi | **Lỗi**: thông báo trình duyệt tiếng Anh. Lưu b-before-fix-validation.jpg. |

## B sau sửa

| Ca | Kết quả quan sát |
|---|---|
| API dừng → tải lại; bật lại API → Thử lại | Thông báo tiếng Việt; Thử lại tải thành công ba phòng. |
| Nội dung trống | Báo “Vui lòng nhập nội dung cuộc họp.” bằng tiếng Việt; b-after-fix-validation.jpg. |
| Nội dung “Không được gửi ngày cũ”, ngày 31/02/2026 | Báo lỗi ngày; không lưu bất kỳ lịch nào có tên đó. |
| Ngày hợp lệ, giờ bắt đầu 12:00, kết thúc 11:00 | Báo lỗi giờ bằng tiếng Việt, không gửi. |
| Sửa kết thúc 13:00, tên “Kiểm thử sau sửa B”, ngày 16/12/2026 | Thành công, tải lại có lịch. |
| Ngày ở màn phòng nhập “sai” | Báo lỗi tiếng Việt, cả ba nút Đặt phòng này vô hiệu; nhập ngày hợp lệ thì nút bật lại. |
| Hộp hủy → Escape | Đóng hộp, lịch không đổi, focus trả về nút Hủy lịch. |
| 390px, Phòng họp | scrollWidth=375 <= innerWidth=390; thẻ xếp một cột, nút bấm được. |
| Computed style nút chính | rgb(179, 18, 27) = #b3121b. |

DB B sau hủy/tải lại:

```json
{
  "cancelled": [{"id":4,"room_id":3,"owner":"Nam","title":"Kiểm thử B","date":"2026-12-14","start_time":"09:00","end_time":"10:00","status":"cancelled"}],
  "invalidDate": []
}
```

## Kiểm tra tự động có thể chạy lại

Lệnh `node --test tests/api.test.mjs` chạy server con với DB trong bộ nhớ, không đụng dữ liệu demo:

```text
✔ validation rejects invalid displayed dates, empty content and reversed times
✔ booking lifecycle preserves cancellation, frees time and rejects invalid data
tests 2
pass 2
fail 0
```

Kiểm tra API gồm tạo lịch, ép owner=Nam, không hủy được lịch Hà, báo trùng 409, hủy mềm, giữ ngày ISO, đặt lại sau hủy, báo trùng lịch còn hiệu lực, từ chối phòng/ngày/giờ/nội dung sai và kiểm số bản ghi không tăng do request lỗi.

`npm run build` PASS cho cả A và B; B sau sửa 31 modules. `git diff --check` PASS, có cảnh báo tự chuyển LF/CRLF trên Windows.

## Phạm vi và giới hạn

- Các ca chính được thao tác trên trình duyệt; DB/API dùng để xác minh lưu bền và hủy mềm, không suy luận chỉ từ ảnh.
- Chưa kiểm nhiều người dùng đồng thời, trình đọc màn hình hoặc toàn bộ browser khác. Không coi số 12/12 là bằng chứng không còn mọi lỗi.
- Giữ cùng phiên bản dependency starter để so A/B. `npm audit` báo 1 dependency dev mức high ở Vite 7.1.5; bài chạy local, chưa phải bản triển khai production.
- Các ảnh gốc được giữ; comparison.jpg chỉ ghép, thu nhỏ và thêm nhãn, không chỉnh nội dung giao diện.
