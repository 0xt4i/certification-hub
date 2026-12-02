---
id: iam-users-groups-roles
title: Lab IAM về người dùng, nhóm, chính sách và vai trò
description: Dùng nhóm IAM để liệt kê các bucket S3, sau đó đảm nhận role để đọc object trong một bucket riêng tư.
costNote: Một bucket SSE-S3 và tệp mẫu nhỏ trong khoảng 40 phút. Kiểm tra phí lưu trữ và lượt request trước khi làm.
moduleId: secure-architectures
type: hands-on
mode: sandbox
order: 10
estimatedMinutes: 40
difficulty: beginner
awsServices:
  - AWS IAM
  - AWS STS
  - Amazon S3
  - AWS CLI
prerequisites: []
previousProgressId: secure-iam
relatedQuestionIds:
  - saa-sub-268
  - saa-sub-272
  - saa-main-10727
sourceUrl: https://preporato.com/study-guide/solutions-architect-associate/module-1/topic-1-1/1-1-1
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 01-security
  moduleName: Bảo mật nội dung
  domain: Thiết kế bảo mật
---

## Tình huống

Một lập trình viên cần xem danh sách bucket S3 khi làm việc và chỉ cần quyền đọc tệp ở một bucket cụ thể.

## Tổng quan

Tạo lập trình viên sandbox có quyền liệt kê tên bucket và đảm nhận role tạm thời để đọc một bucket riêng. Ghi danh tính thực hiện được từng kiểm tra S3.

## Kiến trúc

| Thành phần | Vai trò trong bài lab |
| --- | --- |
| `developer-user` | Danh tính của lập trình viên |
| `developers` | Cấp chung quyền liệt kê bucket cho các thành viên |
| `DevelopersListS3Buckets` | Cho phép liệt kê tên bucket trong tài khoản |
| `S3ReadOnlyRole` | Cấp phiên tạm thời để liệt kê và đọc object trong một bucket riêng tư |

## 2. Chuẩn bị môi trường

Dùng tài khoản AWS sandbox và đăng nhập bằng danh tính quản trị để cấu hình. Trên máy tính, chạy `aws --version` để kiểm tra AWS CLI từ v2.32.0 trở lên. Trong S3 Console, tạo bucket đa dụng ở `us-east-1` với tên duy nhất toàn cầu. Giữ **Block Public Access** và chọn mã hóa **SSE-S3**. Tải lên một tệp văn bản nhỏ không chứa dữ liệu nhạy cảm, với object key là `readme.txt`.

| Giá trị mẫu | Thay bằng |
| --- | --- |
| `ACCOUNT_ID` | ID 12 chữ số của tài khoản sandbox |
| `LAB_BUCKET` | Tên bucket bạn vừa tạo |

## 3. Tạo user, group và policy liệt kê bucket

