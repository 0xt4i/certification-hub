---
title: "RAG, embedding và kho vector"
objective: "Mô tả luồng RAG và phân biệt lỗi truy xuất với lỗi sinh câu trả lời."
durationMinutes: 30
order: 10
relatedLabIds: []
---

## Khái niệm chính

Ở bước lập chỉ mục, chia tài liệu thành đoạn, tạo embedding và lưu vector kèm metadata như nguồn, quyền, phiên bản và hiệu lực. Khi có câu hỏi, hệ thống tìm đoạn phù hợp, lọc theo quyền và đưa các đoạn được chọn vào ngữ cảnh để mô hình trả lời cùng nguồn trích dẫn.

Amazon Bedrock Knowledge Bases giúp triển khai luồng này. Amazon OpenSearch Service hoặc PostgreSQL với pgvector là ví dụ kho tìm kiếm vector. Tìm kiếm từ khóa hữu ích cho mã chính xác, còn vector hữu ích với diễn đạt khác nhau. Có thể kết hợp hai cách và dùng reranking để chọn đoạn phù hợp hơn.

Đo recall của truy xuất trên tập nguồn đúng. Sau đó kiểm tra câu trả lời có được nguồn đã đưa vào hỗ trợ hay không.

## Tình huống thực tế

Trợ lý chính sách trích quy định của chi nhánh khác. Kiểm tra chi nhánh và hiệu lực trong metadata ngay lúc truy xuất, rồi xác minh nguồn được trích thuộc đúng bộ đoạn đã cấp.

## Tự kiểm tra

**Hỏi.** Trợ lý dùng sai văn bản và đoạn đúng không có trong kết quả truy xuất. Nên sửa tầng nào trước?

**Giải.** Truy xuất. Kiểm tra nguồn đã lập chỉ mục chưa, cách chia đoạn, bộ lọc và thứ hạng.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 221–234, 287–298 theo thứ tự trang PDF.
