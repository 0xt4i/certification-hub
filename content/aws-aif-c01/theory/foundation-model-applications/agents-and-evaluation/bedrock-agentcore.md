---
title: "Amazon Bedrock AgentCore và vận hành agent"
objective: "Phân biệt mô hình, vòng lặp agent và các thành phần vận hành agent."
durationMinutes: 20
order: 20
relatedLabIds: []
---

## Khái niệm chính

AgentCore cung cấp các thành phần để vận hành agent do ứng dụng xây dựng. **Runtime** chạy agent. **Gateway** đưa các công cụ vào một giao diện thống nhất. **Identity** hỗ trợ cơ chế danh tính và truy cập tài nguyên. **Memory** lưu ngữ cảnh cần giữ qua phiên, còn **Observability** giúp xem hành vi và thời gian xử lý. Chính sách truy cập công cụ cần gắn với quyền của người dùng hoặc dịch vụ đã xác thực.

Khi đọc câu hỏi, phân biệt việc quản lý runtime với việc định nghĩa vòng lặp, chọn foundation model hay bổ sung nguồn dữ liệu. Luồng đơn giản có thứ tự cố định vẫn có thể thực hiện bằng mã. Khả năng của từng thành phần cần xem theo nền tảng và vùng triển khai.

## Tình huống thực tế

Một agent tra cứu hồ sơ đơn hàng chậm vì gọi API ngoài nhiều lần. Dùng trace để thấy công cụ nào làm chậm trước khi chọn thay đổi mô hình hoặc kiến trúc.

## Tự kiểm tra

**Hỏi.** Cần cho agent dùng đúng danh tính đã xác thực khi gọi tài nguyên. Thành phần nào liên quan trực tiếp nhất?

**Giải.** Identity, kết hợp chính sách quyền trên các công cụ và tài nguyên đích.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 352–358 theo thứ tự trang PDF.
