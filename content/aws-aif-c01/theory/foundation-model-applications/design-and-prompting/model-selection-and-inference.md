---
title: "Chọn foundation model và tham số suy luận"
objective: "So sánh mô hình bằng giới hạn ứng dụng và tập thử đại diện."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

Lập danh sách điều kiện bắt buộc trước khi thử mô hình, gồm modality, ngôn ngữ, vùng, độ dài ngữ cảnh và yêu cầu tùy chỉnh. Sau đó đo chất lượng, độ trễ đầu ra và chi phí trên cùng tập dữ liệu thực tế. Mô hình lớn hơn có thể phù hợp với tác vụ khó, nhưng nhu cầu đơn giản có thể đạt cùng mục tiêu với mô hình nhỏ hơn.

**Temperature** cao thường làm đầu ra đa dạng hơn. **Top-p** giới hạn các token được xét theo xác suất tích lũy. **Giới hạn output token** khống chế độ dài phần sinh và cần đủ chỗ để hoàn tất cấu trúc. Giảm temperature có thể làm kết quả ổn định hơn, nhưng không kiểm chứng tính đúng của thông tin.

## Tình huống thực tế

Bộ trích thông tin cần JSON đúng schema. So tỷ lệ JSON hợp lệ và độ chính xác từng trường trên cùng tập mẫu, rồi xác thực đầu ra bằng mã trước khi ghi dữ liệu.

## Tự kiểm tra

**Hỏi.** Mô hình rẻ nhất không hỗ trợ ảnh đầu vào mà ứng dụng cần đọc ảnh. Bước tiếp theo là gì?

**Giải.** Loại khỏi danh sách hoặc đánh giá kiến trúc tách bước đọc ảnh. So tổng chi phí và chất lượng của cả quy trình.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 237–255, 256–286 theo thứ tự trang PDF.
