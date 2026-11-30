---
title: "IAM, mã hóa và đường truy cập riêng"
objective: "Chọn kiểm soát cho danh tính, dữ liệu và kết nối."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

Cấp IAM role cho workload và quyền tối thiểu theo tài nguyên, hành động và ngữ cảnh. Áp dụng access control cả ở nguồn dữ liệu lẫn ở lớp truy xuất. Dùng TLS khi truyền và cơ chế mã hóa khi lưu. AWS KMS giúp quản lý khóa với các dịch vụ hỗ trợ. AWS PrivateLink hoặc VPC endpoint phù hợp giúp truy cập dịch vụ qua đường riêng, độc lập với quyền IAM.

Theo mô hình trách nhiệm chia sẻ, AWS bảo vệ hạ tầng dịch vụ. Nhóm khách hàng vẫn chịu trách nhiệm về dữ liệu, truy cập, cấu hình ứng dụng và lớp kiểm soát do mình vận hành. Amazon Macie có thể hỗ trợ phát hiện dữ liệu nhạy cảm trong Amazon S3.

## Tình huống thực tế

Trợ lý doanh nghiệp phục vụ nhiều nhóm. Tách quyền truy cập theo danh tính được xác thực, lọc tài liệu khi truy xuất và ghi log tối thiểu phục vụ kiểm toán.

## Tự kiểm tra

**Hỏi.** Đặt endpoint riêng đã đủ để người dùng chỉ thấy tài liệu của phòng ban mình chưa?

**Giải.** Chưa. Cần thực thi phân quyền dữ liệu theo danh tính tại lớp truy xuất và tài nguyên nguồn.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 5](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain5.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 405–424 theo thứ tự trang PDF.
