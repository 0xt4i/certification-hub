---
id: private-content
title: Phân phối nội dung S3 riêng tư
description: Phân phối nội dung tĩnh qua CloudFront mà không mở bucket S3 công khai.
moduleId: secure-architectures
type: hands-on
mode: either
order: 60
estimatedMinutes: 30
difficulty: intermediate
awsServices:
  - Amazon S3
  - Amazon CloudFront
  - AWS IAM
prerequisites: []
relatedQuestionIds: []
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 01-security
  moduleName: Bảo mật nội dung
  domain: Thiết kế bảo mật
---

## Tình huống

Trang web toàn cầu cần tải ảnh nhanh, nhưng bucket gốc phải chỉ cho phép CloudFront truy cập.

## Các bước

1. Đặt bucket S3 ở chế độ chặn truy cập công khai.
2. Tạo CloudFront distribution với S3 origin.
3. Cấu hình Origin Access Control và chính sách bucket giới hạn đúng distribution.
4. Mô tả cache behavior và cách vô hiệu hóa cache khi cần.

## Xác nhận

Tải một file thử lên bucket mới. Thay hai URL bên dưới bằng URL CloudFront và URL S3 REST của cùng object. Chạy không kèm credentials và lưu mã HTTP.

```bash
curl -I https://CLOUDFRONT_DOMAIN/lab.svg
curl -I https://LAB_BUCKET.s3.REGION.amazonaws.com/lab.svg
```

Chờ distribution triển khai xong. CloudFront trả `200`, còn truy cập S3 trực tiếp bị từ chối.

## Xử lý lỗi

Nếu cả hai trả lỗi, kiểm tra đúng object key, trạng thái distribution, OAC và ARN distribution trong bucket policy. Dùng S3 REST origin cho OAC.

## Dọn dẹp

Sau khi thu bằng chứng, tắt rồi xóa distribution thử nghiệm. Làm trống và xóa bucket riêng của bài. Ghi ngày giờ hoàn tất vào nhật ký.
