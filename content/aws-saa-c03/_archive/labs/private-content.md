---
title: Phân phối nội dung S3 riêng tư
trackId: architecture-core
trackName: Kiến trúc nền tảng
moduleCode: 01-security
moduleName: Bảo mật nội dung
services:
  - Amazon S3
  - Amazon CloudFront
  - AWS IAM
domain: Thiết kế bảo mật
difficulty: Trung cấp
duration: 30 phút
objective: Phân phối nội dung tĩnh qua CloudFront mà không mở bucket S3 công khai.
scenario: Trang web toàn cầu cần tải ảnh nhanh, nhưng bucket gốc phải chỉ cho phép CloudFront truy cập.
steps:
  - Đặt bucket S3 ở chế độ chặn truy cập công khai.
  - Tạo CloudFront distribution với S3 origin.
  - Cấu hình Origin Access Control và chính sách bucket giới hạn đúng distribution.
  - Mô tả cache behavior và cách vô hiệu hóa cache khi cần.
relatedQuestionIds: []
order: 30
---
