---
id: kinesis-streaming
title: Lab 001 về Kinesis Data Streams, IAM và quan sát dữ liệu
description: Thiết kế luồng sự kiện near-real-time, tách quyền producer/consumer và kiểm tra hoạt động của stream.
costNote: Có thể phát sinh phí theo cấu hình capacity và thời gian tồn tại của stream; lên kế hoạch dọn dẹp sau lab.
moduleId: high-performing-architectures
type: hands-on
mode: either
order: 10
estimatedMinutes: 45
difficulty: beginner
awsServices:
  - Amazon Kinesis Data Streams
  - AWS IAM
  - Amazon CloudWatch
prerequisites: []
previousProgressId: kinesis-ingestion
relatedQuestionIds: []
sourceType: community-reference
region: ap-southeast-2
draft: false
legacyGroup:
  trackId: analytics-streaming
  trackName: Phân tích và truyền dữ liệu
  moduleCode: 01-kinesis
  moduleName: Amazon Kinesis Data Streams
  domain: Kiến trúc hiệu năng cao
---

## Tình huống

Nền tảng thương mại điện tử cần thu thập sự kiện đơn hàng để phục vụ dashboard vận hành và phân tích.

## Các bước

1. Phác thảo stream, partition key và thời gian lưu dữ liệu phù hợp với consumer.
2. Tách quyền ghi của producer khỏi quyền đọc của consumer theo nguyên tắc tối thiểu.
3. Gửi dữ liệu giả lập và xác nhận consumer có thể đọc bản ghi trong công cụ kiểm tra.
4. Đối chiếu metrics để nhận biết lưu lượng vào, lưu lượng đọc và độ trễ xử lý.
5. Đánh giá lựa chọn capacity, khả năng replay, chi phí và checklist dọn dẹp.

## Xác nhận

Dành một stream riêng cho bài, dùng profile producer để gửi ba bản ghi tổng hợp. Gửi hai bản ghi cùng partition key và bản thứ ba với key khác. Dùng profile consumer để đọc, lưu shard ID và sequence number đã lược bỏ thông tin nhạy cảm.

- [ ] Consumer đọc được dữ liệu thử.
- [ ] Role consumer bị từ chối khi thử ghi theo thiết kế phân quyền.
- [ ] Số bản ghi nhận khớp với số đã gửi. Ghi thời điểm gửi và đọc để đánh giá độ trễ.

## Xử lý lỗi

Xác nhận stream đang hoạt động, đúng Region và đúng role. Nếu tải dồn vào một shard, so sánh partition key của mẫu và xem lại cách chọn khóa.

## Dọn dẹp

Dừng producer và consumer trước. Xóa stream, role hoặc policy được tạo riêng cho lab. Giữ fixture và số liệu để dùng ở bài tích hợp.
