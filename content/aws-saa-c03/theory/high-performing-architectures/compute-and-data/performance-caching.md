---
title: Caching với CloudFront và ElastiCache
durationMinutes: 30
objective: Đặt cache tại edge hoặc application tier để giảm độ trễ.
relatedLabIds:
  - private-content
order: 20
---

## Đặt cache gần nơi phát sinh tải

CloudFront lưu nội dung tại edge để giảm độ trễ đến khách hàng và giảm tải origin. ElastiCache giữ dữ liệu truy cập thường xuyên gần ứng dụng. Xác định TTL, phương án làm mới và những phần của request phải có trong cache key.

## Tình huống thiết kế

Website có thumbnail công khai và API tài khoản. Cho thumbnail dùng cache tại edge với URL theo phiên bản. API có dữ liệu riêng cần cấu hình tránh dùng chung kết quả giữa người dùng. Cache kết quả truy vấn sản phẩm nếu chấp nhận độ trễ cập nhật.

## Tự kiểm tra

Cache hit cao nhưng người dùng thấy dữ liệu cũ. Kiểm tra TTL, cache key và quy trình vô hiệu hóa trước khi tăng kích thước cache.

## Đọc thêm

- [vntechies · 04-networking-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/04-networking-services.md)
- [vntechies · C-kien-truc-web-app.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/C-kien-truc-web-app.md)
- [vntechies · R-performance-benchmarks.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/R-performance-benchmarks.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ControllingTheCacheKey.html)
