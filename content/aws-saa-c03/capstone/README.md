---
id: "enterprise-capstone"
type: "capstone"
difficulty: "advanced"
estimatedMinutes: 150
order: 2000
mode: "either"
awsServices: ["AWS IAM","AWS STS","Amazon VPC","Amazon SQS","Amazon Kinesis","Amazon S3","Amazon Athena","AWS Budgets"]
prerequisites: ["secure-foundation","resilient-workloads","data-platform","cost-optimization"]
title: "Nền tảng dữ liệu doanh nghiệp đa tài khoản trên AWS"
description: "Tích hợp bốn module thành hồ sơ triển khai có kiểm tra bảo mật, phục hồi, hiệu năng và chi phí."
---

## Tình huống doanh nghiệp

Một doanh nghiệp du lịch cần thu thập thông tin đặt chỗ, thanh toán và vận hành để tổng hợp báo cáo. Đội ứng dụng gửi sự kiện. Đội dữ liệu cấp quyền đọc theo phạm vi. Đội vận hành cần replay khi có lỗi và dự đoán được chi phí. Chỉ dùng dữ liệu tổng hợp trong sandbox.

## Kiến trúc cuối

![Sơ đồ kiến trúc nền tảng đặt chỗ](assets/booking-architecture.png "Luồng booking qua tài khoản ứng dụng và tài khoản dữ liệu.")

Thiết kế đích dùng tài khoản ứng dụng và tài khoản dữ liệu. Có thể chạy MVP trong một sandbox rồi ghi mô hình liên tài khoản dưới dạng thiết kế. Gắn nhãn từng ca kiểm thử theo môi trường đã chạy.

## Phân hệ và inventory

| Phân hệ | Tài nguyên hoặc hồ sơ | Chủ sở hữu |
| --- | --- | --- |
| Danh tính và tài khoản | IAM role, trust policy, ARN phiên STS đã lược ID | Bảo mật |
| Kết nối | VPC, hai subnet, route table và luồng truy cập | Mạng |
| Quản trị dữ liệu | Prefix private, mã hóa, quyền truy cập và retention | Dữ liệu |
| Tiếp nhận sự kiện | API hoặc fixture, hàng đợi, worker, DLQ và event ID | Ứng dụng |
| Lưu trữ | Vùng landing và curated trên S3 hoặc fixture cục bộ | Dữ liệu |
| Phân tích | Manifest phân vùng, truy vấn và kết quả báo cáo | Phân tích |
| Phục hồi và hiệu năng | Runbook, trace replay, thời gian và byte quét | Vận hành |
| Chi phí | Worksheet, lifecycle và ngưỡng cảnh báo | Vận hành |

Với mỗi tài nguyên AWS, ghi ID logic, Region, module sở hữu, ngày tạo, trạng thái và thứ tự dọn dẹp. Với tài nguyên mô phỏng, ghi tên fixture và nơi lưu.

## Sơ đồ phụ thuộc

```mermaid
flowchart TD
  IAM["IAM + STS + VPC"] --> Security["Security integration"]
  Security --> Resilience["Resilience integration"]
  Queue["Queue + Multi-AZ"] --> Resilience
  Resilience --> Data["Data integration"]
  Data --> Cost["Cost integration"]
  Security --> Capstone
  Resilience --> Capstone
  Data --> Capstone
  Cost --> Capstone
```

## Triển khai

1. Hoàn thiện [nền tảng bảo mật](../modules/01-secure/integration/README.md). Xác nhận profile sandbox, tạo quyền đọc giới hạn và lưu route table. Nếu dùng hai tài khoản, thực hiện nhánh cross-account trước khi đọc dataset.
2. Chạy [diễn tập phục hồi](../modules/02-resilient/integration/README.md). Gửi ba booking với ID đã biết, chuyển bản lỗi vào DLQ rồi replay. Giữ kết quả đầu ra và trace.
3. Dùng [tích hợp dữ liệu](../modules/03-performance/integration/README.md) để tạo dataset và so sánh lượng quét. Lưu manifest và truy vấn mẫu.
4. Thực hiện [tối ưu chi phí](../modules/04-cost/integration/README.md). Đối chiếu phạm vi lifecycle với yêu cầu replay và tính chênh lệch ước tính.

## Xác nhận

- [ ] Trace kết nối event ID từ nguồn đến dataset và báo cáo.
- [ ] Ca gửi trùng và replay có đúng một bản ghi cuối cho mỗi event ID.
- [ ] Có RPO/RTO mục tiêu và thời gian đo được hoặc giả định có ghi nhãn.
- [ ] Kết quả từ AWS sandbox và mô phỏng có nhãn riêng.

## Kiểm tra hiệu năng

Dùng cùng fixture cho baseline và lần có bộ lọc phân vùng. Ghi số file, số dòng, byte quét và thời gian. Tăng gấp đôi số event để ghi throughput, backlog và dấu hiệu nghẽn.

## Kiểm tra bảo mật

Kiểm tra vai trò chỉ đọc đúng prefix, quyền truy cập bucket của danh tính nguồn bị từ chối khi cần, và hai subnet giữ route table đúng phạm vi. Dùng ID đã lược bỏ trong evidence.

## Phân tích chi phí

So sánh baseline, phương án tối ưu và tải tăng gấp đôi tại một Region. Ghi đơn giá, ngày tra cứu, chi phí theo truy vấn và giờ chạy. Kiểm tra thứ tự cleanup và ngưỡng ngân sách.

## Hồ sơ portfolio

- Sơ đồ kiến trúc và sơ đồ phụ thuộc.
- Inventory, worksheet chi phí và một ADR.
- Trace một booking, một ca lỗi và một lần replay.
- Ma trận IAM Allow/Deny, số liệu hiệu năng và runbook dọn dẹp.

## Dọn dẹp

Lưu báo cáo trước. Dừng luồng ingest, dọn worker và queue do bạn tạo. Sau đó dọn dữ liệu thử, ACL hoặc policy do lab tạo, IAM role và mạng theo hướng dẫn từng lab. Ghi thời điểm xóa và tài nguyên giữ lại.
