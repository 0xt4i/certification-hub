---
id: "s3-scratch-lifecycle"
moduleId: "cost-optimized-architectures"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 25
order: 10
mode: "sandbox"
awsServices: ["Amazon S3","AWS CLI"]
title: "Giới hạn vòng đời dữ liệu thử trên S3"
description: "Áp dụng lifecycle cho prefix scratch và kiểm tra dữ liệu báo cáo nằm ngoài phạm vi quy tắc."
---

## Chuẩn bị

Tạo một bucket riêng cho lab với Block Public Access và dữ liệu tổng hợp. Tải một file vào `scratch/sample.json` và một file vào `retained/report.json`. Chỉ dùng bucket mới của lab vì lệnh cấu hình thay thế toàn bộ lifecycle hiện có.

## Triển khai

Lưu cấu hình dưới đây thành `lifecycle.json`.

```json
{
  "Rules": [
    {
      "ID": "expire-lab-scratch",
      "Status": "Enabled",
      "Filter": { "Prefix": "scratch/" },
      "Expiration": { "Days": 7 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 3 }
    }
  ]
}
```

Thay `LAB_BUCKET` bằng tên bucket tạo cho bài và xác nhận danh tính.

```bash
aws sts get-caller-identity --profile saa-sandbox
aws s3api put-bucket-lifecycle-configuration --bucket LAB_BUCKET \
  --lifecycle-configuration file://lifecycle.json --profile saa-sandbox
aws s3api get-bucket-lifecycle-configuration --bucket LAB_BUCKET --profile saa-sandbox
```

## Xác nhận

Đối chiếu response. Filter phải là `scratch/`, thời hạn là 7 ngày và thời hạn hủy multipart upload chưa hoàn tất là 3 ngày. Đối chiếu hai object key với filter và lưu bảng dự kiến. Lifecycle xử lý theo lịch của S3 nên bước này kiểm tra cấu hình và phạm vi.

## Xử lý lỗi

Nếu không thấy rule, kiểm tra Region, bucket và danh tính quản trị sandbox. Khi gặp lỗi cú pháp, kiểm tra tên thuộc tính và cấu trúc `Rules`.

## Dọn dẹp

Gỡ cấu hình bằng `aws s3api delete-bucket-lifecycle --bucket LAB_BUCKET --profile saa-sandbox`. Làm trống và xóa bucket riêng của bài. Nếu tích hợp tiếp, lưu file JSON và bằng chứng đã lược thông tin nhạy cảm.

[Tài liệu lọc lifecycle của AWS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-filters.html)