Trong IAM, mở **Users → Create user**. Tạo `developer-user` với quyền đăng nhập Console và giữ path mặc định. Bỏ qua việc cấp quyền S3 và tạo access key trong trình hướng dẫn. Vào **User groups**, tạo nhóm `developers` rồi thêm user vào nhóm. Sau đó mở **Policies → Create policy → JSON**, dán policy bên dưới, lưu với tên `DevelopersListS3Buckets` và gắn vào nhóm `developers`. Gắn AWS managed policy `SignInLocalDevelopmentAccess` vào `developer-user` để user lấy thông tin xác thực CLI tạm thời qua `aws login`.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListBucketNamesInAccount",
      "Effect": "Allow",
      "Action": "s3:ListAllMyBuckets",
      "Resource": "*"
    }
  ]
}
```

`ListAllMyBuckets` là thao tác ở cấp tài khoản nên dùng `Resource: "*"`. `s3:ListBucket` dùng để liệt kê object bên trong một bucket cụ thể. Để đọc tệp cần `s3:GetObject`. [Required permissions for Amazon S3 API operations](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-with-s3-policy-actions.html)

## 4. Tạo role chỉ đọc

### Ai được đảm nhận role

Vào **IAM → Roles → Create role** và chọn **Custom trust policy**. Thay `ACCOUNT_ID`, dán JSON bên dưới rồi tạo `S3ReadOnlyRole` trước khi gắn permissions policy. Nếu user có path tùy chỉnh, hãy sao chép đúng ARN của user từ IAM.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "TrustDeveloperUser",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::ACCOUNT_ID:user/developer-user"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### Phiên role được làm gì

Mở **Permissions → Add permissions → Create inline policy** trên role. Thay `LAB_BUCKET` trong cả hai statement rồi lưu với tên `ReadLabBucketOnly`. ARN của bucket dùng để cấp quyền liệt kê object. ARN có đuôi `/*` dùng để cấp quyền đọc các object trong bucket đó.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListObjectsInLabBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::LAB_BUCKET"
    },
    {
      "Sid": "ReadObjectsInLabBucket",
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::LAB_BUCKET/*"
    }
  ]
}
```

### Quyền gọi AssumeRole của user

Trên `developer-user`, tạo inline policy tên `AssumeLabReadOnlyRole` với đúng ARN của role. Bài này khai báo rõ quyền từ phía người gọi. Trong cùng tài khoản, trust policy chỉ định trực tiếp IAM user có thể tự cấp quyền đảm nhận role. Khi truy cập khác tài khoản, người gọi cần thêm quyền qua identity-based policy. [AWS STS AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AssumeLabReadOnlyRole",
      "Effect": "Allow",
      "Action": "sts:AssumeRole",
      "Resource": "arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole"
    }
  ]
}
```

## 5. Kiểm tra cả hai danh tính

### Danh tính người dùng

Chạy các lệnh trong terminal trên máy tính. Trong trình duyệt do `aws login` mở, chọn tài khoản sandbox và đăng nhập bằng `developer-user`. Kiểm tra ARN của người gọi có đuôi `user/developer-user` trước khi chạy lệnh S3.

```bash
aws login --profile iam-lab-user --region us-east-1
aws sts get-caller-identity --profile iam-lab-user
```

```bash
aws s3api list-buckets --query 'Buckets[].Name' --profile iam-lab-user
aws s3api list-objects-v2 --bucket LAB_BUCKET --profile iam-lab-user
aws s3api get-object --bucket LAB_BUCKET --key readme.txt ./iam-lab-user-readme.txt --profile iam-lab-user
```

Lệnh liệt kê tên bucket thành công. Hai lệnh liệt kê object và tải `readme.txt` đều trả về `AccessDenied`.

### Phiên role tạm thời

Thêm phần sau vào tệp `config` của AWS CLI. Tệp ở `~/.aws/config` trên Linux hoặc macOS, hoặc `%USERPROFILE%\.aws\config` trên Windows. Giữ nguyên profile `iam-lab-user` đã tạo. AWS CLI dùng profile đó để gọi STS và quản lý phiên role nhận được.

```ini
[profile iam-lab-readonly]
role_arn = arn:aws:iam::ACCOUNT_ID:role/S3ReadOnlyRole
source_profile = iam-lab-user
role_session_name = saa-iam-lab
region = us-east-1
```

Chạy các lệnh bên dưới. Lệnh đầu tiên phải trả về ARN có chứa `assumed-role/S3ReadOnlyRole/saa-iam-lab`. Chọn tên tệp cục bộ mới khi tải xuống.

```bash
aws sts get-caller-identity --profile iam-lab-readonly
```

```bash
aws s3api list-objects-v2 --bucket LAB_BUCKET --profile iam-lab-readonly
aws s3api get-object --bucket LAB_BUCKET --key readme.txt ./iam-lab-readme.txt --profile iam-lab-readonly
aws s3api list-buckets --profile iam-lab-readonly
aws s3api put-object --bucket LAB_BUCKET --key iam-lab-write-probe.txt --body ./iam-lab-readme.txt --profile iam-lab-readonly
```

| Thao tác | `iam-lab-user` | `iam-lab-readonly` |
| --- | --- | --- |
| Liệt kê tên bucket | Được phép | Bị từ chối |
| Liệt kê object trong `LAB_BUCKET` | Bị từ chối | Được phép |
| Tải `readme.txt` | Bị từ chối | Được phép |
| Tải lên tệp thử | Bị từ chối theo policy | Bị từ chối |

## Xử lý lỗi

Phiên role dùng quyền của role. Phiên này không kế thừa quyền từ nhóm của user. Nếu lần đọc đầu tiên thất bại ngay sau khi tạo policy, đợi thay đổi IAM có hiệu lực rồi thử lại. Nếu vẫn lỗi, kiểm tra ARN người gọi, tên bucket và object, ARN tài nguyên và các lệnh `Deny` tường minh áp dụng cho yêu cầu.

## 6. Dọn dẹp

Nếu tiếp tục chuỗi hands-on, giữ developer user, group, role, lab bucket và local profiles. Chỉ dọn sau khi hoàn thành các bài sử dụng tài nguyên này. Nếu thực hành riêng bài này, làm theo các bước dưới đây.

1. Chạy `aws logout --profile iam-lab-user` rồi xóa hai phần profile của bài lab khỏi tệp cấu hình AWS CLI trên máy.

2. Trong phiên quản trị, gỡ user khỏi nhóm và tháo `DevelopersListS3Buckets` khỏi nhóm. Xóa user, nhóm, role và customer managed policy đã tạo cho bài lab.

3. Làm trống và xóa bucket của bài lab, gồm cả object thử ghi nếu lệnh ghi bất ngờ thành công. Xóa bản tải xuống nếu không còn cần.

## Liên kết tới capstone

Giữ ID logic của IAM user, role và bucket trong inventory. Lab Least Privilege sẽ siết chính sách của role đó, rồi lab STS kiểm tra lại phạm vi truy cập.

## Đọc thêm

- [Đăng nhập AWS CLI bằng Console](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html)
- [Dùng IAM role trong AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-role.html)
- [Thực hành tốt về IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
