---
title: Streaming, event records và lựa chọn dịch vụ
durationMinutes: 30
objective: Phân biệt stream và queue theo replay, nhiều consumer, latency và cách xử lý.
relatedLabIds:
  - kinesis-streaming
order: 10
---

## Chọn stream khi cần đọc lại

Data Streams lưu record trong khoảng retention để nhiều consumer đọc và xử lý độc lập. SQS phù hợp với giao việc cho worker. Amazon Data Firehose phù hợp khi muốn chuyển dữ liệu streaming tới đích được hỗ trợ bằng pipeline managed.

## Tình huống thiết kế

Website gửi sự kiện để một hệ thống phân tích và một hệ thống giám sát đọc cùng luồng. Chọn Data Streams nếu hai bên cần duy trì checkpoint riêng. Nếu chỉ gom dữ liệu vào object storage, đánh giá Firehose và ngưỡng buffering.

Sau khi dữ liệu đến S3, có thể dùng Glue Data Catalog để mô tả bảng và Athena để truy vấn SQL trực tiếp trên dữ liệu. Chọn định dạng cột và partition phù hợp nếu truy vấn thường xuyên lọc theo ngày.

## Tự kiểm tra

Consumer phân tích thay đổi logic và cần tính lại dữ liệu hôm qua. Xác nhận retention còn chứa record hoặc có bản lưu ngoài stream.

## Đọc thêm

- [vntechies · 09-analytics-bigdata.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/09-analytics-bigdata.md)
- [vntechies · 07-application-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/07-application-integration.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/streams/latest/dev/introduction.html)
