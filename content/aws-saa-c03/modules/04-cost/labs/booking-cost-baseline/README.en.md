---
title: "Estimate booking platform costs"
description: "Compare a baseline and optimized design using the same traffic and Region."
---

## Assumptions

Use one month, one Region, and synthetic usage. Start with 100 GB of storage, 100,000 writes, 300,000 reads, and ten queries per day. Record expected transfer volumes and paths.

## Build the estimate

Use [AWS Pricing Calculator](https://calculator.aws/) for rates and record the date, Region, and currency. A spreadsheet is sufficient.

| Item | Calculation | Unit |
| --- | --- | --- |
| S3 storage | average size × rate | GB-month |
| S3 requests | write and read requests per billing unit × rate | requests |
| Athena | converted bytes scanned × rate | TB scanned |
| Data transfer | transfer volume on each path × path rate | GB |

Make baseline and optimized columns. Use the [partitioning lab](../../../03-performance/labs/partitioned-bookings/README.en.md) to estimate the reduction in scan volume. Apply that ratio to the **estimate** and document the assumption. Compare holding storage constant with doubling the query count.

## Validation

- [ ] Both estimates use the same Region and traffic.
- [ ] Each rate has a unit and recorded date.
- [ ] There is an alert threshold and owner. Record an AWS Budgets proposal.

## Troubleshooting

Check GB and TB conversions, rates per 1,000 requests, and transfer charges per path. Separate fixed costs from usage costs.

## Cleanup

Save the rate source, worksheet and architecture decision record. This exercise uses only a spreadsheet.
