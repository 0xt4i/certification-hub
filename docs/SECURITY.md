# Security

- Authenticate every mutation and sensitive read.
- Verify user ownership at the domain boundary.
- Use Zod for external and form input validation.
- Sanitize rendered Markdown.
- Store secrets separately with encryption.
- Never send credentials or secret account data to AI providers.
- Apply rate limits and audit sensitive operations.
- Mock external APIs in tests.
