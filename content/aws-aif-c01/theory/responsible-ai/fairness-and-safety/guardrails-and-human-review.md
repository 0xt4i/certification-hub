---
title: "Guardrails và phê duyệt của con người"
objective: "Chọn lớp bảo vệ phù hợp với rủi ro của ứng dụng."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

Guardrails có thể hỗ trợ lọc nội dung, chủ đề, thông tin nhạy cảm và kiểm tra căn cứ tùy cấu hình. Kết hợp với tập thử đại diện và đo cả chặn nhầm lẫn bỏ lọt. Tách việc đánh giá nội dung khỏi kiểm soát quyền ở công cụ. Khi thao tác ảnh hưởng lớn hoặc có độ tin cậy thấp, người được phân quyền cần có đủ thông tin để duyệt.

Amazon Bedrock Guardrails hỗ trợ đặt các lớp kiểm tra cho ứng dụng GenAI. Amazon Augmented AI (A2I) hỗ trợ workflows có người đánh giá cho các trường hợp thích hợp.

## Tình huống thực tế

Trợ lý đề xuất chỉnh đơn hàng. Bộ lọc đánh giá văn bản, mã xác thực nội dung đơn và quyền người dùng, rồi thao tác có ảnh hưởng cao được đưa sang người duyệt.

## Tự kiểm tra

**Hỏi.** Có Guardrails lọc đầu ra thì có thể trao quyền sửa mọi đơn hàng cho agent không?

**Giải.** Cần giới hạn quyền tại công cụ, xác thực đối tượng theo phiên người dùng và đặt quy tắc phê duyệt theo mức ảnh hưởng.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 4](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain4.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 386–394, 398–404 theo thứ tự trang PDF.
