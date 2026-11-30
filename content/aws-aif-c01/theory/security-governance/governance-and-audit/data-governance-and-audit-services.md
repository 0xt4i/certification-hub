---
title: "Data lineage, lưu trú dữ liệu và dịch vụ kiểm toán AWS"
objective: "Chọn bằng chứng và dịch vụ phù hợp với yêu cầu quản trị."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

**Data lineage** ghi dữ liệu đến từ đâu và đã qua biến đổi nào. **Data catalog** giúp tìm dữ liệu và metadata quản trị. Thiết lập quyền sử dụng, vùng xử lý, thời hạn lưu, quy trình xóa, chu kỳ rà soát và chủ sở hữu. Ghi phiên bản nguồn, mô hình và prompt để truy lại một phản hồi hoặc cô lập phạm vi sự cố.

| Câu hỏi kiểm toán | Dịch vụ phù hợp |
| --- | --- |
| Ai thực hiện lời gọi API và khi nào? | AWS CloudTrail |
| Tài nguyên đang có cấu hình gì và khớp quy tắc không? | AWS Config |
| Thu thập bằng chứng cho một đợt kiểm toán? | AWS Audit Manager |
| Tải báo cáo tuân thủ và thỏa thuận của AWS? | AWS Artifact |
| Phát hiện lỗ hổng của workload được hỗ trợ? | Amazon Inspector |

Phân biệt bằng chứng AWS cung cấp với bằng chứng doanh nghiệp phải tự thu thập cho quy trình và dữ liệu của mình.

## Tình huống thực tế

Để kiểm tra thay đổi quyền truy cập, dùng CloudTrail tìm API đã gọi và AWS Config đối chiếu trạng thái cấu hình. Nếu cần tìm nguồn của câu trả lời, tra metadata của hệ thống AI theo ID yêu cầu.

## Tự kiểm tra

**Hỏi.** Muốn tải báo cáo tuân thủ của AWS và tìm ai đổi quyền IAM. Chọn hai công cụ nào?

**Giải.** AWS Artifact để lấy báo cáo. AWS CloudTrail để truy hành động API.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 5](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain5.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 430–449 theo thứ tự trang PDF.
