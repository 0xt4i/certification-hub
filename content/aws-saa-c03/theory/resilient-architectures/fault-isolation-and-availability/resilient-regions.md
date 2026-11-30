---
title: Region, Availability Zone và fault isolation
durationMinutes: 25
objective: Chọn phạm vi triển khai và cô lập lỗi theo yêu cầu.
relatedLabIds:
  - multi-az-web
order: 10
---

## Chọn phạm vi lỗi trước

Triển khai multi-AZ để chịu được mất một Availability Zone trong Region. Nếu mục tiêu bao gồm mất cả Region, thiết kế cơ chế sao chép, chuyển hướng lưu lượng và khôi phục ở Region khác. Xét nơi lưu dữ liệu, mức độ độc lập và chi phí vận hành.

Khi đánh giá toàn bộ kiến trúc, dùng sáu trụ cột Well-Architected: vận hành xuất sắc, bảo mật, độ tin cậy, hiệu năng, tối ưu chi phí và tính bền vững. Trong mô hình trách nhiệm chia sẻ, AWS vận hành hạ tầng nền, còn phần khách hàng phụ trách thay đổi theo dịch vụ. Ví dụ, đội dùng EC2 chịu trách nhiệm vá hệ điều hành của instance.

## Tình huống thiết kế

Hệ thống đăng ký cần hoạt động khi một AZ gặp sự cố, nhưng có thể khôi phục từ bản sao khi mất Region. Phân bổ compute qua nhiều AZ, dùng database phù hợp và duy trì bản sao phục hồi ở Region dự phòng.

## Tự kiểm tra

Hai subnet private trong cùng một AZ chưa tạo được khả năng chịu mất AZ. Kiểm tra AZ của từng subnet trước khi đánh giá sơ đồ.

## Đọc thêm

- [vntechies · A-nen-tang-kien-truc.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/A-nen-tang-kien-truc.md)
- [vntechies · P-architecture-diagrams.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/P-architecture-diagrams.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/regions.html)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
