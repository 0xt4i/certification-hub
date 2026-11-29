export type PracticeQuestion = {
  id: string;
  domain: string;
  origin?: "original" | "lab-derived";
  prompt: string;
  options: { id: string; text: string; explanation?: string }[];
  correctOptionId: string;
  correctOptionIds?: string[];
  collection?: string;
  explanation: string;
  explanationImages?: string[];
  duplicateOf?: string;
  summary?: string;
};

export type QuizAnswers = Record<string, string | string[]>;

export function correctOptions(question: PracticeQuestion): string[] {
  return question.correctOptionIds ?? [question.correctOptionId];
}

export function answerOptions(answer?: QuizAnswers[string]): string[] {
  return Array.isArray(answer) ? answer : answer ? [answer] : [];
}

export function isAnswerCorrect(question: PracticeQuestion, answer?: QuizAnswers[string]): boolean {
  const correct = correctOptions(question);
  const selected = new Set(answerOptions(answer));
  return selected.size === correct.length && correct.every((id) => selected.has(id));
}

export function isQuestionAnswered(question: PracticeQuestion, answer?: QuizAnswers[string]): boolean {
  return answerOptions(answer).length === correctOptions(question).length;
}

export function toggleQuestionAnswer(current: QuizAnswers, question: PracticeQuestion, optionId: string, deselectSingle = false): QuizAnswers {
  const next = { ...current };
  if (correctOptions(question).length === 1) {
    if (deselectSingle && current[question.id] === optionId) delete next[question.id];
    else next[question.id] = optionId;
    return next;
  }
  const selected = answerOptions(current[question.id]);
  const updated = selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId];
  if (updated.length) next[question.id] = updated;
  else delete next[question.id];
  return next;
}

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
    relatedQuestionIds: [],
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
    relatedQuestionIds: [],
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
    relatedQuestionIds: [],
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
    relatedQuestionIds: [],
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

export function scoreQuestions(
  questions: PracticeQuestion[],
  answers: QuizAnswers,
): { correct: number; total: number; percentage: number } {
  const correct = questions.filter((question) => isAnswerCorrect(question, answers[question.id])).length;
  return {
    correct,
    total: questions.length,
    percentage: questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100),
  };
}
