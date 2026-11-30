---
title: Dịch vụ managed và serverless để giảm vận hành
durationMinutes: 25
objective: Cân bằng chi phí sử dụng với chi phí vận hành và độ phức tạp.
relatedLabIds:
  - decoupled-orders
order: 50
---

## Tính tổng chi phí sở hữu

Dịch vụ managed thường giảm công quản lý, vá lỗi và triển khai. So sánh chi phí theo request, idle capacity, truyền dữ liệu, quota và nhân công vận hành. Chọn dựa trên đặc tính tải và yêu cầu kiểm soát.

## Tình huống thiết kế

Một API nội bộ chỉ có lưu lượng ngắn theo ca. So sánh API Gateway và Lambda với container chạy thường trực. Với tác vụ tự động hóa triển khai, xem xét dịch vụ build/deploy managed cùng nhu cầu tích hợp. Với xử lý ảnh hoặc văn bản, đánh giá API AI dựng sẵn theo độ chính xác và chi phí thay vì chỉ xem giá máy huấn luyện.

## Tự kiểm tra

Lưu lượng đều và cao suốt ngày. Đo chi phí theo request và chi phí capacity ổn định cùng thời gian vận hành trước khi chọn mô hình.

## Đọc thêm

- [vntechies · 07-application-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/07-application-integration.md)
- [vntechies · 08-developer-tools.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/08-developer-tools.md)
- [vntechies · 11-api-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/11-api-integration.md)
- [vntechies · 12-ml-ai.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/12-ml-ai.md)
- [vntechies · 13-other-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/13-other-services.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html)
