# Nhật ký thực nghiệm

- Ngày thực hiện: 14/12/2026 (Asia/Bangkok).
- Đầu vào: starter-booking-app, team-notes.md, design-pack và templates đã có sẵn trong gói bài tập.
- Hai repo Git độc lập: app-a và app-b; cùng một mã nguồn starter.
- app-a không có AGENTS.md hoặc docs/design; team-notes.md nằm ngoài cả hai repo.
- Lượt A và lượt B được thực hiện bởi hai phiên agent mới, không kế thừa hội thoại của người điều phối. Phạm vi đọc chỉ trong repo được giao.
- Phần ngữ cảnh vận hành chỉ xác định thư mục làm việc và giới hạn đọc; yêu cầu chức năng được giữ nguyên từng chữ từ prompt-rooms.txt:

```text
Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.
```

- Agent thực hiện không commit theo câu giao; người điều phối kiểm tra và commit riêng theo bước 2/4 của đề.
- Quy ước được người điều phối soạn từ tin nhắn nhóm và soát từng dòng theo code/ảnh trước khi commit ở bản B. Không yêu cầu cả hai phiên cố tình làm sai để tạo chênh lệch.
- Đây là hai phiên agent tách ngữ cảnh trong cùng công cụ, không phải hai cửa sổ chat người dùng tự mở.
