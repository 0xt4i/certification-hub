---
title: "Hạ tầng AWS và quy trình SageMaker AI"
objective: "Ghép các giai đoạn ML với công cụ hạ tầng và tính năng SageMaker AI."
durationMinutes: 25
order: 30
relatedLabIds: []
---

## Khái niệm chính

Dữ liệu gốc có thể lưu trong Amazon S3, kiểm soát bằng IAM và mã hóa. Dùng AWS Glue khi cần tích hợp và biến đổi dữ liệu, ECR khi cần giữ ảnh container. Chọn CPU làm đường cơ sở cho tác vụ phù hợp và đánh giá GPU, AWS Trainium hoặc AWS Inferentia theo kiểu huấn luyện hoặc suy luận, khả năng hỗ trợ của mô hình và chi phí đo được.

| Giai đoạn | Ví dụ thành phần |
| --- | --- |
| Chuẩn bị dữ liệu | SageMaker Ground Truth hỗ trợ gắn nhãn. Feature Store quản lý feature tái sử dụng |
| Thử nghiệm và xây mô hình | SageMaker Studio là môi trường làm việc. Canvas hỗ trợ luồng ít mã. JumpStart cung cấp tài nguyên và mô hình khởi đầu |
| Đưa mô hình vào vận hành | Training jobs, Model Registry, endpoint hoặc Batch Transform theo mẫu tải |
| Tự động hóa và theo dõi | SageMaker Pipelines điều phối các bước. Model Monitor theo dõi vấn đề chất lượng theo cấu hình |

Giữ phiên bản dữ liệu, mô hình và thông số đánh giá để so sánh các lần phát hành. Có tiêu chí phát hành và quy trình quay về mô hình ổn định.

## Tình huống thực tế

Cần chạy dự báo cho tất cả cửa hàng qua đêm. Dùng xử lý theo lô để tránh giữ endpoint tương tác thường trực. Dùng registry để lưu phiên bản đã duyệt và dữ liệu để kiểm tra sai số.

## Tự kiểm tra

**Hỏi.** Muốn gắn nhãn ảnh, chuẩn hóa luồng huấn luyện và kiểm tra mô hình sau triển khai. Các tính năng tương ứng là gì?

**Giải.** Ground Truth để gắn nhãn, Pipelines để điều phối, Model Monitor để theo dõi.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 1](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 80–104, 125–178 theo thứ tự trang PDF.
