---
title: "Prompt engineering và quản lý phiên bản"
objective: "Viết prompt có chỉ dẫn, ngữ cảnh, định dạng và ví dụ phù hợp."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

Một prompt tốt nêu mục tiêu, dữ liệu đầu vào, ràng buộc và định dạng mong muốn. **Zero-shot** mô tả tác vụ mà không đưa ví dụ. **One-shot** có một ví dụ. **Few-shot** đưa vài ví dụ đại diện, nhất là với nhãn dễ nhầm. Dùng template cho phần cố định và truyền biến riêng cho yêu cầu.

Đặt nguồn hoặc văn bản người dùng vào vùng dữ liệu phân biệt với chỉ dẫn. Xác thực đầu ra và không dựa vào prompt làm lớp cấp quyền. Dùng Amazon Bedrock Prompt Management để quản lý phiên bản prompt trong quy trình thử nghiệm và triển khai.

## Tình huống thực tế

Để phân loại phản hồi, đưa định nghĩa nhãn, ví dụ phân biệt hai trường hợp gần nhau và cấu trúc JSON yêu cầu. Khi phiên bản mới thay ví dụ, thử cả ca phổ biến và ca khó trước khi phát hành.

## Tự kiểm tra

**Hỏi.** Đầu ra có thể đúng định dạng nhưng chứa nhãn sai. Hai lớp kiểm tra nào phù hợp?

**Giải.** Xác thực schema để kiểm tra cấu trúc và đối chiếu tập có nhãn để đo đúng sai về nội dung.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 256–286 theo thứ tự trang PDF.
