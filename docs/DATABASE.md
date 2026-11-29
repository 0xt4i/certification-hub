# Database

PostgreSQL is the system of record. Prisma manages migrations and typed access.

- Every user-owned row is keyed by `userId` or reachable through a user-owned aggregate.
- Foreign keys use appropriate cascade or restrict policies.
- Unique constraints protect slugs and enrollment/relationship pairs.
- Historical attempts contain immutable blueprint and question snapshots.
- Provider configuration and credentials are stored separately.
- Secrets are encrypted at rest and never returned to client components or AI providers.
