---
id: sample-vpc-lab
title: Kiểm tra ranh giới mạng
description: Tạo hai subnet và ghi bằng chứng về route table được áp dụng.
moduleId: secure-architectures
order: 100
type: hands-on
difficulty: intermediate
estimatedMinutes: 35
mode: sandbox
awsServices: [Amazon VPC, AWS CLI]
prerequisites: []
draft: true
---

## Tình huống

Nêu vấn đề của workload và kết quả cần đạt.

## Kiến trúc

```mermaid
flowchart LR
  App["Application subnet"] --> Routes["Route table"]
```

## Điều kiện

Liệt kê môi trường, quyền và tài nguyên tái sử dụng.

## Triển khai

Đưa lệnh và hướng dẫn thay tham số.

## Xác nhận

- [ ] Mô tả kết quả mong đợi và cách ghi bằng chứng.

## Xử lý lỗi

Liệt kê lỗi có thể gặp và phép kiểm tra tương ứng.

## Dọn dẹp

Nêu thứ tự xóa tài nguyên và dữ liệu cần giữ cho lab sau.
