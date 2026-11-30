---
title: Chọn database và chiến lược đọc/ghi
durationMinutes: 35
objective: Đánh giá relational, key-value, document, graph và in-memory workloads.
relatedLabIds:
  - multi-az-web
order: 30
---

## Bắt đầu từ kiểu truy vấn

Chọn database quan hệ khi cần joins và giao dịch quanh mô hình quan hệ. DynamoDB phù hợp khi thiết kế được khóa theo access patterns. Database document phù hợp với truy vấn tài liệu tương thích, còn Neptune hướng đến truy vấn quan hệ dạng đồ thị. Cache in-memory hỗ trợ dữ liệu nóng.

## Tình huống thiết kế

Sổ đơn hàng cần giao dịch và báo cáo kết hợp nhiều bảng. Chọn database quan hệ. Trạng thái phiên chỉ truy xuất theo ID có thể chuyển sang key-value. Đo tải đọc, ghi và phân phối khóa trước khi tối ưu.

Khi chuyển database đang hoạt động, đánh giá AWS DMS cho full load và sao chép thay đổi liên tục nếu nguồn và đích hỗ trợ. Chuẩn bị schema tương thích, kiểm tra độ trễ sao chép và xác thực dữ liệu đích trước khi chuyển lưu lượng.

## Tự kiểm tra

Tăng capacity cho DynamoDB khi một khóa nóng có giải quyết dứt điểm không? Kiểm tra thiết kế và phân bố key trước khi quyết định.

## Đọc thêm

- [vntechies · 03-database-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/03-database-services.md)
- [vntechies · E-kien-truc-database.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/E-kien-truc-database.md)
- [vntechies · 14-so-sanh-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/14-so-sanh-services.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/database.html)
- [AWS DMS](https://docs.aws.amazon.com/dms/latest/userguide/Welcome.html)
- [vntechies · Chuyển dữ liệu](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/10-migration-transfer.md)
