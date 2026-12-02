---
id: iam-sts-session
title: Kiểm tra phiên tạm thời bằng AWS STS
description: Xác nhận caller, thời hạn phiên STS và quyền đọc theo prefix.
costNote: Dùng role và bucket đã có, chỉ phát sinh lượt truy vấn S3 khi kiểm tra.
moduleId: secure-architectures
type: hands-on
mode: sandbox
order: 30
estimatedMinutes: 20
difficulty: intermediate
awsServices:
  - AWS IAM
  - AWS STS
  - Amazon S3
  - AWS CLI
prerequisites:
  - iam-role-prefix
previousProgressId: iam-sts
relatedQuestionIds:
  - saa-sub-182
  - saa-main-10727
sourceUrl: https://preporato.com/study-guide/solutions-architect-associate/module-1/topic-1-1/1-1-4
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 01-security
  moduleName: Bảo mật nội dung
  domain: Thiết kế bảo mật
---

## Tổng quan

Đội vận hành cần chứng minh quyền đọc booking được cấp qua một phiên ngắn hạn và có thể đối chiếu danh tính trong log.

## Kiến trúc

`iam-lab-user → STS AssumeRole → phiên S3ReadOnlyRole → bookings/`. Bài đọc lại role, policy và fixture đã tạo ở IAM Fundamentals và Least Privilege.

## Điều kiện

Hoàn tất kiểm tra giới hạn prefix. Có `iam-lab-user` và `iam-lab-readonly`. Thay `ACCOUNT_ID` bằng ID sandbox và `LAB_BUCKET` bằng bucket từ lab trước. Nếu phiên local hết hạn, đăng nhập lại bằng `aws login --profile iam-lab-user`.

## Các bước

```bash
aws sts get-caller-identity --profile iam-lab-user
aws sts assume-role --role-arn arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole --role-session-name booking-sts-check --duration-seconds 900 --query '{SessionArn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json --profile iam-lab-user
```

Lệnh thứ hai chỉ hiển thị session ARN và thời điểm expiration. Profile CLI của role quản lý một phiên riêng để dùng trong những lệnh đọc S3 dưới đây.

## Xác nhận

```bash
aws sts get-caller-identity --profile iam-lab-readonly
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix bookings/ --profile iam-lab-readonly
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix restricted/ --profile iam-lab-readonly
aws sts assume-role --role-arn arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole --role-session-name too-short --duration-seconds 899 --query '{SessionArn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json --profile iam-lab-user
```

Role ARN có dạng `assumed-role/S3ReadOnlyRole/...`. Prefix booking được liệt kê, restricted bị từ chối. Ca 899 giây thất bại vì thấp hơn thời lượng tối thiểu. Ghi ARN đã lược bớt, expiration và kết quả ca âm. [AWS STS AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

## Xử lý lỗi

Với `AccessDenied` ở bước AssumeRole, kiểm tra caller profile, trust policy và role ARN. Với lỗi phiên đã hết hạn, đăng nhập lại nguồn. Profile CLI có thể tự làm mới credentials, nên thao tác sau thời hạn lưu ở output không phải bằng chứng phiên cũ còn hiệu lực.

## Dọn dẹp

Không có resource cloud mới. Giữ profile nguồn và user sandbox nếu làm cross-account tiếp. Nếu dừng, đăng xuất profile nguồn và làm cleanup theo lab IAM Fundamentals.

## Liên kết tới capstone

Chuẩn hóa cách audit caller gốc và phiên API của workload trước khi mở rộng sang nhiều tài khoản.
