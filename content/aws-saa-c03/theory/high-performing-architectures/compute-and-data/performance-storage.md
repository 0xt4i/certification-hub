---
title: EBS, EFS, FSx và S3 theo access pattern
durationMinutes: 30
objective: Chọn loại storage theo giao thức, độ trễ, throughput và chia sẻ.
relatedLabIds: []
order: 40
---

## Phân biệt block, file và object

EBS cung cấp block storage cho EC2 theo AZ. EFS cung cấp file system dùng NFS. FSx có các lựa chọn theo giao thức hoặc workload, ví dụ Windows File Server cho SMB. S3 lưu object và truy cập qua API. So sánh IOPS, throughput, latency và cách nhiều client truy cập.

## Tình huống thiết kế

Nhiều worker Linux cần file system dùng chung và thư mục mount. Đánh giá EFS. Nếu nguồn là file share tại chỗ, kiểm tra giao thức và dùng DataSync khi phù hợp để chuyển dữ liệu và xác minh kết quả.

## Tự kiểm tra

Một ứng dụng cần chỉnh sửa trực tiếp file qua giao thức SMB. Kiểm tra dịch vụ hỗ trợ giao thức thay vì chọn chỉ theo giá mỗi GB.

## Đọc thêm

- [vntechies · 02-storage-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/02-storage-services.md)
- [vntechies · D-kien-truc-luu-tru.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/D-kien-truc-luu-tru.md)
- [vntechies · 10-migration-transfer.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/10-migration-transfer.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/storage.html)
