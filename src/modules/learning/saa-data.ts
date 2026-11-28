export type PracticeQuestion = {
  id: string;
  domain: string;
  origin?: "original" | "lab-derived";
  prompt: string;
  options: { id: string; text: string; explanation?: string }[];
  correctOptionId: string;
  explanation: string;
  summary?: string;
};

export type LearningLab = {
  id: string;
  title: string;
  trackId: string;
  trackName: string;
  moduleCode: string;
  moduleName: string;
  sourceType?: "original" | "community-reference";
  services: string[];
  region?: string;
  costNote?: string;
  domain: string;
  difficulty: string;
  duration: string;
  objective: string;
  scenario: string;
  steps: string[];
  relatedQuestionIds: string[];
};

export const saaLabs: LearningLab[] = [
  {
    id: "multi-az-web",
    title: "Thiết kế web nhiều tầng chịu lỗi",
    trackId: "architecture-core",
    trackName: "Kiến trúc nền tảng",
    moduleCode: "02-resilience",
    moduleName: "Khả năng phục hồi",
    services: ["Amazon EC2", "Elastic Load Balancing", "Amazon RDS"],
    domain: "Kiến trúc có khả năng phục hồi",
    difficulty: "Trung cấp",
    duration: "35 phút",
    objective: "Kết hợp Application Load Balancer, Auto Scaling và Amazon RDS Multi-AZ cho ứng dụng web.",
    scenario: "Một cửa hàng trực tuyến cần tiếp tục phục vụ khi một Availability Zone gặp sự cố.",
    steps: [
      "Vẽ luồng request từ người dùng qua Application Load Balancer đến các EC2 instance.",
      "Đặt các instance trong Auto Scaling group trải trên ít nhất hai Availability Zone.",
      "Tách tầng dữ liệu vào Amazon RDS và bật cấu hình Multi-AZ.",
      "Đánh dấu thành phần nào tự phục hồi và thành phần nào chuyển đổi dự phòng.",
    ],
    relatedQuestionIds: ["q-ha-1", "q-ha-2"],
  },
  {
    id: "decoupled-orders",
    title: "Tách rời xử lý đơn hàng",
    trackId: "architecture-core",
    trackName: "Kiến trúc nền tảng",
    moduleCode: "03-messaging",
    moduleName: "Messaging và xử lý bất đồng bộ",
    services: ["Amazon SQS", "Amazon EC2"],
    domain: "Kiến trúc hiệu năng cao",
    difficulty: "Cơ bản",
    duration: "25 phút",
    objective: "Thiết kế hàng đợi để hấp thụ đột biến lưu lượng và xử lý lại thông điệp an toàn.",
    scenario: "Lượng đơn hàng tăng đột biến trong thời gian khuyến mãi; hệ thống thanh toán không được mất đơn.",
    steps: [
      "Đặt Amazon SQS giữa API nhận đơn và worker xử lý.",
      "Chọn visibility timeout dài hơn thời gian xử lý thông thường.",
      "Thêm dead-letter queue cho thông điệp lỗi lặp lại.",
      "Giải thích cách scale worker dựa trên số lượng thông điệp tồn đọng.",
    ],
    relatedQuestionIds: ["q-perf-1", "q-perf-2"],
  },
  {
    id: "private-content",
    title: "Phân phối nội dung S3 riêng tư",
    trackId: "architecture-core",
    trackName: "Kiến trúc nền tảng",
    moduleCode: "01-security",
    moduleName: "Bảo mật nội dung",
    services: ["Amazon S3", "Amazon CloudFront", "AWS IAM"],
    domain: "Thiết kế bảo mật",
    difficulty: "Trung cấp",
    duration: "30 phút",
    objective: "Phân phối nội dung tĩnh qua CloudFront mà không mở bucket S3 công khai.",
    scenario: "Trang web toàn cầu cần tải ảnh nhanh, nhưng bucket gốc phải chỉ cho phép CloudFront truy cập.",
    steps: [
      "Đặt bucket S3 ở chế độ chặn truy cập công khai.",
      "Tạo CloudFront distribution với S3 origin.",
      "Cấu hình Origin Access Control và chính sách bucket giới hạn đúng distribution.",
      "Mô tả cache behavior và cách vô hiệu hóa cache khi cần.",
    ],
    relatedQuestionIds: ["q-sec-1", "q-sec-2"],
  },
  {
    id: "kinesis-streaming",
    title: "Lab 001 — Kinesis Data Streams, IAM và quan sát dữ liệu",
    trackId: "analytics-streaming",
    trackName: "Analytics & Streaming",
    moduleCode: "01-kinesis",
    moduleName: "Amazon Kinesis Data Streams",
    sourceType: "community-reference",
    services: ["Amazon Kinesis Data Streams", "AWS IAM", "Amazon CloudWatch"],
    region: "ap-southeast-2",
    costNote: "Có thể phát sinh phí theo cấu hình capacity và thời gian tồn tại của stream; lên kế hoạch dọn dẹp sau lab.",
    domain: "Kiến trúc hiệu năng cao",
    difficulty: "Cơ bản",
    duration: "45 phút",
    objective: "Thiết kế luồng sự kiện near-real-time, tách quyền producer/consumer và kiểm tra hoạt động của stream.",
    scenario: "Nền tảng thương mại điện tử cần thu thập sự kiện đơn hàng để phục vụ dashboard vận hành và phân tích.",
    steps: [
      "Phác thảo stream, partition key và thời gian lưu dữ liệu phù hợp với consumer.",
      "Tách quyền ghi của producer khỏi quyền đọc của consumer theo nguyên tắc tối thiểu.",
      "Gửi dữ liệu giả lập và xác nhận consumer có thể đọc bản ghi trong công cụ kiểm tra.",
      "Đối chiếu metrics để nhận biết lưu lượng vào, lưu lượng đọc và độ trễ xử lý.",
      "Đánh giá lựa chọn capacity, khả năng replay, chi phí và checklist dọn dẹp.",
    ],
    relatedQuestionIds: ["q-kinesis-1", "q-kinesis-2", "q-kinesis-3", "q-kinesis-4", "q-kinesis-5", "q-kinesis-6"],
  },
];

