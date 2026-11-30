---
title: "AI, ML, deep learning và các kiểu dữ liệu"
objective: "Phân biệt AI, ML, deep learning và chọn loại bài toán theo đầu vào và đầu ra."
durationMinutes: 20
order: 10
relatedLabIds: []
---

## Khái niệm chính

AI là phạm vi rộng của các hệ thống thực hiện tác vụ cần khả năng suy luận hoặc nhận biết. ML học quy luật từ dữ liệu. Deep learning dùng mạng nơ-ron nhiều lớp để học biểu diễn, phù hợp với ảnh, văn bản và âm thanh. Mô hình là kết quả đã học, còn thuật toán là phương pháp dùng để học hoặc ra quyết định.

| Dữ liệu | Ví dụ |
| --- | --- |
| Có cấu trúc | Bảng đơn hàng với cột số tiền, ngày và trạng thái |
| Bán cấu trúc | JSON với các trường tùy loại sự kiện |
| Phi cấu trúc | Hóa đơn scan, đoạn ghi âm, bài viết |

**Training** học tham số từ ví dụ. **Inference** dùng tham số đã học để tính đầu ra cho dữ liệu mới. GenAI tạo nội dung mới, còn ML dự đoán thường trả nhãn hoặc giá trị.

## Tình huống thực tế

Đếm tổng tiền của đơn hàng đã có cột số tiền là phép tính theo quy tắc. Dự đoán nguy cơ hủy từ lịch sử có thể dùng ML. Viết phản hồi cho khách từ kết quả dự đoán là một bước GenAI riêng.

## Tự kiểm tra

**Hỏi.** Một hệ thống nhận ảnh sản phẩm và trả nhãn loại sản phẩm. Đây là bài toán gì?

**Giải.** Phân loại ảnh trong computer vision. Việc hệ thống sinh tên nhãn không biến tác vụ thành bài toán tạo ảnh.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 1](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 10–22 theo thứ tự trang PDF.
