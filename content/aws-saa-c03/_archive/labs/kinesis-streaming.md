---
title: Lab 001 về Kinesis Data Streams, IAM và quan sát dữ liệu
trackId: analytics-streaming
trackName: Phân tích và truyền dữ liệu
moduleCode: 01-kinesis
moduleName: Amazon Kinesis Data Streams
sourceType: community-reference
services:
  - Amazon Kinesis Data Streams
  - AWS IAM
  - Amazon CloudWatch
region: ap-southeast-2
costNote: Có thể phát sinh phí theo cấu hình capacity và thời gian tồn tại của stream; lên kế hoạch dọn dẹp sau lab.
domain: Kiến trúc hiệu năng cao
difficulty: Cơ bản
duration: 45 phút
objective: Thiết kế luồng sự kiện near-real-time, tách quyền producer/consumer và kiểm tra hoạt động của stream.
scenario: Nền tảng thương mại điện tử cần thu thập sự kiện đơn hàng để phục vụ dashboard vận hành và phân tích.
steps:
  - Phác thảo stream, partition key và thời gian lưu dữ liệu phù hợp với consumer.
  - Tách quyền ghi của producer khỏi quyền đọc của consumer theo nguyên tắc tối thiểu.
  - Gửi dữ liệu giả lập và xác nhận consumer có thể đọc bản ghi trong công cụ kiểm tra.
  - Đối chiếu metrics để nhận biết lưu lượng vào, lưu lượng đọc và độ trễ xử lý.
  - Đánh giá lựa chọn capacity, khả năng replay, chi phí và checklist dọn dẹp.
relatedQuestionIds: []
order: 40
---
