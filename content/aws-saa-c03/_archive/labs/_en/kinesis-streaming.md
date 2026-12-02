---
domain: "High-performing architectures"
title: "Lab 001 — Kinesis Data Streams, IAM and data observability"
objective: "Design a near-real-time event stream, separate producer and consumer permissions, and verify stream activity."
duration: "45 min"
scenario: "An e-commerce platform collects order events for operational dashboards and analytics."
costNote: "Charges depend on the stream's capacity mode and lifetime. Plan to remove the stream after the lab."
steps:
  - "Sketch the stream, partition key and retention period for the consumer."
  - "Separate producer write permissions from consumer read permissions using least privilege."
  - "Send synthetic data and confirm that a consumer can read the record using your test tool."
  - "Review metrics for incoming traffic, read volume and processing lag."
  - "Evaluate capacity options, replay, cost and cleanup."
---
