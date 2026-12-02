# SAA-C03 Hands-on Architecture (lưu trữ)

Thiết kế dưới đây mô tả lộ trình 89 chủ đề trước khi chuyển sang lab theo module. Xem [hướng dẫn soạn lab hiện tại](SAA-LAB-AUTHORING.md).

## Hiện trạng repository và phạm vi

- `content/aws-saa-c03/theory` có 29 bài trong bốn exam domains và 4 bài Kinesis bổ trợ. File Markdown và ID cũ vẫn là dữ liệu lưu trữ; static export chỉ xuất bản lab.
- `scripts/sync-learning-content.mjs` đọc Markdown và Zod frontmatter, sinh manifest và chép nội dung công khai. `content-registry.ts` tải manifest theo certification ID. `workspace.tsx` giữ điều hướng và trạng thái, `assessment-views.tsx` hiển thị lab, câu hỏi và thi thử.
- Tiến độ, nhật ký và tệp đính kèm được giữ trong IndexedDB theo chứng chỉ. Backup v1 đi qua cùng kho dữ liệu. Với milestone đầu, phần hands-on đọc catalog mới từ cùng manifest, dùng lại lab Markdown, journal, giao diện và hệ thống lưu trữ hiện có.
- [Catalog 89 chủ đề](../content/aws-saa-c03/_archive/hands-on.json) giữ thứ tự 23/18/28/20 trong yêu cầu. Chủ đề đã có ID tương ứng tái dùng ID đó, ví dụ `secure-iam` và `resilient-queues`. Bốn bài Kinesis cũ giữ vị trí bổ trợ. 83 chủ đề có URL bài học Preporato đã đối chiếu, sáu chủ đề mở trang khóa học để tra theo title. [Preporato SAA-C03](https://preporato.com/courses/solutions-architect-associate)

## Luồng học và các mốc triển khai

1. Xác nhận catalog, dependencies, chủ sở hữu tài nguyên và các ca kiểm tra trước khi sửa UI.
2. Nối catalog vào màn hình lab của SAA. Người học chọn module, chủ đề, mở nguồn ngoài rồi tự đánh dấu đã học. Trang chủ đề hiển thị hoạt động lab và evidence cần thu thập.
3. Đưa bốn hướng dẫn IAM, least privilege, STS và cross-account lên cùng giao diện, gồm chi phí, bước làm, kiểm tra, lỗi và cleanup.
4. Mở rộng lần lượt bốn module integration. Các chủ đề đã có mapping xuất hiện dưới dạng kế hoạch cho đến khi có hướng dẫn. Dùng lại inventory và evidence khi hoàn tất capstone.

Chuỗi kiểm tra trạng thái gồm **Kế hoạch**, **Có hướng dẫn** và **Đã tự xác nhận**. Kiểm thử website xác nhận luồng lưu bằng chứng. Mức **AWS-validated** yêu cầu kết quả thật từ sandbox. Tiến độ học nguồn ngoài do người học tự đánh dấu.

## Kịch bản và kiến trúc MVP

Doanh nghiệp du lịch cần tổng hợp booking, hồ sơ khách hàng, thanh toán và vận hành. Dữ liệu thử dùng event tổng hợp, với `eventId`, `source`, `schemaVersion`, `occurredAt` và payload do từng producer sở hữu. API xác thực caller rồi phát một booking event. SQS và Lambda xử lý bất đồng bộ, DLQ cô lập các event lỗi. S3 giữ vùng landing và curated. Catalog và Athena cho nhóm phân tích đọc dữ liệu curated. Chi phí, audit, mã hóa và phân quyền được quyết định ngay từ đầu.

MVP dùng một sandbox, một Region và dữ liệu thử đủ nhỏ để kiểm tra toàn bộ luồng. Nhánh multi-account tách nguồn và dữ liệu khi có hai sandbox được phép. Security/Log Archive, Control Tower, customer-managed KMS, Multi-AZ stateful, Multi-Region DR, container và cluster phân tích có thể bổ sung theo nhu cầu. Xem [kiến trúc nguồn về account và security của AWS](https://docs.aws.amazon.com/reference-architecture-diagrams/latest/account-security-data-platform/account-security-data-platform.html).

```mermaid
flowchart LR
  A["A • Identity and accounts"] --> B["B • Network"]
  A --> C["C • Data governance"]
  B --> D["D • API layer"]
  C --> F["F • Storage and databases"]
  D --> E["E • Ingestion and DLQ"]
  E --> F
  F --> G["G • Catalog and analytics"]
  E --> H["H • Reliability and DR"]
  F --> H
  G --> I["I • Performance"]
  H --> J["J • Cost and operations"]
  I --> J
  A --> M1["M1 • Secure Foundation"]
  B --> M1
  C --> M1
  M1 --> M2["M2 • Resilient Workloads"]
  H --> M2
  M2 --> M3["M3 • Data Platform"]
  I --> M3
  M3 --> M4["M4 • Cost Optimization"]
  J --> M4
  M4 --> Capstone["Enterprise Capstone"]
```

| Subsystem | Business objective và trách nhiệm | Hợp đồng, dependencies và validation | Chi phí và security |
| --- | --- | --- | --- |
| A Identity & Account Foundation | Cô lập quyền theo môi trường bằng IAM, STS, Organizations và centralized logging khi mở rộng. | Caller được cấp role → ARN phiên và chính sách lối vào. Xác minh allow, denied và expiry. M1 IAM, federation, Organizations. | Ghi audit thời hạn thích hợp. Dùng temporary credentials, role hẹp và dữ liệu thử. |
| B Secure Networking | Cô lập vùng mạng và truy cập dịch vụ AWS bằng VPC, subnet, route table, security group và endpoints. | CIDR, protocol và source/destination → bảng tuyến và test traffic. Cần account A. M1 networking, M3 network. | Dùng thiết kế cho NAT, Transit Gateway và hybrid trước khi cần triển khai. |
| C Data Security & Governance | Bảo vệ booking, customer và payment qua S3, AWS KMS và phân loại dữ liệu. | Classification → encryption, quyền đọc, retention. M1 data security. Xác nhận object có mã hóa và ca truy cập bị từ chối. | Baseline dùng SSE-S3; KMS customer-managed sau khi kiểm tra phí và key policy. |
| D Application & API Layer | Nhận yêu cầu booking bằng HTTP API, Lambda, hoặc container local khi hữu ích. | Yêu cầu hợp lệ → eventId và envelope đã validate tới queue. M2 API và microservices. | Giới hạn request và concurrency. Dùng auth phù hợp, validate dữ liệu đầu vào. |
| E Event-Driven Data Ingestion | Tách producer và consumer với SQS, EventBridge; đánh giá SNS, Kinesis và Step Functions khi có nhu cầu. | Envelope → landing object. Cần D/C. Kiểm tra DLQ, retry, replay, idempotency. M2 decoupling, M3 ingestion. | Giới hạn size/concurrency, dùng fixture. Chỉ cấp worker quyền tới queue và prefix cần thiết. |
| F Storage & Database Layer | Dùng S3 cho event store, DynamoDB cho access pattern booking riêng. Đánh giá RDS/EFS/FSx theo workloads. | Event và access pattern → object keys và tùy chọn booking index. M2 storage, M3 storage/database. | Theo dõi dung lượng, retention và DynamoDB mode. Cô lập secondary datasets. |
| G Analytics & Data Processing | Chuyển landing JSON thành Parquet và phục vụ query bằng Glue Data Catalog và Athena. | Landing → curated schema versioned và query output. Cần F/E. Kiểm tra row count, data quality và bytes scanned. M3 analytics. | Chỉ chạy với dataset nhỏ, partition filter và output bucket giới hạn. |
| H Reliability & Disaster Recovery | Kiểm tra phục hồi nguồn và consumer, xem xét Multi-AZ/Region theo RTO/RPO. | Fixture lỗi → trace DLQ/replay, runbook, thời gian khôi phục. Cần D/E/F. M2 resilience. | Lab local/design cho DR nhiều vùng. Giới hạn quyền restore và retention. |
| I Performance Engineering | Đo p95, throughput, hit rate, chọn compute/storage/network theo kết quả. | Load fixture cố định → báo cáo so sánh. Cần G/H. M3 performance. | Giới hạn kích thước thử và thời gian chạy, dùng CDN/Redis simulation khi phù hợp. |
| J Cost & Operational Optimization | Báo ngân sách, quyền sở hữu, cleanup, lifecycle và right-sizing. | Inventory + usage → budget, bảng trước/sau và quyết định. Cần I và milestone M3. M4 cost. | Giữ tag và retention, kiểm tra Pricing Calculator theo region/usage, tránh mua commitment trong lab. |

## Ownership, progress và xác nhận

- Catalog xác định `dependsOn` và các thao tác `+` tạo, `=` dùng lại, `~` chỉnh tài nguyên. Mỗi resource key có đúng một owner. Mỗi dependent phải đi qua owner trong dependency graph. Dọn dependent trước owner, rồi kiểm tra inventory. Tài nguyên tạo ngoài scope được ghi bằng logical ID hoặc ARN đã lược bớt thông tin.
- UI có bảng module/chủ đề, tabs chi tiết, dependency graph đọc từ cùng dữ liệu, inventory theo owner, tiến độ subsystem và mục capstone. Mỗi hướng dẫn có nguồn học ngoài và đường dẫn tới Nhật ký lab dùng chung.
- Model `hands-on-schema.ts` dùng Zod cho catalog, dependency graph và validation evidence. `hands-on-model.ts` ghép metadata từ certification/module/category/topic, record tài nguyên và hướng dẫn Markdown. Trường `additionalLabs` cho phép bổ sung hoạt động trong cùng chủ đề; `relatedTopicIds` gắn kiến thức từ chủ đề khác trong khi giữ một primary topic. Mỗi hoạt động có ID và evidence riêng.
- Persist dấu đã học và kết quả xác nhận theo certification ID. Nhật ký và ADR nằm cùng lab hoặc ghi ở form evidence, ảnh tải lên qua tính năng đính kèm đang có. Backup v1 mang các settings, ghi chép và tệp theo phiên bản đang dùng.
- Sandbox được chọn và vận hành bởi người học. Trước khi chạy thao tác cloud, kiểm tra Region, dịch vụ và nguồn charge, xác nhận đã kiểm tra chi phí rồi mới xem bước thực hành. Bài design, simulation và cost analysis dùng fixture hoặc worksheet. AWS Budgets giúp theo dõi và cảnh báo. Chi phí thực tế phụ thuộc Region, thời gian chạy, requests, storage, egress và chương trình giá. [AWS Pricing Calculator](https://calculator.aws/) · [Giá Amazon S3](https://aws.amazon.com/s3/pricing/)

## Capstone acceptance

Sau bốn integration labs, tạo bản ghi chứa sơ đồ và inventory cuối cùng, kết quả API → SQS → S3 → catalog/query, ca message lỗi và replay, policy verification, một phép đo và một phương án tối ưu đã đối chiếu, rồi ghi cleanup theo dependency. Phần multi-account cần minh chứng sandbox A/B nếu đã thực hành hoặc sơ đồ trust/data access ghi rõ chế độ thiết kế. Kiểm thử repository kiểm tra đủ 89 chủ đề, ID ổn định, dependency không vòng và guide liên kết tồn tại. Playwright kiểm tra điều hướng, lưu evidence, tiếp tục sau reload và luồng lab cũ.
