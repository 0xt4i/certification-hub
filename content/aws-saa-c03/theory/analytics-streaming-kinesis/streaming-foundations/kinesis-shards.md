---
title: Shard, partition key và capacity mode
durationMinutes: 30
objective: Giải thích cách partition key ánh xạ record và cách lựa chọn capacity.
relatedLabIds:
  - kinesis-streaming
order: 20
---

## Thiết kế phân bố record

Với partition key do producer chọn, Data Streams dùng key để phân phối record theo shard. Chọn key dựa trên các bản ghi cần giữ cùng luồng và kiểm tra độ lệch tải. Provisioned quản lý capacity qua số shard. On-demand điều chỉnh capacity theo cơ chế của dịch vụ và vẫn cần quan sát giới hạn.

## Tình huống thiết kế

Writer phát sự kiện cho nhiều cửa hàng, trong đó một cửa hàng chiếm phần lớn tải. Đo phân bố trước. Nếu có thể giữ yêu cầu thứ tự ở cấp thiết bị, chọn key theo thiết bị để phân tán tải thay vì dùng một key cho cả cửa hàng.

## Tự kiểm tra

Tăng số shard có tự chia một partition key nóng ra nhiều shard hay không? Với key do producer chọn, cần xem cách thiết kế partition key.

## Đọc thêm

- [vntechies · 09-analytics-bigdata.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/09-analytics-bigdata.md)
- [vntechies · R-performance-benchmarks.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/R-performance-benchmarks.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/streams/latest/dev/how-do-i-size-a-stream.html)
