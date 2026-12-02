---
title: "Resilient Event-Driven Enterprise Workloads"
description: "Exercise booking retries, dead-lettering and replay, then integrate the flow with a Multi-AZ design."
---

## Architecture

Bookings flow from the API through a queue and worker to landing storage. Use the [queue lab](../labs/decoupled-orders/README.en.md) for retries and the [Multi-AZ lab](../labs/multi-az-web/README.en.md) to locate the impact of a zone failure. Use the access boundaries from the [security foundation](../../01-secure/integration/README.en.md).

## Exercise

1. Make three sample events with the same schema and distinct IDs. Use a valid event, an event delivered twice, and a failing event that can be repaired.
2. Process using the stable event ID. Record receive count, timestamp, and final outcome for each event. Send failures to the DLQ after the chosen receive threshold.
3. Repair the failed fixture and replay it with the same ID. Simulate a worker stopping after writing but before acknowledging the message. Run it again and verify a single output record.
4. Mark the impact of a subnet outage on the Multi-AZ diagram. Record assumptions for components managed by AWS.

## Validation

- [ ] A duplicate delivery produces no duplicate record.
- [ ] The invalid event reaches the DLQ and has a replay trace.
- [ ] The run records the outage start, recovery time, and final event counts.

## Troubleshooting

If replay duplicates data, inspect the write trace and the acknowledgment order. If a failure never reaches the DLQ, inspect the receive count and visibility timeout.

## Cleanup

Save traces and fixtures for data integration. If you created test queues, remove only those queues after collecting evidence.
