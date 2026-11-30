---
title: "Huấn luyện, kiểm thử và chỉ số ML"
objective: "Chọn cách chia dữ liệu và chỉ số dựa trên hậu quả của lỗi."
durationMinutes: 25
order: 10
relatedLabIds: []
---

## Khái niệm chính

Dùng **train** để học, **validation** để chọn mô hình và siêu tham số, **test** để ước lượng kết quả cuối trên dữ liệu giữ riêng. Với dự báo, chia theo thời gian để dữ liệu tương lai không lọt vào lúc huấn luyện. Khi một khách có nhiều bản ghi, cân nhắc chia theo khách để tránh rò rỉ giữa các tập.

**Overfitting** xảy ra khi mô hình học quá sát dữ liệu train và giảm chất lượng trên dữ liệu mới. **Underfitting** khiến chất lượng thấp ngay cả trên train. Sau phát hành, theo dõi dữ liệu đầu vào, độ lệch giữa nhóm và chất lượng khi có nhãn thực tế.

Precision đo tỷ lệ đúng trong các dự đoán dương. Recall đo tỷ lệ dương thực tế được phát hiện. F1 cân bằng cả hai. Với hồi quy, MAE đo độ lệch tuyệt đối trung bình, còn RMSE nhạy hơn với lỗi lớn.

## Tình huống thực tế

Trong 10.000 giao dịch chỉ có 100 giao dịch gian lận, dự đoán tất cả là hợp lệ vẫn cho accuracy 99%. Đội vận hành cần xem recall của gian lận và precision để cân đối mức bỏ lọt với khối lượng cảnh báo phải điều tra.

## Tự kiểm tra

**Hỏi.** Nếu bỏ sót giao dịch gian lận rất tốn kém, chỉ số nào cần xem ưu tiên?

**Giải.** Recall của lớp gian lận. Sau đó xem precision để ước lượng khối lượng cảnh báo sai.

## Đọc thêm

- [Đề cương AIF-C01 của AWS, miền 1](https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html)
- Bộ slide *AWS Certified AI Practitioner* của Chetan Agrawal, trang 35–71 theo thứ tự trang PDF.
