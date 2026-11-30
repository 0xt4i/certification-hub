---
title: S3 storage classes và lifecycle policies
durationMinutes: 30
objective: Chọn lớp lưu trữ theo tần suất truy cập và thời gian lưu.
relatedLabIds: []
order: 30
---

## Tính đủ chi phí lưu và đọc

So sánh giá lưu trữ, số lượng yêu cầu, phí truy xuất, thời gian lưu tối thiểu, độ sẵn sàng và thời gian phục hồi. Dùng Lifecycle chuyển lớp khi biết quy luật sử dụng. Đánh giá Intelligent-Tiering khi access pattern biến động khó đoán.

## Tình huống thiết kế

Log được tra cứu nhiều trong tháng đầu, hiếm khi dùng sau đó và phải lưu nhiều năm. Tách giai đoạn truy cập nóng khỏi giai đoạn lưu trữ. Xác nhận thời gian chờ truy xuất với đội kiểm toán trước khi chọn lớp archive.

## Tự kiểm tra

Object rất nhỏ có thể phát sinh chi phí khác dự kiến khi chuyển lớp. Tính số object, kích cỡ tối thiểu tính phí và phí chuyển trước khi áp dụng rule hàng loạt.

## Đọc thêm

- [vntechies · 02-storage-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/02-storage-services.md)
- [vntechies · D-kien-truc-luu-tru.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/D-kien-truc-luu-tru.md)
- [vntechies · Q-service-comparisons.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/Q-service-comparisons.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)
