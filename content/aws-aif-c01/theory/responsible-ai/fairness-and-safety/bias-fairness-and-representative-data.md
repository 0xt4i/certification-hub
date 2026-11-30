---
title: "Bias, fairness và dữ liệu đại diện"
objective: "Phát hiện lệch dữ liệu và đánh giá chất lượng theo nhóm."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

Thiên lệch có thể đến từ cách lấy mẫu, nhãn, đặc trưng đại diện gián tiếp cho nhóm, hoặc quyết định triển khai. So tỷ lệ lỗi theo nhóm và dùng mẫu đủ lớn cho các nhóm ít xuất hiện. Xem ai chịu hậu quả từ từng loại sai sót để chọn chỉ số phù hợp. Theo dõi dữ liệu thay đổi sau phát hành vì chất lượng trung bình có thể che một nhóm bị ảnh hưởng.

SageMaker Clarify hỗ trợ phân tích bias và đóng góp của đặc trưng. SageMaker Model Monitor hỗ trợ theo dõi mô hình đã triển khai. Danh mục dữ liệu, nhãn và giới hạn sử dụng giúp nhóm xây và nhóm duyệt kiểm tra được xuất xứ.

## Tình huống thực tế

Một hệ thống phân loại yêu cầu hỗ trợ có accuracy tốt nhưng bỏ sót yêu cầu gấp ở một ngôn ngữ. Tạo mẫu gán nhãn đại diện theo ngôn ngữ, đo recall của yêu cầu gấp và kiểm tra lại ngưỡng.

## Tự kiểm tra

**Hỏi.** Chất lượng toàn hệ thống không đổi sau phát hành. Đã đủ để kết luận công bằng chưa?

**Giải.** Chưa. Cần xem chất lượng theo nhóm, cỡ mẫu và hậu quả của lỗi.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 4](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain4.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 377–385 theo thứ tự trang PDF.
