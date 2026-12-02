---
id: "booking-cost-baseline"
moduleId: "cost-optimized-architectures"
type: "hands-on"
difficulty: "beginner"
estimatedMinutes: 25
order: 20
mode: "simulation"
awsServices: ["AWS Pricing Calculator","AWS Budgets","Amazon S3","Amazon Athena"]
title: "Lập bảng chi phí cho hệ thống đặt chỗ"
description: "So sánh baseline và phương án tối ưu bằng cùng một mức lưu lượng và cùng Region."
---

## Giả định

Dùng một tháng, một Region và số liệu giả lập. Bắt đầu với 100 GB lưu trữ, 100.000 lượt ghi, 300.000 lượt đọc và 10 truy vấn mỗi ngày. Ghi rõ dung lượng truyền dự kiến và đường truyền.

## Tính chi phí

Lấy đơn giá tại thời điểm làm bài từ [AWS Pricing Calculator](https://calculator.aws/) và ghi lại ngày, Region, currency. Có thể dùng bảng tính.

| Hạng mục | Công thức | Đơn vị |
| --- | --- | --- |
| S3 lưu trữ | dung lượng trung bình × đơn giá | GB-tháng |
| S3 request | lượt PUT và GET chia theo đơn vị tính phí × đơn giá | lượt gọi |
| Athena | tổng byte quét quy đổi × đơn giá | TB quét |
| Truyền dữ liệu | dung lượng truyền trên từng tuyến × đơn giá tuyến | GB |

Tạo hai cột: baseline và tối ưu. Dùng số liệu từ [lab phân vùng](../../../03-performance/labs/partitioned-bookings/README.md) để tính tỷ lệ giảm byte quét. Áp dụng tỷ lệ đó vào **ước tính** và ghi rõ giả định. So sánh với phương án giữ nguyên dung lượng hoặc tăng gấp đôi số truy vấn.

## Xác nhận

- [ ] Baseline và phương án tối ưu dùng cùng Region và lượt truy cập.
- [ ] Mỗi đơn giá có đơn vị và ngày tra cứu.
- [ ] Có ngưỡng cảnh báo và người theo dõi. Ghi cấu hình AWS Budgets dưới dạng đề xuất.

## Xử lý sai lệch

Kiểm tra nhầm lẫn giữa GB và TB, đơn vị mỗi 1.000 request, và phí chuyển dữ liệu theo tuyến. Tách phí cố định khỏi phí theo nhu cầu.

## Dọn dẹp

Bài này chạy trên bảng tính. Lưu nguồn đơn giá, tệp kết quả và ADR về phương án đã chọn.
