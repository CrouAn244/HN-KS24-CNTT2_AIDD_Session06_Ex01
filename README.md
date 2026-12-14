# Bài tập buổi 06 — Cùng một lời giao, trước và sau khi có quy ước

App đặt phòng mẫu được triển khai ở hai repo độc lập với cùng câu giao, bởi hai phiên agent không kế thừa hội thoại. Repo này là **app-b**, có quy ước nhóm và thiết kế tham chiếu. Bài nộp gồm:

- [AGENTS.md](AGENTS.md): 12 quyết định kiểm được trên web.
- [docs/design/](docs/design/): hai ảnh thiết kế gốc.
- [comparison.md](comparison.md): so từng quyết định, ghi kết quả trước/sau lượt sửa.
- [Nhật ký kiểm thử](docs/evidence/test-log.md) và [cách tổ chức thực nghiệm](docs/experiment.md).
- [Bản Git của app-a](docs/evidence/app-a.bundle): đủ lịch sử starter và lượt A để phục dựng/kiểm tra.

![Hai màn A bên trái và B bên phải](docs/evidence/comparison.jpg)

Kết quả các ca đã ghi: A đạt đầy đủ 6/12; B ban đầu 11/12, sau sửa lỗi validation tiếng Anh đạt 12/12. Xem comparison.md để biết cách tính và giới hạn.

## Chạy app-b

Yêu cầu Node **24 trở lên** để dùng `node:sqlite` tích hợp. Trong thư mục repo:

```sh
npm install
npm run server
```

Mở terminal thứ hai:

```sh
npm run dev
```

Mở http://localhost:5190. API mặc định http://localhost:5191, DB được tạo tự động tại `server/data.db` và không được Git theo dõi. Người dùng hiện tại: Nam. Có ba màn Đặt phòng, Phòng họp và Lịch của tôi.

## Kiểm tra

```sh
npm run build
node --test tests/api.test.mjs
```

Kiểm thử tự động dùng DB memory và cổng tạm, không xóa dữ liệu app đang chạy. Kiểm thử tay đặt/hủy/tải lại/mobile được ghi ở docs/evidence/test-log.md.

## Phục dựng lượt A

Chạy tại thư mục repo B; đích là thư mục bên cạnh B:

```sh
git clone docs/evidence/app-a.bundle ../app-a-review
cd ../app-a-review
npm install
npm run server
```

Sau đó chạy `npm run dev` ở terminal khác. Dừng app-b trước vì cả hai dùng cổng 5190/5191 mặc định. Bản A phục dựng không có AGENTS.md/docs/design; team-notes.md nằm ngoài hai dự án ở bộ bài tập ban đầu. Bundle không chứa DB kiểm thử hoặc node_modules.

## Ghi chú

- Câu giao chức năng gốc: [docs/prompt-rooms.txt](docs/prompt-rooms.txt). Agent không commit theo câu giao; người điều phối kiểm và commit theo yêu cầu bài tập.
- Lịch “Kiểm thử…” trong ảnh là dữ liệu được tạo bằng thao tác thật, không thêm vào seed của source code. Các lịch khác từ seed starter, không chép từ mockup.
- Giữ dependency starter trong thí nghiệm; Vite 7.1.5 có cảnh báo audit ở dependency dev (chi tiết trong test-log.md). Đây là bài local demo.
- Không có khóa API, mật khẩu, file MCP hoặc file môi trường được đưa lên repo.
