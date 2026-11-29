---
title: Các chiến lược disaster recovery
durationMinutes: 35
objective: So sánh backup-and-restore, pilot light, warm standby và multi-site.
relatedLabIds:
  - multi-az-web
order: 80
---

## Chọn mức sẵn sàng của môi trường dự phòng

Backup and restore phục dựng từ bản sao. Pilot light giữ thành phần lõi và dựng thêm phần còn lại khi cần. Warm standby giữ một bản chạy ở quy mô nhỏ. Multi-site active-active phục vụ từ nhiều địa điểm cùng lúc và cần xử lý định tuyến, nhất quán dữ liệu cùng vận hành phức tạp hơn.

## Tình huống thiết kế

Dịch vụ đặt vé cần chuyển sang Region dự phòng nhanh, nhưng lưu lượng bình thường chưa đủ để vận hành hai môi trường đầy đủ. Đánh giá warm standby, đo thời gian scale up và chạy bài tập chuyển đổi, chuyển về.

## Tự kiểm tra

Chỉ có định tuyến chuyển vùng và chưa có dữ liệu ở đích. Cần giải quyết khôi phục dữ liệu trước khi coi đây là kế hoạch failover hoàn chỉnh.

## Đọc thêm

- [vntechies · A-nen-tang-kien-truc.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/A-nen-tang-kien-truc.md)
- [vntechies · P-architecture-diagrams.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/P-architecture-diagrams.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)