export const saaQuestions: PracticeQuestion[] = [
  {
    id: "q-ha-1",
    domain: "Kiến trúc có khả năng phục hồi",
    prompt: "Một ứng dụng web chạy trên EC2 cần tự mở rộng và tiếp tục phục vụ khi một Availability Zone ngừng hoạt động. Thiết kế nào phù hợp nhất?",
    options: [
      { id: "a", text: "Một EC2 instance lớn trong một Availability Zone" },
      { id: "b", text: "Application Load Balancer và Auto Scaling group trải trên nhiều Availability Zone" },
      { id: "c", text: "Một Network Load Balancer trỏ đến một EC2 instance cố định" },
      { id: "d", text: "Một EC2 instance trong mỗi Region, không có cơ chế định tuyến" },
    ],
    correctOptionId: "b",
    explanation: "Load balancer phân phối lưu lượng đến các instance khỏe mạnh; Auto Scaling group nhiều AZ duy trì năng lực khi một AZ gặp sự cố.",
  },
  {
    id: "q-ha-2",
    domain: "Kiến trúc có khả năng phục hồi",
    prompt: "Một cơ sở dữ liệu RDS quan hệ cần chuyển đổi dự phòng tự động trong cùng Region. Lựa chọn nào đáp ứng yêu cầu này?",
    options: [
      { id: "a", text: "Read replica trong cùng AZ" },
      { id: "b", text: "Bật Multi-AZ deployment cho DB instance" },
      { id: "c", text: "Tạo snapshot thủ công mỗi tuần" },
      { id: "d", text: "Dùng cache thay cho cơ sở dữ liệu" },
    ],
    correctOptionId: "b",
    explanation: "RDS Multi-AZ duy trì standby đồng bộ ở AZ khác và hỗ trợ failover. Read replica chủ yếu phục vụ mở rộng đọc.",
  },
  {
    id: "q-perf-1",
    domain: "Kiến trúc hiệu năng cao",
    prompt: "Một hệ thống xử lý đơn hàng cần hấp thụ đột biến request và tránh mất việc khi worker tạm thời không khả dụng. Nên dùng gì?",
    options: [
      { id: "a", text: "Amazon SQS giữa thành phần nhận đơn và worker" },
      { id: "b", text: "Gửi request đồng bộ trực tiếp đến một EC2 instance" },
      { id: "c", text: "Lưu request trong bộ nhớ của load balancer" },
      { id: "d", text: "Tăng kích thước ổ đĩa của worker" },
    ],
    correctOptionId: "a",
    explanation: "SQS tách rời producer và consumer, lưu đệm thông điệp khi tải tăng hoặc worker gián đoạn.",
  },
  {
    id: "q-perf-2",
    domain: "Kiến trúc hiệu năng cao",
    prompt: "Một thông điệp lỗi bị nhận và xử lý thất bại liên tục. Cách nào cô lập thông điệp đó để điều tra?",
    options: [
      { id: "a", text: "Tắt encryption của queue" },
      { id: "b", text: "Tăng số lượng Availability Zone" },
      { id: "c", text: "Cấu hình dead-letter queue cùng redrive policy" },
      { id: "d", text: "Xóa visibility timeout" },
    ],
    correctOptionId: "c",
    explanation: "Dead-letter queue nhận các thông điệp vượt quá số lần nhận cho phép để xử lý và khắc phục riêng.",
  },
  {
    id: "q-sec-1",
    domain: "Thiết kế bảo mật",
    prompt: "CloudFront cần đọc nội dung từ S3 nhưng người dùng không được truy cập trực tiếp bucket. Cấu hình nào phù hợp?",
    options: [
      { id: "a", text: "Bật public access cho bucket và dùng URL khó đoán" },
      { id: "b", text: "Dùng Origin Access Control và bucket policy chỉ cho phép distribution truy cập" },
      { id: "c", text: "Lưu access key trong mã frontend" },
      { id: "d", text: "Tắt HTTPS tại CloudFront" },
    ],
    correctOptionId: "b",
    explanation: "Origin Access Control cho phép CloudFront ký request đến origin; bucket có thể giữ private với policy giới hạn.",
  },
  {
    id: "q-sec-2",
    domain: "Thiết kế bảo mật",
    prompt: "Ứng dụng cần đọc một secret từ AWS Secrets Manager. Nguyên tắc cấp quyền nào nên áp dụng?",
    options: [
      { id: "a", text: "Nhúng secret vào image container" },
      { id: "b", text: "Cấp quyền đọc mọi secret cho toàn bộ người dùng" },
      { id: "c", text: "Dùng IAM role cho workload với quyền đọc đúng secret cần thiết" },
      { id: "d", text: "Gửi secret trong query string" },
    ],
    correctOptionId: "c",
    explanation: "IAM role và quyền tối thiểu tránh nhúng credentials vào ứng dụng và giới hạn phạm vi truy cập.",
  },
  {
    id: "q-kinesis-1",
    domain: "Kiến trúc hiệu năng cao",
    origin: "lab-derived",
    prompt: "Một hệ thống cần phân phối sự kiện liên tục tới nhiều consumer và cho phép consumer đọc lại dữ liệu còn trong thời hạn lưu giữ. Lựa chọn nào phù hợp hơn hàng đợi xử lý từng message?",
    options: [
      { id: "a", text: "Amazon Kinesis Data Streams" },
      { id: "b", text: "Amazon SQS Standard với message bị xóa sau khi xử lý" },
      { id: "c", text: "Một cron job đọc file log mỗi 15 phút" },
      { id: "d", text: "Lưu toàn bộ sự kiện trong bộ nhớ của một EC2 instance" },
    ],
    correctOptionId: "a",
    explanation: "Kinesis Data Streams lưu các record trong stream theo retention period và hỗ trợ consumer đọc luồng độc lập; phù hợp với streaming và replay trong thời hạn lưu.",
  },
  {
    id: "q-kinesis-2",
    domain: "Thiết kế bảo mật",
    origin: "lab-derived",
    prompt: "Một ứng dụng chỉ gửi record vào stream; workload khác chỉ đọc record. Cách phân quyền nào giảm phạm vi ảnh hưởng nếu một credential bị lộ?",
    options: [
      { id: "a", text: "Dùng chung một IAM role có toàn bộ quyền Kinesis" },
      { id: "b", text: "Tách role producer chỉ ghi và role consumer chỉ đọc trên ARN stream cần thiết" },
      { id: "c", text: "Cấp kinesis:* trên mọi resource cho cả hai workload" },
      { id: "d", text: "Lưu access key dài hạn trong mã ứng dụng" },
    ],
    correctOptionId: "b",
    explanation: "Tách danh tính producer/consumer và giới hạn actions cùng resource giúp thực thi least privilege, giảm blast radius.",
  },
  {
    id: "q-kinesis-3",
    domain: "Kiến trúc hiệu năng cao",
    origin: "lab-derived",
    prompt: "Producer ghi vào stream Provisioned thường xuyên gặp lỗi vượt quá năng lực shard. Hướng xử lý nào phù hợp?",
    options: [
      { id: "a", text: "Bỏ retry để giảm số lần gọi" },
      { id: "b", text: "Tăng retention period để tăng throughput" },
      { id: "c", text: "Đánh giá partition key và tải; dùng retry có exponential backoff, rồi điều chỉnh shard/capacity" },
      { id: "d", text: "Chuyển mọi producer sang cùng một partition key" },
    ],
    correctOptionId: "c",
    explanation: "Lỗi throughput cần được xử lý bằng backoff và capacity phù hợp; partition key tập trung có thể tạo hot shard.",
  },
  {
    id: "q-kinesis-4",
    domain: "Kiến trúc có khả năng phục hồi",
    origin: "lab-derived",
    prompt: "Bạn muốn kiểm tra những record cũ nhất còn được lưu trong shard bằng iterator. Starting position nào thích hợp?",
    options: [
      { id: "a", text: "LATEST" },
      { id: "b", text: "AT_TIMESTAMP với thời điểm tương lai" },
      { id: "c", text: "TRIM_HORIZON" },
      { id: "d", text: "SHARD_END" },
    ],
    correctOptionId: "c",
    explanation: "TRIM_HORIZON bắt đầu từ record cũ nhất còn tồn tại trong shard; LATEST chỉ bắt đầu gần cuối luồng.",
  },
  {
    id: "q-kinesis-5",
    domain: "Kiến trúc hiệu năng cao",
    origin: "lab-derived",
    prompt: "Consumer đọc stream chậm dần và cần theo dõi độ trễ xử lý record. Metric nào hữu ích nhất để quan sát tuổi record chưa được consumer xử lý?",
    options: [
      { id: "a", text: "IteratorAgeMilliseconds" },
      { id: "b", text: "FreeStorageSpace của một EC2 bất kỳ" },
      { id: "c", text: "Số lượng bucket S3 trong account" },
      { id: "d", text: "Thời gian sống của IAM role" },
    ],
    correctOptionId: "a",
    explanation: "Iterator age phản ánh độ trễ giữa record trong stream và vị trí consumer đang đọc; xu hướng tăng liên tục cần điều tra năng lực consumer.",
  },
  {
    id: "q-kinesis-6",
    domain: "Kiến trúc tối ưu chi phí",
    origin: "lab-derived",
    prompt: "Sau khi hoàn tất một lab tạo stream Provisioned để thử nghiệm, hành động nào giúp tránh phát sinh chi phí ngoài ý muốn?",
    options: [
      { id: "a", text: "Giữ stream chạy để có thể dùng lại bất kỳ lúc nào" },
      { id: "b", text: "Xóa stream thử nghiệm và kiểm tra lại các tài nguyên liên quan sau khi lưu bằng chứng cần thiết" },
      { id: "c", text: "Tăng retention period lên mức dài nhất" },
      { id: "d", text: "Tạo thêm shard dự phòng rồi để nguyên" },
    ],
    correctOptionId: "b",
    explanation: "Tài nguyên Provisioned có thể phát sinh phí theo thời gian tồn tại; dọn dẹp sau lab và xác minh trạng thái là bước kiểm soát chi phí.",
  },
];

