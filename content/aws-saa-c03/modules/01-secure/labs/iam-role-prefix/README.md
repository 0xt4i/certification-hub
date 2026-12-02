---
id: iam-role-prefix
title: Thu hẹp IAM role vào booking prefix
description: Thu hẹp S3ReadOnlyRole để chỉ đọc dữ liệu booking tổng hợp.
costNote: Dùng bucket có sẵn, hai tệp tổng hợp rất nhỏ và vài lượt S3 trong khoảng 25 phút.
moduleId: secure-architectures
type: hands-on
mode: sandbox
order: 20
estimatedMinutes: 25
difficulty: intermediate
awsServices:
  - AWS IAM
  - Amazon S3
  - AWS CLI
prerequisites:
  - iam-users-groups-roles
previousProgressId: secure-least-privilege
relatedQuestionIds:
  - saa-main-10353
  - saa-sub-312
sourceUrl: https://preporato.com/study-guide/solutions-architect-associate/module-1/topic-1-1/1-1-2
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 01-security
  moduleName: Bảo mật nội dung
  domain: Thiết kế bảo mật
---

## Tổng quan

Đội vận hành chỉ cần đọc booking. Dữ liệu restricted dùng để kiểm chứng ranh giới. Lab thu hẹp một role đang đọc toàn bucket và lưu evidence trước/sau.

## Kiến trúc

`developer-user → S3ReadOnlyRole → S3 bookings/*`. User, role và bucket do lab IAM Fundamentals sở hữu. Bài này cập nhật inline policy `ReadLabBucketOnly` và thêm hai fixture object để lab STS dùng lại.

## Điều kiện

Hoàn tất IAM Fundamentals và giữ sandbox như hướng dẫn tích hợp. Có profile admin của sandbox và profile `iam-lab-readonly` từ lab trước. Chuẩn bị một file `sample.json` chứa `{"eventId":"booking-demo-001"}`. Thay `LAB_BUCKET`, dùng Region hiện có của bucket, và xác nhận profile `lab-admin` là danh tính quản trị sandbox trước khi ghi.

## Các bước

Bằng profile admin, thêm hai fixture rồi ghi lại kết quả đọc theo role trước khi đổi policy.

```bash
aws sts get-caller-identity --profile lab-admin
aws s3api put-object --bucket LAB_BUCKET --key bookings/sample.json --body sample.json --profile lab-admin
aws s3api put-object --bucket LAB_BUCKET --key restricted/sample.json --body sample.json --profile lab-admin
aws s3api head-object --bucket LAB_BUCKET --key restricted/sample.json --profile iam-lab-readonly
```

Trong IAM, mở role `S3ReadOnlyRole`, sửa inline policy `ReadLabBucketOnly` bằng JSON sau. Thay cả hai ARN bằng bucket của lab.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::LAB_BUCKET",
      "Condition": { "StringLike": { "s3:prefix": "bookings/*" } }
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::LAB_BUCKET/bookings/*"
    }
  ]
}
```

## Xác nhận

```bash
aws s3api list-objects-v2 --bucket LAB_BUCKET --prefix bookings/ --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key bookings/sample.json ./booking-role-result.json --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key restricted/sample.json ./restricted-role-result.json --profile iam-lab-readonly
```

Hai lệnh đầu thành công. Lệnh restricted trả về `AccessDenied`. Ghi output đã lược bỏ thông tin tài khoản và so sánh với kiểm tra trước khi thu hẹp. Ghi lý do cấp quyền theo prefix trong nhật ký quyết định kiến trúc.

## Xử lý lỗi

Kiểm tra role thực tế bằng `sts get-caller-identity`. Nếu nhận `AccessDenied` ở booking, kiểm tra ARN có `/bookings/*`, key có chữ hoa/thường đúng, và prefix liệt kê là `bookings/`. Đợi thay đổi IAM đồng bộ rồi thử lại.

## Dọn dẹp

Xóa hai bản tải cục bộ khi xong. Giữ role, policy mới và hai fixture cho lab STS. Nếu dừng chuỗi, dùng admin xóa các fixture đã tạo, sau đó theo thứ tự cleanup của lab IAM Fundamentals. Tài nguyên vẫn thuộc owner ban đầu.

## Liên kết tới capstone

Policy theo prefix là mẫu để tách quyền producer/worker theo vùng dữ liệu và phân loại dữ liệu của doanh nghiệp.
