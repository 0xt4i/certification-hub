---
title: Backup, restore và kiểm tra khả năng khôi phục
durationMinutes: 30
objective: Xác định yêu cầu RPO/RTO và chiến lược backup phù hợp.
relatedLabIds: []
order: 70
---

## Đo khả năng khôi phục

RPO là lượng dữ liệu có thể chấp nhận mất, tính theo thời gian. RTO là thời gian chấp nhận gián đoạn. Chu kỳ backup, retention, vị trí bản sao và quyền truy cập phải phục vụ các mục tiêu đó. Đo RTO bằng một lần khôi phục thử có xác nhận dữ liệu sử dụng được.

## Tình huống thiết kế

Một ứng dụng cho phép mất tối đa một giờ dữ liệu và cần trở lại sau bốn giờ. Kiểm tra hỗ trợ point-in-time recovery hoặc tần suất backup, phục hồi vào môi trường tách biệt và chạy truy vấn xác nhận.

## Tự kiểm tra

Dashboard báo backup thành công. Điều đó xác nhận việc tạo bản sao. Cần phục hồi thử để biết dữ liệu và quy trình đáp ứng RTO.

## Đọc thêm

- [vntechies · A-nen-tang-kien-truc.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/A-nen-tang-kien-truc.md)
- [vntechies · 06-management-governance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/06-management-governance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/aws-backup/latest/devguide/backup-plan-options-and-configuration.html)
