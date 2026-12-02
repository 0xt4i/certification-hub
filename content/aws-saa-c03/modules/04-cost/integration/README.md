---
id: "cost-optimization"
moduleId: "cost-optimized-architectures"
type: "integration"
difficulty: "advanced"
estimatedMinutes: 40
order: 1000
mode: "either"
prerequisites: ["data-platform","s3-scratch-lifecycle","booking-cost-baseline"]
awsServices: ["Amazon S3","Amazon Athena","AWS Budgets"]
title: "Tối ưu chi phí đám mây doanh nghiệp"
description: "Đối chiếu chi phí trước và sau tối ưu, bảo vệ dữ liệu báo cáo và đặt ngưỡng theo dõi."
---

## Đầu vào

Dùng số liệu từ [tích hợp dữ liệu](../../03-performance/integration/README.md), [worksheet chi phí](../labs/booking-cost-baseline/README.md) và [kiểm tra vòng đời lưu trữ](../labs/s3-scratch-lifecycle/README.md).

## Triển khai

1. Ghi lượng ingest, retain, truy vấn và truyền dữ liệu theo tháng. Sử dụng cùng Region và đơn vị cho cả hai phương án.
2. Tính chênh lệch giữa baseline và thiết kế tối ưu. Mô phỏng số truy vấn tăng gấp đôi để xác định yếu tố làm chi phí tăng nhanh nhất.
3. Kiểm thử rule vòng đời với hai key thuộc `scratch/` và `retained/`. Ghi liệu rule có tác động đến input cần cho replay hoặc báo cáo.
4. Lập ngưỡng cảnh báo, người nhận, hành động khi vượt ngưỡng và thời điểm kiểm tra lại giả định.

## Xác nhận

- [ ] Có bảng baseline, tối ưu và kịch bản tải tăng.
- [ ] Dữ liệu cần giữ nằm ngoài lifecycle dành cho scratch.
- [ ] Cùng fixture vẫn đi qua pipeline và trả kết quả báo cáo đúng.

## Xử lý lỗi

Nếu chi phí thấp bất thường, kiểm tra đơn vị tính, byte quét, thời gian giữ dữ liệu và phí theo lượt gọi.

## Dọn dẹp

Ghi inventory tài nguyên, lưu bảng tính và cấu hình. Dọn các bucket thử sau khi giữ lại evidence.
