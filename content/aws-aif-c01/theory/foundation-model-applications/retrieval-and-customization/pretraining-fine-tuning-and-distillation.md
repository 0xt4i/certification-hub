---
title: "Pre-training, fine-tuning, RAG và distillation"
objective: "Chọn cách thích nghi foundation model theo loại vấn đề."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

| Cách tiếp cận | Khi phù hợp |
| --- | --- |
| Prompt hoặc in-context learning | Thử chỉ dẫn, định dạng và ví dụ mà không cập nhật trọng số |
| RAG | Cần dữ liệu riêng, thường đổi hoặc phải trích nguồn |
| Fine-tuning | Cần hành vi hoặc định dạng ổn định, có ví dụ đã gắn nhãn tốt |
| Continued pre-training | Cần thích nghi thêm với tập văn bản chuyên ngành trên mô hình nền |
| Distillation | Dùng tín hiệu từ mô hình mạnh hơn để huấn luyện mô hình nhỏ hơn |

Pre-training tạo năng lực chung. Khi fine-tuning, chuẩn hóa dữ liệu, loại trùng, kiểm tra quyền sử dụng và tách tập đánh giá. Instruction tuning dùng cặp yêu cầu và phản hồi mẫu. RLHF dùng phản hồi con người làm tín hiệu ưu tiên để điều chỉnh hành vi.

## Tình huống thực tế

Công ty muốn trợ lý đọc bảng giá mới mỗi tuần và trả lời bằng văn phong nhất quán. Dùng RAG cho bảng giá. Thử template và few-shot cho văn phong trước, rồi cân nhắc fine-tuning nếu dữ liệu đánh giá chỉ ra nhu cầu.

## Tự kiểm tra

**Hỏi.** Nguồn thay đổi thường xuyên và cần trích dẫn. Nên ưu tiên RAG hay fine-tuning?

**Giải.** RAG vì có thể cập nhật chỉ mục và giữ liên kết đến nguồn hiện hành.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 3](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain3.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 299–317 theo thứ tự trang PDF.
