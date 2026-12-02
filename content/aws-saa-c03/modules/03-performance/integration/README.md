---
id: "data-platform"
moduleId: "high-performing-architectures"
type: "integration"
difficulty: "advanced"
estimatedMinutes: 45
order: 1000
mode: "either"
prerequisites: ["resilient-workloads","kinesis-streaming","partitioned-bookings"]
awsServices: ["Amazon Kinesis","Amazon S3","Amazon Athena"]
title: "Nền tảng dữ liệu doanh nghiệp hiệu năng cao"
description: "Dùng trace booking để kết nối luồng ingest và dữ liệu phân vùng, sau đó đo mức cải thiện truy vấn."
---

## Đầu vào

Lấy trace hợp lệ từ [tích hợp chịu lỗi](../../02-resilient/integration/README.md), kết quả [Kinesis](../labs/kinesis-streaming/README.md) và phép đo [phân vùng](../labs/partitioned-bookings/README.md).

## Triển khai

1. Chuẩn hóa mỗi dòng thành event ID, ngày UTC và giá trị đơn hàng mẫu. Giữ một bản manifest nêu số dòng, schema version và khóa phân vùng.
2. Tạo dataset phân vùng theo ngày. Dùng cùng khoảng thời gian và cùng fixture cho baseline và bản có filter.
3. Ghi số event nhận, số dòng sạch, lỗi và bản trùng bị loại. So sánh byte đọc và thời gian. Với dữ liệu cục bộ, đánh dấu kết quả là mô phỏng.
4. Ghi một ADR về việc chọn khóa phân vùng và chiến lược cho ngày có lưu lượng cao.

## Xác nhận

- [ ] Tổng booking theo ngày đúng ở cả hai cách đọc.
- [ ] Báo cáo chỉ đọc các phân vùng dự kiến.
- [ ] Số liệu có kích thước mẫu, môi trường và đơn vị.

## Xử lý lỗi

Nếu số dòng khác nhau, kiểm tra timezone, partition key và dữ liệu trùng. Kiểm tra nguồn trace trước khi chạy lại báo cáo.

## Dọn dẹp

Lưu manifest và kết quả đo. Dọn dữ liệu thử và stream do bạn tạo theo lab tương ứng.
