# Domain Model

The core is organized around reusable catalog, learning, assessment, credential, and integration domains.

```mermaid
erDiagram
  USER ||--o{ USER_CERTIFICATION : enrolls
  VENDOR ||--o{ CERTIFICATION : issues
  CERTIFICATION ||--o{ EXAM_BLUEPRINT : versions
  EXAM_BLUEPRINT ||--o{ EXAM_DOMAIN : contains
  CERTIFICATION }o--o{ TOPIC : mapped_by
  TOPIC }o--o{ LAB : mapped_by
  TOPIC }o--o{ QUESTION : mapped_by
  LAB }o--o{ QUESTION : related_by
  EXAM_DOMAIN }o--o{ QUESTION : mapped_by
  USER ||--o{ EXAM_SESSION : attempts
  EXAM_SESSION ||--o{ EXAM_ANSWER : records
  USER ||--o{ CREDENTIAL : owns
  USER ||--o{ INTEGRATION_CONNECTION : authorizes
```

Provider names, exam codes, scoring strategies, vendors, and certification levels remain data values rather than shared source-code enums.
