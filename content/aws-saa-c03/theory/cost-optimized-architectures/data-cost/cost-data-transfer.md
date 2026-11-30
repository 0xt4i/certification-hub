---
title: Chi phí data transfer và vị trí dữ liệu
durationMinutes: 25
objective: Nhận diện chi phí truyền dữ liệu giữa AZ, Region và Internet.
relatedLabIds:
  - private-content
order: 40
---

## Vẽ luồng trước khi so giá

Ghi nguồn, đích, Region, AZ và số GB mỗi tháng. Tính dữ liệu đi Internet, liên vùng, liên AZ và phí xử lý của thành phần trung gian như NAT Gateway. Quy tắc tính phí thay đổi theo dịch vụ, nên kiểm tra trang giá cho từng đoạn.

## Tình huống thiết kế

Worker private đọc nhiều object S3 qua NAT. Ước tính data processing qua NAT và đánh giá S3 gateway endpoint. Nếu ứng dụng cần nhiều AZ để đảm bảo sẵn sàng, tính đường truyền trong từng AZ và chi phí triển khai phương án dự phòng.

## Tự kiểm tra

Di chuyển compute sang Region rẻ hơn có thể làm tổng hóa đơn cao hơn nếu phát sinh truyền dữ liệu liên vùng thường xuyên.

## Đọc thêm

- [vntechies · 04-networking-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/04-networking-services.md)
- [vntechies · 10-migration-transfer.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/10-migration-transfer.md)
- [Tài liệu AWS](https://aws.amazon.com/ec2/pricing/on-demand/#Data_Transfer)
