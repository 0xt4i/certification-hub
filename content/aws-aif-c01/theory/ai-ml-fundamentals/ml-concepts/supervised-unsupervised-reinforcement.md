---
title: "Học có giám sát, không giám sát và tăng cường"
objective: "Ghép dữ liệu có sẵn và mục tiêu kinh doanh với cách học phù hợp."
durationMinutes: 25
order: 20
relatedLabIds: []
---

## Khái niệm chính

| Cách học | Dữ liệu hoặc tín hiệu | Tác vụ tiêu biểu |
| --- | --- | --- |
| Supervised | Ví dụ có nhãn đúng | Phân loại thư rác hoặc hồi quy doanh thu |
| Unsupervised | Dữ liệu chưa gắn nhãn | Phân cụm khách hàng hoặc giảm chiều dữ liệu |
| Reinforcement | Phần thưởng từ tương tác với môi trường | Học chính sách chọn hành động theo thời gian |

Trong học có giám sát, **classification** trả nhóm rời rạc, còn **regression** trả giá trị số liên tục. Với phân cụm, số và ý nghĩa các nhóm cần được kiểm tra với mục tiêu nghiệp vụ. Reinforcement learning tối ưu phần thưởng về lâu dài nên tín hiệu thưởng phải phản ánh đúng hành vi mong muốn.

## Tình huống thực tế

Cửa hàng muốn chia nhóm người mua nhưng chưa định nghĩa hạng khách hàng. Dùng phân cụm, sau đó xem hành vi và đặt tên nhóm. Nếu đã có nhãn khách rời bỏ, dùng học có giám sát để dự đoán nguy cơ.

## Tự kiểm tra

**Hỏi.** Dự báo số kiện hàng ngày mai và phân loại kiện có giao trễ dùng hai đầu ra nào?

**Giải.** Dự báo số kiện là dự đoán số lượng. Giao trễ hoặc đúng hạn là nhãn phân loại.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 1](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 23–35, 72–79 theo thứ tự trang PDF.
