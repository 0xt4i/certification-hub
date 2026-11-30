---
title: "Chọn dịch vụ AI và ML trên AWS"
objective: "Chọn dịch vụ theo loại dữ liệu và mức độ tùy chỉnh."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

| Nhu cầu | Dịch vụ phù hợp |
| --- | --- |
| Đọc chữ, trường biểu mẫu và bảng từ tài liệu | Amazon Textract |
| Phân tích ảnh hoặc video | Amazon Rekognition |
| Tìm thực thể hoặc cảm xúc trong văn bản | Amazon Comprehend |
| Chuyển âm thanh thành văn bản | Amazon Transcribe |
| Đọc văn bản thành tiếng | Amazon Polly |
| Dịch ngôn ngữ | Amazon Translate |
| Xây giao diện hội thoại theo intent | Amazon Lex |
| Xây, huấn luyện và triển khai mô hình ML tùy chỉnh | Amazon SageMaker AI |

Chọn API AI có sẵn khi tác vụ khớp khả năng dịch vụ. Chọn SageMaker AI khi cần kiểm soát dữ liệu, thuật toán, lần huấn luyện hoặc endpoint. **Batch inference** hợp với khối lượng đã biết và thời hạn theo lô. **Real-time inference** hợp với yêu cầu tương tác cần phản hồi ngay.

## Tình huống thực tế

Đọc số hóa đơn từ ảnh bằng Textract. Kiểm tra tổng tiền và mã khách bằng mã nghiệp vụ. Nếu cần dự đoán hóa đơn thanh toán trễ theo lịch sử, xây mô hình dự đoán riêng.

## Tự kiểm tra

**Hỏi.** Ghi âm cuộc gọi cần thành transcript trước khi phân tích cảm xúc. Ghép hai công cụ nào?

**Giải.** Transcribe tạo transcript, Comprehend phân tích văn bản.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 1](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 105–124, 145–151 theo thứ tự trang PDF.
