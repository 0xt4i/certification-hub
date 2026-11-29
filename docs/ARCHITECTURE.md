# Architecture

## Model
A modular monolith built with Next.js App Router and PostgreSQL. Feature modules own their domain behavior; provider-specific code is isolated in integration modules.

```mermaid
flowchart LR
  UI[Next.js UI] --> API[Route Handlers]
  API --> CORE[Certification Core]
  CORE --> DB[(PostgreSQL)]
  CORE --> REGISTRY[Integration Registry]
  CORE --> AI[AI Provider Gateway]
  REGISTRY --> AWS[AWS Adapter]
  REGISTRY --> LOCAL[Local Adapter]
  AI --> PROVIDERS[Configurable AI Providers]
```

## Boundaries
- Certification vendors and integration providers are separate entities.
- Exam blueprints and snapshots are versioned; historical attempts remain immutable.
- Provider adapters implement capability interfaces and never leak credentials.
- Assessment types without an implemented renderer/evaluator are unsupported.
- Content relationships carry relevance, depth, source, confidence, and review status.
