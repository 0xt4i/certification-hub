import type { TheoryModule } from "./domain";

export type { TheoryLesson, TheoryModule } from "./domain";

export const saaTheoryModules: TheoryModule[] = [
  {
    id: "secure-architectures",
    title: "Bảo mật kiến trúc",
    summary: "Danh tính, quyền truy cập, mạng riêng và bảo vệ dữ liệu.",
    lessons: [
      { id: "secure-iam", title: "IAM: users, groups, roles và policies", durationMinutes: 40, objective: "Phân biệt principal, identity policy và resource policy.", relatedLabIds: ["private-content"] },
      { id: "secure-least-privilege", title: "Least privilege và temporary credentials", durationMinutes: 25, objective: "Chọn quyền tối thiểu và credentials ngắn hạn cho workload.", relatedLabIds: [] },
      { id: "secure-federation", title: "MFA, federation và IAM Identity Center", durationMinutes: 30, objective: "Nhận diện các cách cấp quyền truy cập cho người dùng và workforce.", relatedLabIds: [] },
      { id: "secure-cross-account", title: "Resource policies và truy cập cross-account", durationMinutes: 30, objective: "Thiết kế truy cập giữa các account mà không chia sẻ access key.", relatedLabIds: ["private-content"] },
      { id: "secure-vpc", title: "VPC, public/private subnet và phân đoạn mạng", durationMinutes: 35, objective: "Đọc luồng định tuyến và xác định ranh giới mạng.", relatedLabIds: ["private-content"] },
      { id: "secure-endpoints", title: "Security Groups, Network ACLs và VPC endpoints", durationMinutes: 35, objective: "Phân biệt kiểm soát stateful/stateless và truy cập dịch vụ riêng.", relatedLabIds: ["private-content"] },
      { id: "secure-encryption", title: "Mã hóa dữ liệu với KMS", durationMinutes: 35, objective: "Chọn kiểm soát mã hóa phù hợp cho dữ liệu lưu trữ và truyền tải.", relatedLabIds: ["private-content"] },
      { id: "secure-secrets", title: "Secrets, logging và bảo vệ ứng dụng", durationMinutes: 35, objective: "Chọn nơi lưu secrets và dịch vụ giám sát/phòng vệ phù hợp.", relatedLabIds: ["private-content"] },
    ],
  },
  {
    id: "resilient-architectures",
    title: "Kiến trúc có khả năng phục hồi",
    summary: "Khả năng sẵn sàng cao, phục hồi dữ liệu và xử lý lỗi.",
    lessons: [
      { id: "resilient-regions", title: "Region, Availability Zone và fault isolation", durationMinutes: 25, objective: "Chọn phạm vi triển khai và cô lập lỗi theo yêu cầu.", relatedLabIds: ["multi-az-web"] },
      { id: "resilient-compute", title: "EC2, Load Balancing và Auto Scaling đa AZ", durationMinutes: 35, objective: "Thiết kế tầng compute tự phục hồi qua nhiều Availability Zone.", relatedLabIds: ["multi-az-web"] },
      { id: "resilient-databases", title: "RDS Multi-AZ, read replicas và failover", durationMinutes: 35, objective: "Phân biệt high availability, failover và mở rộng đọc.", relatedLabIds: ["multi-az-web"] },
      { id: "resilient-storage", title: "Độ bền S3, versioning và replication", durationMinutes: 30, objective: "Bảo vệ object khỏi lỗi thao tác và sự cố theo phạm vi.", relatedLabIds: [] },
      { id: "resilient-queues", title: "SQS, retries, visibility timeout và DLQ", durationMinutes: 35, objective: "Xây dựng xử lý bất đồng bộ chịu lỗi và khả năng phát hiện message lỗi.", relatedLabIds: ["decoupled-orders"] },
      { id: "resilient-events", title: "SNS, EventBridge và điều phối sự kiện", durationMinutes: 30, objective: "Chọn mô hình fan-out hoặc event routing cho các thành phần độc lập.", relatedLabIds: ["decoupled-orders"] },
      { id: "resilient-backups", title: "Backup, restore và kiểm tra khả năng khôi phục", durationMinutes: 30, objective: "Xác định yêu cầu RPO/RTO và chiến lược backup phù hợp.", relatedLabIds: [] },
      { id: "resilient-disaster-recovery", title: "Các chiến lược disaster recovery", durationMinutes: 35, objective: "So sánh backup-and-restore, pilot light, warm standby và multi-site.", relatedLabIds: ["multi-az-web"] },
    ],
  },
  {
    id: "high-performing-architectures",
    title: "Kiến trúc hiệu năng cao",
    summary: "Chọn compute, storage, database và cache theo workload.",
    lessons: [
      { id: "performance-compute", title: "Chọn EC2, containers, Lambda và serverless", durationMinutes: 35, objective: "Khớp mô hình compute với tải, thời gian chạy và khả năng co giãn.", relatedLabIds: ["decoupled-orders"] },
      { id: "performance-caching", title: "Caching với CloudFront và ElastiCache", durationMinutes: 30, objective: "Đặt cache tại edge hoặc application tier để giảm độ trễ.", relatedLabIds: ["private-content"] },
      { id: "performance-database", title: "Chọn database và chiến lược đọc/ghi", durationMinutes: 35, objective: "Đánh giá relational, key-value, document, graph và in-memory workloads.", relatedLabIds: ["multi-az-web"] },
      { id: "performance-storage", title: "EBS, EFS, FSx và S3 theo access pattern", durationMinutes: 30, objective: "Chọn loại storage theo giao thức, độ trễ, throughput và chia sẻ.", relatedLabIds: [] },
      { id: "performance-messaging", title: "Tách rời workload bằng queues và events", durationMinutes: 30, objective: "Giảm coupling và hấp thụ burst bằng xử lý bất đồng bộ.", relatedLabIds: ["decoupled-orders"] },
      { id: "performance-global", title: "DNS, edge delivery và định tuyến toàn cầu", durationMinutes: 30, objective: "Chọn cách giảm latency cho người dùng phân tán theo địa lý.", relatedLabIds: ["private-content"] },
      { id: "performance-scaling", title: "Scaling signals và capacity planning", durationMinutes: 25, objective: "Chọn metric và scaling policy phù hợp với bottleneck.", relatedLabIds: ["decoupled-orders"] },
    ],
  },
  {
    id: "cost-optimized-architectures",
    title: "Kiến trúc tối ưu chi phí",
    summary: "Tối ưu compute, storage, truyền dữ liệu và vận hành.",
    lessons: [
      { id: "cost-compute", title: "On-Demand, Savings Plans, Reserved và Spot", durationMinutes: 30, objective: "Khớp lựa chọn mua compute với độ ổn định của workload.", relatedLabIds: [] },
      { id: "cost-right-sizing", title: "Right-sizing và tự động co giãn", durationMinutes: 25, objective: "Giảm tài nguyên nhàn rỗi mà vẫn đáp ứng mục tiêu hiệu năng.", relatedLabIds: ["multi-az-web"] },
      { id: "cost-storage", title: "S3 storage classes và lifecycle policies", durationMinutes: 30, objective: "Chọn lớp lưu trữ theo tần suất truy cập và thời gian lưu.", relatedLabIds: [] },
      { id: "cost-data-transfer", title: "Chi phí data transfer và vị trí dữ liệu", durationMinutes: 25, objective: "Nhận diện chi phí truyền dữ liệu giữa AZ, Region và Internet.", relatedLabIds: ["private-content"] },
      { id: "cost-managed-services", title: "Dịch vụ managed và serverless để giảm vận hành", durationMinutes: 25, objective: "Cân bằng chi phí sử dụng với chi phí vận hành và độ phức tạp.", relatedLabIds: ["decoupled-orders"] },
      { id: "cost-monitoring", title: "Cost Explorer, Budgets và theo dõi chi phí", durationMinutes: 25, objective: "Thiết lập cách quan sát xu hướng và cảnh báo chi tiêu.", relatedLabIds: [] },
    ],
  },
  {
    id: "analytics-streaming-kinesis",
    title: "Analytics & Streaming · 01 Kinesis",
    summary: "Luồng dữ liệu, phân quyền producer/consumer, quan sát và kiểm soát chi phí.",
    lessons: [
      { id: "kinesis-streaming-basics", title: "Streaming, event records và lựa chọn dịch vụ", durationMinutes: 30, objective: "Phân biệt stream và queue theo replay, nhiều consumer, latency và cách xử lý.", relatedLabIds: ["kinesis-streaming"] },
      { id: "kinesis-shards", title: "Shard, partition key và capacity mode", durationMinutes: 30, objective: "Giải thích cách partition key ánh xạ record và cách lựa chọn capacity.", relatedLabIds: ["kinesis-streaming"] },
      { id: "kinesis-iam", title: "Producer/consumer IAM và least privilege", durationMinutes: 30, objective: "Tách quyền ghi và đọc theo danh tính, action và tài nguyên cần thiết.", relatedLabIds: ["kinesis-streaming"] },
      { id: "kinesis-operations", title: "Đọc record, metrics, retention và cleanup", durationMinutes: 30, objective: "Kiểm tra record, quan sát consumer lag và lên kế hoạch dọn dẹp tài nguyên.", relatedLabIds: ["kinesis-streaming"] },
    ],
  },
];
