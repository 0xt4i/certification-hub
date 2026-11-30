---
title: Right-sizing và tự động co giãn
durationMinutes: 25
objective: Giảm tài nguyên nhàn rỗi mà vẫn đáp ứng mục tiêu hiệu năng.
relatedLabIds:
  - multi-az-web
order: 20
---

## Đo tài nguyên theo thời gian

So sánh CPU, memory, throughput, IOPS và độ trễ theo cả chu kỳ tải bình thường lẫn đỉnh. Right-sizing đổi cấu hình phù hợp hơn. Auto Scaling thay đổi số lượng theo tải. Khuyến nghị Compute Optimizer là dữ liệu để kiểm chứng cùng mục tiêu hiệu năng.

## Tình huống thiết kế

API có CPU thấp nhưng xử lý in-memory gần giới hạn RAM. Nếu giảm loại instance, kiểm thử peak và quan sát memory trước. Với môi trường chỉ dùng trong giờ hành chính, cân nhắc lịch tắt hoặc thu nhỏ.

## Tự kiểm tra

CPU trung bình 10% có đủ để giảm máy? Cần xem memory, đỉnh tải, yêu cầu phục hồi và thời gian scale trước khi đổi.

## Đọc thêm

- [vntechies · 01-compute-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/01-compute-services.md)
- [vntechies · 06-management-governance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/06-management-governance.md)
- [vntechies · R-performance-benchmarks.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/R-performance-benchmarks.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/compute-optimizer/latest/ug/what-is-compute-optimizer.html)
