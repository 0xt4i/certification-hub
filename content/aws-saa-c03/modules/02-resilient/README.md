---
id: resilient-architectures
title: Thiết kế kiến trúc có khả năng phục hồi
description: Tách thành phần xử lý đơn hàng bằng hàng đợi và kiểm tra hành vi khi một thành phần gặp lỗi.
order: 2
theoryUrl: https://preporato.com/courses/solutions-architect-associate
---

## Mục tiêu thực hành

Theo dõi message từ API qua worker và DLQ. Ghi thời gian phục hồi, khóa idempotency và trạng thái khi retry.
