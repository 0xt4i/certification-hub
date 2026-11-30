---
title: Đọc record, metrics, retention và cleanup
durationMinutes: 30
objective: Kiểm tra record, quan sát consumer lag và lên kế hoạch dọn dẹp tài nguyên.
relatedLabIds:
  - kinesis-streaming
order: 40
---

## Quan sát từ producer đến consumer

Theo dõi lỗi ghi, số record, throughput và độ trễ tiêu thụ. Iterator age cao dần có thể báo consumer đang tụt lại. Xem phân bố shard và tốc độ xử lý trước khi tăng capacity, đồng thời đặt retention đủ cho cửa sổ phục hồi.

## Tình huống thực hành

Dùng dữ liệu giả trên môi trường lab. Gửi vài record đã biết, kiểm tra consumer nhận đúng, rồi xem checkpoint tiến lên. Mô phỏng consumer tạm ngừng và xác nhận khả năng đọc lại còn trong retention. Nếu đã tạo tài nguyên thật, dọn stream, consumer và tài nguyên phụ trợ khi hoàn tất.

## Tự kiểm tra

Lag tăng trong khi producer ghi bình thường. Kiểm tra tốc độ consumer, giới hạn đọc và các shard nóng trước khi thay đổi retention.

## Đọc thêm

- [vntechies · 09-analytics-bigdata.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/09-analytics-bigdata.md)
- [vntechies · T-hands-on-labs.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/T-hands-on-labs.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/streams/latest/dev/monitoring-with-cloudwatch.html)
