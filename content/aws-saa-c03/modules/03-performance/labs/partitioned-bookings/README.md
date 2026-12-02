---
id: "partitioned-bookings"
moduleId: "high-performing-architectures"
type: "hands-on"
difficulty: "intermediate"
estimatedMinutes: 30
mode: "simulation"
order: 20
awsServices: ["Amazon S3","Amazon Athena"]
title: "Giảm lượng dữ liệu quét theo phân vùng"
description: "So sánh số byte cần đọc khi quét toàn bộ dữ liệu và khi chọn một phân vùng ngày, bằng fixture cục bộ."
---

## Tình huống

Báo cáo chỉ cần giao dịch trong một ngày nhưng đang đọc cả tháng. Mô phỏng việc chọn phân vùng bằng filesystem để đo lượng byte được đọc.

## Triển khai

Trong thư mục trống, lưu script sau thành `partition.py` và chạy `python partition.py`.

```python
import json
from pathlib import Path

root = Path("booking-fixture")
for day in ("2026-01-01", "2026-01-02", "2026-01-03"):
    folder = root / f"dt={day}"
    folder.mkdir(parents=True, exist_ok=True)
    rows = [{"date": day, "booking": f"demo-{n}"} for n in range(50)]
    (folder / "bookings.json").write_text(json.dumps(rows), encoding="utf-8")

def scan(paths, day):
    total = 0
    matches = 0
    for path in paths:
        payload = path.read_bytes()
        total += len(payload)
        matches += sum(row["date"] == day for row in json.loads(payload))
    return total, matches

day = "2026-01-02"
baseline = scan(root.glob("dt=*/bookings.json"), day)
filtered = scan((root / f"dt={day}").glob("bookings.json"), day)
assert baseline[1] == filtered[1] == 50
assert filtered[0] < baseline[0]
print({"baseline": baseline, "partitioned": filtered})
```

## Xác nhận

Hai đường đọc phải cho cùng số giao dịch trong ngày. Đường có bộ lọc chỉ đọc một file nên có ít byte hơn. Ghi số byte, số file và điều kiện kiểm thử. Liên hệ với cách tổ chức prefix S3 và cột phân vùng trong Athena.

> [!NOTE]
> Số liệu ở đây đến từ file cục bộ. Khi chạy Athena, lấy `DataScannedInBytes` để đối chiếu trong môi trường AWS.

## Xử lý lỗi

Nếu kết quả khác nhau, kiểm tra logic lọc ngày ở baseline và tên thư mục phân vùng.

## Dọn dẹp

Xóa thư mục `booking-fixture` do script tạo trong thư mục thử nghiệm.
