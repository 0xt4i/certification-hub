---
title: "Chi phí, năng lực và triển khai GenAI"
objective: "So sánh token, batch, throughput và yêu cầu về vùng."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

Chi phí cần tính theo cả đầu vào, đầu ra, số lần gọi và các thành phần hỗ trợ như embedding hoặc lưu chỉ mục. Đo theo tác vụ hoàn thành vì một yêu cầu có thể gọi nhiều mô hình hoặc công cụ. Cắt ngữ cảnh thừa, chọn mô hình đủ năng lực và theo dõi độ trễ theo phân vị.

| Mẫu tải | Phương án cần đánh giá |
| --- | --- |
| Đột biến hoặc chưa ổn định | Gọi theo nhu cầu cùng giới hạn, hàng đợi và retry có kiểm soát |
| Có thời hạn theo lô | Batch inference nếu nền tảng và mô hình hỗ trợ |
| Dự đoán được, cần thông lượng ổn định | Provisioned Throughput nếu khả dụng |

Kiểm tra vùng và khả năng phục vụ dữ liệu trước khi chọn failover. Cache giúp giảm chi phí hoặc thời gian xử lý nội dung lặp khi mô hình hỗ trợ.

## Tình huống thực tế

Tóm tắt lịch sử ban đêm có thể chuyển sang lô. Tác vụ chat ưu tiên thời gian phản hồi và cần ngân sách riêng để tải nền không lấn át.

## Tự kiểm tra

**Hỏi.** Khi prompt gửi kèm toàn bộ hồ sơ ở mọi lượt, nên đo gì trước khi đổi tier?

**Giải.** Tách chi phí input, output và số lần gọi, rồi thử rút gọn phần hồ sơ lặp hoặc dùng cache nếu hỗ trợ.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 2](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain2.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 250–255 theo thứ tự trang PDF.
