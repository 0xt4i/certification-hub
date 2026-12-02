---
title: "Enterprise Multi-Account Data Platform on AWS"
description: "Integrate the four modules into a deployment portfolio with security, recovery, performance, and cost checks."
---

## Business scenario

A travel business needs booking, payment and operations data for reporting. The application team produces events. The data team grants scoped reads. Operations needs replay and a predictable cost model. Use synthetic data in the sandbox.

## Final architecture

![Booking platform architecture](assets/booking-architecture.png "Booking flow through the application and data accounts.")

The target uses application and data accounts. An MVP may run in one sandbox with the cross-account branch recorded as a design. Label each test with its actual environment.

## Subsystems and inventory

| Subsystem | Resource or record | Owner |
| --- | --- | --- |
| Identity and accounts | IAM role, trust policy, redacted STS session ARN | Security |
| Connectivity | VPC, two subnets, route tables and access paths | Networking |
| Data governance | Private prefixes, encryption, access and retention | Data |
| Event ingestion | API or fixture, queue, worker, DLQ and event ID | Applications |
| Storage | Landing and curated zones in S3 or local fixtures | Data |
| Analytics | Partition manifest, queries and report results | Analytics |
| Recovery and performance | Runbook, replay trace, timings and scan volume | Operations |
| Cost | Worksheet, lifecycle policy and alert threshold | Operations |

Record the logical ID, Region, owning lab, creation date, status and cleanup order for each AWS resource. For a simulation, record the fixture and its location.

## Dependency graph

```mermaid
flowchart TD
  IAM["IAM + STS + VPC"] --> Security["Security integration"]
  Security --> Resilience["Resilience integration"]
  Queue["Queue + Multi-AZ"] --> Resilience
  Resilience --> Data["Data integration"]
  Data --> Cost["Cost integration"]
  Security --> Capstone
  Resilience --> Capstone
  Data --> Capstone
  Cost --> Capstone
```

## Deployment

1. Complete the [security foundation](../modules/01-secure/integration/README.en.md). Verify the sandbox profile, scope reads, and save the route tables. For two accounts, complete the cross-account branch before reading the dataset.
2. Run the [resilience exercise](../modules/02-resilient/integration/README.en.md). Send three bookings with known IDs, dead-letter the failing fixture and replay it. Save output and trace.
3. Follow the [data integration](../modules/03-performance/integration/README.en.md) to produce the dataset and compare scan volume. Keep the manifest and sample query.
4. Complete [cost optimization](../modules/04-cost/integration/README.en.md). Compare lifecycle scope with replay requirements and calculate the estimated cost difference.

## Validation

- [ ] The trace connects each event ID to the dataset and report.
- [ ] Duplicate delivery and replay produce one final record per event ID.
- [ ] RPO and RTO targets have measurements or labeled assumptions.
- [ ] AWS sandbox and simulated results have explicit labels.

## Performance tests

Use identical fixtures for the baseline and partition-filtered query. Record files, rows, scanned bytes and duration. Double the number of events and record throughput, backlog and bottleneck symptoms.

## Security tests

Verify that the role reads only the intended prefixes, direct bucket access is denied where expected, and both subnet route tables apply the intended scope. Redact resource identifiers in shared evidence.

## Cost analysis

Compare baseline, optimized and doubled-load estimates in one Region. Record rates, lookup dates, query cost and runtime, and review cleanup order and budget thresholds.

## Portfolio deliverables

- Architecture and dependency diagrams.
- Inventory, cost worksheet and one ADR.
- A booking trace, a failure trace and a replay trace.
- An IAM Allow/Deny matrix, performance measurements and cleanup runbook.

## Cleanup

Save reports first. Stop ingestion, then remove workers and queues created for the lab. Clean up sample data, lab-created access rules, IAM roles, and networking in owning lab order. Record deletion times and retained resources.
