---
title: Decouple order processing
description: Design a queue to absorb traffic spikes and retry messages safely.
---

## Scenario

Orders spike during a promotion. The checkout system must retain every order.

## Implementation

1. Place Amazon SQS between the order API and the processing worker.
2. Set a visibility timeout longer than normal processing time.
3. Add a dead-letter queue for consistently failing messages.
4. Explain how workers scale based on the message backlog.

## Verify the result

With the main queue and dead-letter queue in the diagram, simulate an order that repeatedly fails. Track how many times the worker receives it and identify when it reaches the dead-letter queue.

## Troubleshooting

If the simulation charges twice for one order, compare its ID on the first receive and retry. Record where the idempotency key is committed. If a failing message never reaches the DLQ, compare its receive count with the redrive threshold.

## Cleanup

Save a trace containing the ID, receives, outcome and DLQ state. For a sandbox run, remove the source queue and DLQ created for the lab after collecting results.
