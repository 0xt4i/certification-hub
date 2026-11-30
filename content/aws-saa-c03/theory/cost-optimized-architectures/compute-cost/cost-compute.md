---
title: On-Demand, Savings Plans, Reserved và Spot
durationMinutes: 30
objective: Khớp lựa chọn mua compute với độ ổn định của workload.
relatedLabIds: []
order: 10
---

## Mua theo phần tải dự đoán được

On-Demand linh hoạt cho nhu cầu mới hoặc không đều. Savings Plans giảm chi phí sử dụng đủ điều kiện theo cam kết chi tiêu hằng giờ. Reserved Instances có điều kiện áp dụng theo thuộc tính và tùy chọn. Spot dùng công suất dư và có thể bị gián đoạn.

## Tình huống thiết kế

Dịch vụ chạy cơ sở liên tục và có batch hàng đêm. Đo mức cơ sở ổn định trước khi cam kết. Dùng Spot cho batch có checkpoint và khả năng chạy lại. Đánh giá khả năng cần đặt trước capacity riêng nếu có yêu cầu chắc chắn về chỗ chạy.

## Tự kiểm tra

Job duy nhất lưu tất cả trạng thái trong bộ nhớ và không thể chạy lại. Chọn Spot chỉ vì giá thấp có thể khiến công việc không hoàn thành.

## Đọc thêm

- [vntechies · 01-compute-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/01-compute-services.md)
- [vntechies · 14-so-sanh-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/14-so-sanh-services.md)
- [vntechies · M-keywords-mapping.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/M-keywords-mapping.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html)
