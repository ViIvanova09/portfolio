# Portfolio Database Schema

This diagram shows the tables created in `server/sqlite.js` and the relationship between projects and their technologies.

```mermaid
erDiagram
    PROFILE {
        INTEGER id PK
        TEXT name
        TEXT role
        TEXT bio
    }

    SKILLS {
        INTEGER id PK
        TEXT name UK
    }

    PROJECTS {
        INTEGER id PK
        TEXT title
        TEXT description
        TEXT image_url
        TEXT github_url UK
    }

    PROJECT_TECHNOLOGIES {
        INTEGER id PK
        INTEGER project_id FK
        TEXT name
    }

    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : has
```

## Relationship

- One project can have zero or many project technologies.
- Every project technology belongs to exactly one project through `project_id`.
- Deleting a project also deletes its related technologies because the foreign key uses `ON DELETE CASCADE`.
- `profile` and `skills` are independent tables, so they do not have relationship lines.

## Key

- `PK` means primary key.
- `FK` means foreign key.
- `UK` means unique key.
