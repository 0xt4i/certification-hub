---
id: "resilient-workloads"
moduleId: "resilient-architectures"
type: "integration"
difficulty: "advanced"
estimatedMinutes: 50
order: 1000
mode: "either"
prerequisites: ["secure-foundation","multi-az-web","decoupled-orders"]
awsServices: ["Amazon SQS","Amazon EC2","Elastic Load Balancing"]
title: "Khối lượng công việc hướng sự kiện có khả năng phục hồi"
description: "Chạy diễn tập retry, DLQ và replay của hệ thống đặt chỗ, rồi ghép với kiến trúc đa AZ."
---

## Kiến trúc

Luồng booking đi từ API vào hàng đợi rồi đến worker và vùng lưu trữ ban đầu. Dùng [lab hàng đợi](../labs/decoupled-orders/README.md) để xác định retry và [lab đa AZ](../labs/multi-az-web/README.md) để xác định lỗi một vùng ảnh hưởng đến thành phần nào. Đối chiếu ranh giới quyền từ [nền tảng bảo mật](../../01-secure/integration/README.md).

## Diễn tập

1. Tạo ba sự kiện thử có cùng schema và ID riêng. Một sự kiện hợp lệ, một sự kiện được gửi hai lần, một sự kiện lỗi có thể sửa sau.
2. Xử lý theo ID duy nhất. Ghi lần nhận, thời điểm và kết quả cuối của từng sự kiện. Đưa sự kiện lỗi vào DLQ sau số lần nhận đã định.
3. Sửa dữ liệu lỗi và replay với cùng ID. Mô phỏng worker dừng sau khi ghi nhưng trước khi xác nhận message. Chạy lại và xác nhận chỉ có một bản ghi cuối.
4. Trên sơ đồ đa AZ, đánh dấu việc xảy ra khi mất một subnet. Ghi các giả định về khả năng phục hồi của phần quản lý bởi AWS.

## Xác nhận

- [ ] Message trùng không tạo bản ghi trùng.
- [ ] Message lỗi đi vào DLQ và có trace sau replay.
- [ ] Có mốc bắt đầu, mốc phục hồi và kết quả đếm sự kiện sau sự cố.

## Xử lý lỗi

Nếu replay sinh dữ liệu trùng, kiểm tra dấu vết giao dịch ghi và thứ tự xác nhận message. Nếu lỗi không vào DLQ, kiểm tra số lần nhận và đường đi sau quá hạn.

## Dọn dẹp

Lưu trace và fixture để tích hợp dữ liệu. Nếu tạo queue thử, xóa queue thuộc riêng bài sau khi đọc hết evidence.
