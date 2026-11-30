---
title: DNS, edge delivery và định tuyến toàn cầu
durationMinutes: 30
objective: Chọn cách giảm latency cho người dùng phân tán theo địa lý.
relatedLabIds:
  - private-content
order: 60
---

## Quyết định ở lớp giao tiếp phù hợp

Route 53 có thể trả lời DNS theo latency hoặc chính sách failover. CloudFront đưa nội dung HTTP tới edge và có thể cache. Global Accelerator cung cấp IP anycast và định tuyến kết nối TCP/UDP tới regional endpoint được hỗ trợ.

## Tình huống thiết kế

Dùng CloudFront cho website tải nhiều ảnh. Nếu hệ thống có endpoint TCP và đối tác cần IP cố định để allowlist, đánh giá Global Accelerator. Với hai bản triển khai theo vùng, kiểm tra chính sách Route 53 và thời gian cache DNS.

## Tự kiểm tra

Người dùng cần IP cố định và kết nối TCP tối ưu. Tính năng cache HTTP không giải quyết điều kiện đó.

## Đọc thêm

- [vntechies · 04-networking-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/04-networking-services.md)
- [vntechies · L-quyet-dinh-nhanh.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/L-quyet-dinh-nhanh.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/networking-and-content-delivery.html)
