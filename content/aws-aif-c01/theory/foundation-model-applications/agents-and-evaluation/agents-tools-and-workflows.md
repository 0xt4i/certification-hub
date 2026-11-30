---
title: "Agent, công cụ và workflow"
objective: "Phân biệt trả lời, truy xuất và thực hiện hành động có kiểm soát."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

Một workflow dùng mã để định thứ tự các bước đã biết. Agent có thể chọn bước hoặc công cụ tùy dữ liệu và kết quả từng lượt. Agent của Amazon Bedrock có thể dùng action group cho hành động và Knowledge Bases cho dữ liệu tham chiếu.

Chỉ cấp các công cụ và quyền cần thiết. Phân biệt tra cứu với ghi dữ liệu. Trước thao tác có hậu quả, xác thực đầu vào, lấy quyền từ phiên đã xác thực và yêu cầu phê duyệt nếu nghiệp vụ cần. Đo tỷ lệ hoàn thành, lỗi gọi công cụ, chi phí và số lần chuyển người duyệt.

## Tình huống thực tế

Trợ lý bảo hành đọc chính sách bằng kho tri thức, gọi API để tra mã đơn và chỉ tạo yêu cầu đổi trả khi người dùng xác nhận.

## Tự kiểm tra

**Hỏi.** Mỗi đơn đều qua đúng ba kiểm tra giống nhau. Nên giao thứ tự cho agent hay mã?

**Giải.** Dùng mã điều phối các kiểm tra bắt buộc. Dùng agent ở phần cần xử lý tình huống linh hoạt.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 331–352 theo thứ tự trang PDF.
