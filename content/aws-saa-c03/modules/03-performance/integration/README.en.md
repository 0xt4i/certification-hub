---
title: "High-Performance Enterprise Data Platform"
description: "Connect ingestion evidence to a partitioned booking dataset and measure the query improvement."
---

## Inputs

Use valid traces from the [resilience integration](../../02-resilient/integration/README.en.md), the [Kinesis lab](../labs/kinesis-streaming/README.en.md), and the [partitioning benchmark](../labs/partitioned-bookings/README.en.md).

## Implementation

1. Normalize rows to an event ID, UTC date and sample booking value. Keep a manifest with row count, schema version and partition key.
2. Build a date-partitioned dataset. Query the same fixtures and date range for both the baseline and filtered run.
3. Record received events, valid rows, failures, and removed duplicates. Compare bytes read and elapsed time. Mark a local run as simulated.
4. Record an ADR explaining the partition key and how the design would handle a high-volume date.

## Validation

- [ ] Daily booking totals match for both read paths.
- [ ] The filtered report reads the expected partitions.
- [ ] Measurements include environment, units and sample size.

## Troubleshooting

If row counts differ, check time zone, partition key, and duplicate handling. Check the source event trace before rerunning the report.

## Cleanup

Save the manifest and measurements. Remove sample data and streams you created according to their owning labs.
