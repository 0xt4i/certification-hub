---
id: "secure-foundation"
moduleId: "secure-architectures"
type: "integration"
difficulty: "advanced"
estimatedMinutes: 45
order: 1000
mode: "either"
prerequisites: ["iam-sts-session","secure-vpc"]
awsServices: ["AWS IAM","AWS STS","Amazon VPC","Amazon S3"]
title: "Nền tảng đám mây doanh nghiệp an toàn"
description: "Tích hợp phiên IAM ngắn hạn, lớp mạng riêng và quyền đọc S3 theo prefix."
---

## Phạm vi

Kết hợp [phiên STS](../labs/iam-sts-session/README.md) với [mạng riêng](../labs/secure-vpc/README.md). Nếu có hai sandbox, dùng thêm [truy cập liên tài khoản](../labs/iam-cross-account-s3/README.md) để mở rộng mô hình tài khoản dữ liệu.

## Triển khai

1. Lập inventory gồm VPC, subnet ứng dụng, subnet dữ liệu, bucket demo, hai prefix và IAM role. Ghi tài khoản đích và Region của từng tài nguyên.
2. Đăng nhập profile sandbox rồi gọi `aws sts get-caller-identity` bằng cả profile nguồn và profile role. Ghi hai ARN đã lược bỏ account ID cùng thời điểm hết hạn của phiên.
3. Chạy lại các phép đọc booking và restricted trong bài STS. Lưu kết quả Allow hoặc Deny cùng key đã kiểm tra.
4. Trong VPC Console, kiểm tra hai association và export route table. So sánh với sơ đồ kết nối đã phác thảo.

## Xác nhận

- [ ] Phiên role đọc được fixture booking và bị từ chối ở prefix restricted.
- [ ] Hai subnet không gán IPv4 công khai và không có tuyến mặc định qua internet.
- [ ] Inventory xác định danh tính người vận hành và quyền của workload riêng biệt.

## Xử lý lỗi

Nếu kết quả IAM và VPC không khớp với sơ đồ, kiểm tra tài khoản và Region trên từng profile. Khi thấy Deny bất ngờ, kiểm tra trust, ARN tài nguyên và điều kiện prefix.

## Dọn dẹp

Giữ lại bằng chứng để dùng với bài tích hợp tiếp theo. Dọn bucket và danh tính theo hướng dẫn lab sở hữu, sau đó xóa route table, subnet và VPC theo thứ tự phụ thuộc.
