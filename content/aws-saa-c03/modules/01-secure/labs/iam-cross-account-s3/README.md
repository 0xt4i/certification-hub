---
id: iam-cross-account-s3
title: Đọc S3 khác tài khoản bằng IAM role
description: Xác nhận access xuyên account bằng session role đích.
costNote: Nhánh sandbox hai tài khoản dùng một bucket SSE-S3 nhỏ và vài lượt request trong khoảng 35 phút. Có thể nộp bài thiết kế với bằng chứng mô phỏng.
moduleId: secure-architectures
type: hands-on
mode: either
order: 40
estimatedMinutes: 35
difficulty: advanced
awsServices:
  - AWS IAM
  - AWS STS
  - Amazon S3
  - AWS CLI
prerequisites:
  - iam-sts-session
previousProgressId: secure-cross-account
relatedQuestionIds:
  - saa-sub-272
  - saa-main-10323
sourceUrl: https://preporato.com/study-guide/solutions-architect-associate/module-1/topic-1-1/1-1-5
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 01-security
  moduleName: Bảo mật nội dung
  domain: Thiết kế bảo mật
---

## Tổng quan

Tài khoản ứng dụng A phát booking. Tài khoản dữ liệu B sở hữu một bucket riêng để nhóm A chỉ đọc fixture qua role ở B. Nếu có một sandbox, vẽ sơ đồ A/B và lập bảng Allow/Deny, rồi ghi rõ chế độ mô phỏng ở evidence.

## Kiến trúc

`A: developer-user → STS AssumeRole → B: BookingReadFromSource → B: bookings/sample.json`. Bài kế thừa user và kỹ năng kiểm tra phiên. Bucket và role ở B thuộc riêng lab này. Resource policy và ownership ở B được quản lý bởi admin sandbox B.

## Điều kiện

Hai sandbox trong cùng AWS partition và quyền quản trị được phép ở từng tài khoản. Hoàn tất lab STS trước. Chuẩn bị `ACCOUNT_A`, `ACCOUNT_B`, `BOOKING_BUCKET_B` và Region của bucket. Xác nhận caller từng profile admin trước khi thay đổi IAM hay dữ liệu.

## Các bước

1. Trong B, tạo S3 bucket đa dụng với Block Public Access, SSE-S3, rồi tải một file JSON tổng hợp vào key `bookings/sample.json`. Dùng bucket riêng với policy mặc định; role sử dụng cùng account với bucket.
2. Trong B, tạo role `BookingReadFromSource` với custom trust policy dưới đây. Thay `ACCOUNT_A` và dùng đúng ARN user nếu có path tùy chỉnh.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::ACCOUNT_A:user/developer-user" },
    "Action": "sts:AssumeRole"
  }]
}
```

3. Gắn inline permissions policy vào role ở B. Thay tên bucket ở B.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::BOOKING_BUCKET_B/bookings/*"
  }]
}
```

4. Trong A, gắn inline policy riêng `AssumeBookingReaderInB` cho user hiện có. Giữ policy assume role ở A từ các lab trước.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "sts:AssumeRole",
    "Resource": "arn:aws:iam::ACCOUNT_B:role/BookingReadFromSource"
  }]
}
```

5. Thêm profile role B vào cấu hình AWS CLI, thay ID và Region. Giữ source profile đã đăng nhập ở lab trước.

```ini
[profile booking-reader-b]
role_arn = arn:aws:iam::ACCOUNT_B:role/BookingReadFromSource
source_profile = iam-lab-user
role_session_name = booking-cross-account
region = us-east-1
```

## Xác nhận

```bash
aws sts get-caller-identity --profile booking-reader-b
aws s3api get-object --bucket BOOKING_BUCKET_B --key bookings/sample.json ./booking-from-b.json --profile booking-reader-b
aws s3api get-object --bucket BOOKING_BUCKET_B --key bookings/sample.json ./booking-direct-a.json --profile iam-lab-user
```

Role profile hiển thị account B và tải thành công. Lệnh dùng trực tiếp user A bị từ chối. Ghi hai kết quả và decision log giải thích vì sao trust policy B và quyền gọi STS ở A cùng cần thiết. Với bài thiết kế, ghi kết quả dự kiến và mô tả hai điều kiện đó.

## Xử lý lỗi

Nếu assume role thất bại, kiểm tra permission từ A, principal tại trust ở B và đúng partition. Nếu đã vào role B nhưng đọc thất bại, kiểm tra object key, Region, resource ARN và các guardrails đang áp dụng. [Hướng dẫn IAM liên tài khoản của AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html)

## Dọn dẹp

Xóa local profile B và bản tải. Gỡ `AssumeBookingReaderInB` khỏi user A bằng admin A. Bằng admin B, xóa role và làm trống rồi xóa **bucket riêng của lab B**. Giữ role và bucket A của các bài trước khi các bài đó còn phụ thuộc.

## Liên kết tới capstone

Nhánh này minh chứng cách nhóm ứng dụng đọc dataset qua một role ở tài khoản dữ liệu. MVP một sandbox có thể dùng kết quả same-account của bài STS và ghi nhánh multi-account dưới dạng thiết kế.
