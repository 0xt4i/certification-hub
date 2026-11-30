---
title: "Explainability, model cards và thiết kế lấy người dùng làm trung tâm"
objective: "Phân biệt công bố thông tin, giải thích dự đoán và trích dẫn nguồn."
durationMinutes: 20
order: 10
relatedLabIds: []
---

## Khái niệm chính

**Minh bạch** giúp người sử dụng biết AI được dùng ở đâu, dùng dữ liệu gì và giới hạn là gì. **Explainability** trình bày yếu tố dẫn đến một dự đoán hoặc kết quả. Với ứng dụng RAG, trích dẫn giúp kiểm tra nguồn của một nhận định. Đó là dạng bằng chứng khác với giải thích hành vi nội tại của mô hình.

SageMaker Model Cards lưu mục đích, dữ liệu, kết quả đánh giá, giới hạn và thông tin về người chịu trách nhiệm. SageMaker Clarify có thể giúp giải thích đóng góp của đặc trưng trong bài toán phù hợp. Chọn mức chi tiết phù hợp với người dùng, cho phép gửi phản hồi và có đường xử lý khi họ phản đối kết quả.

## Tình huống thực tế

Màn hình trợ lý nội bộ ghi rõ phần nào do AI gợi ý và hiển thị nguồn. Đội triển khai lưu model card để lý giải những miền đã kiểm thử và cách phản hồi khi phát hiện lỗi.

## Tự kiểm tra

**Hỏi.** Công bố giới hạn mô hình trong model card và hiển thị nguồn cho một câu trả lời có cùng mục đích không?

**Giải.** Model card mô tả mô hình về tổng thể. Nguồn trích giúp xác minh từng câu trả lời.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 4](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain4.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 395–404 theo thứ tự trang PDF.
