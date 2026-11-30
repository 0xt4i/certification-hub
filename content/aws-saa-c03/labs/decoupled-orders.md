---
title: Tách rời xử lý đơn hàng
trackId: architecture-core
trackName: Kiến trúc nền tảng
moduleCode: 03-messaging
moduleName: Messaging và xử lý bất đồng bộ
services:
  - Amazon SQS
  - Amazon EC2
domain: Kiến trúc hiệu năng cao
difficulty: Cơ bản
duration: 25 phút
objective: Thiết kế hàng đợi để hấp thụ đột biến lưu lượng và xử lý lại thông điệp an toàn.
scenario: Lượng đơn hàng tăng đột biến trong thời gian khuyến mãi; hệ thống thanh toán không được mất đơn.
steps:
  - Đặt Amazon SQS giữa API nhận đơn và worker xử lý.
  - Chọn visibility timeout dài hơn thời gian xử lý thông thường.
  - Thêm dead-letter queue cho thông điệp lỗi lặp lại.
  - Giải thích cách scale worker dựa trên số lượng thông điệp tồn đọng.
relatedQuestionIds: []
order: 20
---

## Kiểm tra kết quả

Sau khi sơ đồ đã có hàng đợi chính và dead-letter queue, mô phỏng một đơn hàng lỗi lặp lại. Theo dõi số lần worker nhận đơn và chỉ ra lúc nào thông điệp đi vào dead-letter queue. Đối chiếu với [bài lý thuyết về SQS và visibility timeout](../theory/resilient-architectures/asynchronous-systems/resilient-queues.md).
