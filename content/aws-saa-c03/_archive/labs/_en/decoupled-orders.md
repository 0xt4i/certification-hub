---
domain: "High-performing architectures"
title: "Decouple order processing"
objective: "Design a queue to absorb traffic spikes and retry messages safely."
duration: "25 min"
scenario: "Orders spike during a promotion. The checkout system must retain every order."
steps:
  - "Place Amazon SQS between the order API and the processing worker."
  - "Set a visibility timeout longer than normal processing time."
  - "Add a dead-letter queue for consistently failing messages."
  - "Explain how workers scale based on the message backlog."
---

## Verify the result

With the main queue and dead-letter queue in the diagram, simulate an order that repeatedly fails. Track how many times the worker receives it and identify when it reaches the dead-letter queue.
