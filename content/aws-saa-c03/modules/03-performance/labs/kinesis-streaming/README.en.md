---
title: Lab 001 — Kinesis Data Streams, IAM and data observability
description: Design a near-real-time event stream, separate producer and consumer permissions, and verify stream activity.
costNote: Charges depend on the stream's capacity mode and lifetime. Plan to remove the stream after the lab.
---

## Scenario

An e-commerce platform collects order events for operational dashboards and analytics.

## Implementation

1. Sketch the stream, partition key and retention period for the consumer.
2. Separate producer write permissions from consumer read permissions using least privilege.
3. Send synthetic data and confirm that a consumer can read the record using your test tool.
4. Review metrics for incoming traffic, read volume and processing lag.
5. Evaluate capacity options, replay, cost and cleanup.

## Validation

Use a dedicated lab stream. Send three synthetic records with the producer profile. Send two with the same partition key and the third with a different key. Read using the consumer profile and retain redacted shard IDs and sequence numbers.

- [ ] The consumer reads the test records.
- [ ] The consumer role is denied when it tries to write, as intended by the permissions design.
- [ ] Received and sent counts match. Keep send and read timestamps to assess latency.

## Troubleshooting

Check the stream is active and the Region and role are correct. If traffic concentrates on one shard, compare partition keys and reevaluate the chosen key.

## Cleanup

Stop producers and consumers first. Remove streams, roles and policies created for the lab. Keep fixtures and measurements for integration.
