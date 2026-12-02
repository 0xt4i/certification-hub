---
id: decoupled-orders
title: Tách rời xử lý đơn hàng
description: Thiết kế hàng đợi để hấp thụ đột biến lưu lượng và xử lý lại thông điệp an toàn.
moduleId: resilient-architectures
type: hands-on
mode: either
order: 20
estimatedMinutes: 25
difficulty: beginner
awsServices:
  - Amazon SQS
  - Amazon EC2
prerequisites: []
previousProgressId: resilient-queues
relatedQuestionIds: []
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 03-messaging
  moduleName: Nhắn tin và xử lý bất đồng bộ
  domain: Kiến trúc hiệu năng cao
---

## Tình huống

Lượng đơn hàng tăng đột biến trong thời gian khuyến mãi; hệ thống thanh toán không được mất đơn.

## Các bước

1. Đặt Amazon SQS giữa API nhận đơn và worker xử lý.
2. Chọn visibility timeout dài hơn thời gian xử lý thông thường.
3. Thêm dead-letter queue cho thông điệp lỗi lặp lại.
4. Giải thích cách scale worker dựa trên số lượng thông điệp tồn đọng.

## Kiểm tra kết quả

Sau khi sơ đồ đã có hàng đợi chính và dead-letter queue, mô phỏng một đơn hàng lỗi lặp lại. Theo dõi số lần worker nhận đơn và chỉ ra lúc nào thông điệp đi vào dead-letter queue.

## Xử lý lỗi

Nếu cùng đơn hàng tạo hai lần thanh toán trong mô phỏng, so sánh ID trên lần nhận đầu và lần retry. Ghi khóa idempotency tại thời điểm commit kết quả. Nếu thông điệp lỗi chưa vào DLQ, đối chiếu số lần worker nhận lại với ngưỡng redrive.

## Dọn dẹp

Lưu bảng trace có ID, số lần nhận, kết quả xử lý và trạng thái DLQ. Nếu thực hành trên AWS sandbox, xóa hàng đợi chính và DLQ dành riêng cho bài sau khi đã giữ bằng chứng.
