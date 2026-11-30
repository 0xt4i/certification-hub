---
title: Chọn EC2, containers, Lambda và serverless
durationMinutes: 35
objective: Khớp mô hình compute với tải, thời gian chạy và khả năng co giãn.
relatedLabIds:
  - decoupled-orders
order: 10
---

## Chọn theo thời gian chạy và độ kiểm soát

EC2 phù hợp khi cần điều khiển hệ điều hành, driver hoặc cấu hình máy. ECS và EKS điều phối container, có thể chọn Fargate cho kiểu triển khai được hỗ trợ khi muốn giảm quản lý máy chủ. Lambda phù hợp với tác vụ ngắn, kích hoạt theo sự kiện và cần co giãn nhanh.

## Tình huống thiết kế

Một dịch vụ chuyển đổi file nhận việc theo đợt. Dùng Lambda khi công việc nằm trong giới hạn runtime và tài nguyên. Nếu tác vụ chạy hàng giờ hoặc cần GPU, đánh giá batch jobs trên compute phù hợp. Với workload ML, xét nhu cầu huấn luyện, suy luận và khả năng dùng dịch vụ dựng sẵn.

## Tự kiểm tra

Container đã đóng gói sẵn có bắt buộc dùng EKS không? ECS có thể đáp ứng khi đội ngũ không có yêu cầu Kubernetes. Tách quyết định về cách build, kiểm thử và triển khai khỏi quyết định về nơi chạy.

## Đọc thêm

- [vntechies · 01-compute-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/01-compute-services.md)
- [vntechies · 08-developer-tools.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/08-developer-tools.md)
- [vntechies · 12-ml-ai.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/12-ml-ai.md)
- [vntechies · Q-service-comparisons.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/Q-service-comparisons.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/decision-guides/latest/compute-on-aws-how-to-choose/choosing-aws-compute-service.html)