export function groupLabsByModule(labs: LearningLab[]): {
  trackId: string;
  trackName: string;
  moduleCode: string;
  moduleName: string;
  labs: LearningLab[];
}[] {
  const groups = new Map<string, {
    trackId: string;
    trackName: string;
    moduleCode: string;
    moduleName: string;
    labs: LearningLab[];
  }>();

  for (const lab of labs) {
    const key = `${lab.trackId}:${lab.moduleCode}`;
    const group = groups.get(key) ?? {
      trackId: lab.trackId,
      trackName: lab.trackName,
      moduleCode: lab.moduleCode,
      moduleName: lab.moduleName,
      labs: [],
    };
    group.labs.push(lab);
    groups.set(key, group);
  }

  return Array.from(groups.values());
}

export function getQuestionsForLab(labId: string): PracticeQuestion[] {
  const lab = saaLabs.find((item) => item.id === labId);
  if (!lab) return [];
  return saaQuestions.filter((question) => lab.relatedQuestionIds.includes(question.id));
}

export function getQuestionsForModule(moduleCode: string): PracticeQuestion[] {
  const moduleLabIds = new Set(saaLabs
    .filter((lab) => lab.moduleCode === moduleCode)
    .flatMap((lab) => lab.relatedQuestionIds));
  return saaQuestions.filter((question) => moduleLabIds.has(question.id));
}

export function scoreQuestions(
  questions: PracticeQuestion[],
  answers: Record<string, string>,
): { correct: number; total: number; percentage: number } {
  const correct = questions.filter((question) => answers[question.id] === question.correctOptionId).length;
  return {
    correct,
    total: questions.length,
    percentage: questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100),
  };
}
