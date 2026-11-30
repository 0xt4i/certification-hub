---
title: "Đánh giá foundation model và ứng dụng"
objective: "Chọn thước đo theo tác vụ và tách chất lượng mô hình khỏi lỗi của ứng dụng."
durationMinutes: 30
order: 30
relatedLabIds: []
---

## Khái niệm chính

| Mục tiêu | Cách đo phù hợp |
| --- | --- |
| Tóm tắt theo tham chiếu | ROUGE, kiểm tra ý chính và tính trung thực |
| Dịch theo tham chiếu | BLEU hoặc BERTScore, kết hợp duyệt mẫu |
| Trả lời có nguồn | Kiểm tra tài liệu đúng trong kết quả và từng nhận định có nguồn |
| Agent hoàn thành công việc | Kiểm tra trạng thái cuối, lỗi công cụ và tỷ lệ chuyển người duyệt |
| Giá trị nghiệp vụ | Tỷ lệ hoàn thành, chi phí mỗi tác vụ, độ trễ và mức hài lòng |

Dùng tập kiểm thử độc lập có ca thường gặp, ca hiếm và tình huống thiếu dữ liệu. Hiệu chuẩn LLM-as-a-judge bằng mẫu do con người gắn nhãn. Amazon Bedrock Model Evaluation hỗ trợ đánh giá mô hình theo thiết lập và loại bài đánh giá phù hợp.

## Tình huống thực tế

Một phiên bản chatbot trả lời nhanh hơn nhưng hỗ trợ kém ở một ngôn ngữ ít dùng. Báo riêng chất lượng theo ngôn ngữ và đặt ngưỡng theo nhóm trước khi tăng lưu lượng.

## Tự kiểm tra

**Hỏi.** Điểm trung bình tốt nhưng agent đôi khi cập nhật nhầm đối tượng. Cần bổ sung gì?

**Giải.** Đặt giới hạn riêng cho lỗi nghiêm trọng và kiểm tra trạng thái cuối của đúng đối tượng trong thử nghiệm.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 318–330 theo thứ tự trang PDF.
