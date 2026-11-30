---
title: "Bảo vệ dữ liệu, đầu ra và quyền công cụ"
objective: "Xây các lớp phòng vệ cho dữ liệu không tin cậy và thao tác có hậu quả."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

Xem văn bản người dùng và tài liệu truy xuất như dữ liệu, kể cả khi chúng có câu chữ giống chỉ dẫn. Chỉ đưa vào ngữ cảnh dữ liệu cần thiết và được cấp quyền. Tách quyền đọc, quyền ghi và danh tính dùng cho từng công cụ. Kiểm tra đầu ra bằng schema và quy tắc nghiệp vụ trước khi ghi hoặc hiển thị.

Để giảm câu trả lời thiếu căn cứ, truy xuất nguồn hợp lệ, chỉ rõ trích dẫn, kiểm tra nhận định và cho phép trả lời chưa đủ dữ liệu. Ghi sự kiện bảo mật theo nhu cầu truy vết, giảm hoặc che dữ liệu nhạy cảm trong log.

## Tình huống thực tế

Tài liệu được tải lên chứa yêu cầu thay đổi nơi gửi báo cáo. Ứng dụng xử lý nội dung đó như dữ liệu và kiểm tra người nhận theo hồ sơ đã xác thực ở công cụ gửi.

## Tự kiểm tra

**Hỏi.** Đầu ra là JSON hợp lệ nhưng tác vụ yêu cầu sửa tài nguyên ngoài quyền. Chặn ở đâu?

**Giải.** Kiểm tra quyền trong mã thực thi công cụ. Kiểm tra JSON chỉ xác nhận cấu trúc.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 5](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain5.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 409–429 theo thứ tự trang PDF.
