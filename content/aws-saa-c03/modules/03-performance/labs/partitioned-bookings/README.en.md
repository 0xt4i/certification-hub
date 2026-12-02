---
title: "Reduce scanned data with date partitions"
description: "Use local fixtures to compare bytes read by a full scan with a single-date partition scan."
---

## Scenario

Reporting needs one day of bookings, but it currently scans a month. Model partition selection with local files and count the bytes each path reads.

## Implementation

In an empty directory, save this code as `partition.py` and run `python partition.py`.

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

## Validation

Both methods must return the same number of bookings for the day. Partition selection reads one file and fewer bytes. Record bytes, file count, and test conditions. Relate the layout to S3 prefixes and Athena partition columns.

> [!NOTE]
> These numbers come from local fixtures. For an Athena run, compare its `DataScannedInBytes` metric.

## Troubleshooting

If the totals differ, check the baseline date filter and partition directory names.

## Cleanup

Remove only the `booking-fixture` directory created in your test directory.
