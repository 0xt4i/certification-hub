---
title: "Foundation model, token và embedding"
objective: "Phân biệt token, embedding, context window và các đầu ra phổ biến."
durationMinutes: 20
order: 10
relatedLabIds: []
---

## Khái niệm chính

Foundation model được huấn luyện trên phạm vi dữ liệu rộng và có thể thích nghi cho nhiều tác vụ. LLM thường xử lý hoặc tạo ngôn ngữ. Transformer dùng attention để biểu diễn quan hệ giữa các phần của chuỗi. Diffusion là một họ mô hình thường dùng để tạo ảnh bằng quá trình khử nhiễu lặp.

**Token** là đơn vị mô hình đọc và sinh. **Context window** là giới hạn ngữ cảnh của mô hình, bao gồm phần chỉ dẫn và dữ liệu được đưa vào. **Embedding** là vector biểu diễn nội dung, dùng để tìm các mục gần nhau về nghĩa. Mô hình đa phương thức có thể nhận hoặc tạo nhiều kiểu dữ liệu. Luôn kiểm tra cặp đầu vào và đầu ra cụ thể trước khi chọn.

## Tình huống thực tế

Bộ tìm sản phẩm dùng embedding để trả danh sách mặt hàng gần mô tả. Bộ viết tư vấn dùng LLM để diễn giải các mục đã tìm được.

## Tự kiểm tra

**Hỏi.** Muốn so mức tương đồng giữa hai mô tả mà chưa cần sinh văn bản. Chọn đầu ra nào?

**Giải.** Embedding. So hai vector bằng thước đo phù hợp với mô hình embedding.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 2](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain2.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 180–209, 228–234 theo thứ tự trang PDF.
