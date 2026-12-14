# Database-Backed Education Section Design

## Intent

Add a separate **Education** section after Projects. It will show university education and courses from SQLite, while reusing the existing `skills` table through a many-to-many relationship. The feature is also a learning exercise in junction tables, SQL joins, grouping flat rows into nested JSON, and rendering nested arrays in React.

## Goals

- Display university education and courses in one reusable section.
- Keep the education content in SQLite and expose it through Express.
- Reuse existing skill rows instead of duplicating skill names.
- Teach a many-to-many relationship through an `education_skills` junction table.
- Return each education entry with a nested `skills` array.
- Build the feature in small guided steps, explaining each SQL, Node.js, Express, TypeScript, React, and CSS concept.

## Non-Goals

- Editing education records from the browser.
- Adding authentication or an admin interface.
- Creating a separate skills list for education.
- Adding filters, search, or sorting controls.
- Inventing education details that are not present in Viktoria's CV or confirmed by her.

## Constraints

- Continue using Node.js, Express, built-in `node:sqlite`, React, TypeScript, and Vite.
- Keep the existing `/api` Vite proxy.
- Preserve the current standalone Skills section.
- Render Education after Projects.
- Use `start_date` and `end_date`, not SQL keyword-like names such as `from` and `to`.
- Allow `description`, `end_date`, and `qualification` to be `NULL`.
- A missing `end_date` is displayed as `Present`.
- Accept `YYYY` when only a year is known and `YYYY-MM` when a month is known.

## Approaches Considered

### No relationship

Education and Skills would remain completely separate. This is easiest, but an education card could not show the skills learned there.

### One-to-many

Each skill would belong to one education entry. This is simpler than a junction table, but it is incorrect for reusable skills such as JavaScript or Git that may be learned through several education entries.

### Many-to-many with a junction table — selected

Keep the existing `skills` table, add an `education` table, and connect them through `education_skills`. One education can have many skills, and one skill can be connected to many education entries without duplicating its name.

## Data Model

### `education`

- `id INTEGER PRIMARY KEY`
- `education_type TEXT NOT NULL`
- `name TEXT NOT NULL`
- `institution TEXT NOT NULL`
- `description TEXT`
- `start_date TEXT NOT NULL`
- `end_date TEXT`
- `qualification TEXT`

`education_type` distinguishes entries such as `University` and `Course`. Dates use `YYYY` or `YYYY-MM` text, depending on the precision available in the CV. `description` remains `NULL` until Viktoria chooses to write one. `qualification` contains `Bachelor's degree` for the university entry and remains `NULL` for the courses for now.

### Existing `skills`

- `id INTEGER PRIMARY KEY`
- `name TEXT NOT NULL UNIQUE`

The feature reuses these rows. It does not store another copy of a skill name in `education` or `education_skills`.

### `education_skills`

- `education_id INTEGER NOT NULL`
- `skill_id INTEGER NOT NULL`
- `PRIMARY KEY (education_id, skill_id)`
- `FOREIGN KEY (education_id) REFERENCES education(id) ON DELETE CASCADE`
- `FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE`

The composite primary key prevents the same skill from being connected to the same education twice. SQLite foreign-key enforcement remains enabled with `PRAGMA foreign_keys = ON`.

```mermaid
erDiagram
    EDUCATION ||--o{ EDUCATION_SKILLS : has
    SKILLS ||--o{ EDUCATION_SKILLS : appears_in

    EDUCATION {
        INTEGER id PK
        TEXT education_type
        TEXT name
        TEXT institution
        TEXT description
        TEXT start_date
        TEXT end_date
        TEXT qualification
    }

    SKILLS {
        INTEGER id PK
        TEXT name UK
    }

    EDUCATION_SKILLS {
        INTEGER education_id PK, FK
        INTEGER skill_id PK, FK
    }
```

Conceptually, Education and Skills are many-to-many. In the physical database, the junction table creates two one-to-many relationships:

```text
education 1 -> many education_skills rows
skills    1 -> many education_skills rows
```

## Seed Data

Use the following confirmed entries:

1. University of National and World Economy
   - Type: `University`
   - Name: `Intellectual Property and Business`
   - Dates: `2015` to `2019`
   - Qualification: `Bachelor's degree`
   - Description: `NULL`
   - Related technical skills: none
2. JavaScript Advanced — SoftUni — `2025-09` to `2025-11`
   - Related skills: JavaScript
3. JavaScript Advanced with React — Progress — `2023-10` to `2024-01`
   - Related skills: JavaScript, React
4. JavaScript for Beginners – Basic — Progress — `2023-04` to `2023-05`
   - Related skills: JavaScript
5. Fundamentals with JavaScript — SoftUni — `2020-04` to `2020-08`
   - Related skills: JavaScript
6. Programming Basics with JavaScript — SoftUni — `2020-02` to `2020-03`
   - Related skills: JavaScript
7. Web Development with HTML, CSS, JS, Photoshop — Soft Academy — `2019-10` to `2019-12`
   - Related skills: HTML, CSS, JavaScript

All course qualifications and descriptions remain `NULL` for now. Secondary school and IELTS preparation are intentionally excluded to keep the portfolio focused on higher education and technical learning.

Stable education IDs and conflict-safe inserts will make repeated setup runs idempotent. Skill connections will select existing skill IDs by name rather than assuming that a skill has a particular ID. A missing skill will not be added silently because adding it would also change the standalone Skills section.

## API Design

Express will add:

```text
GET /education
```

The Vite frontend will request:

```text
GET /api/education
```

The SQL query will join `education`, `education_skills`, and `skills`. A `LEFT JOIN` keeps education entries that have no connected skills. The flat SQL rows will be grouped into one object per education entry:

```json
[
  {
    "id": 1,
    "educationType": "University",
    "name": "Software Engineering",
    "institution": "Example University",
    "description": "Example description",
    "startDate": "2021-09",
    "endDate": "2025-06",
    "qualification": "Bachelor's degree",
    "skills": [
      { "id": 3, "name": "JavaScript" },
      { "id": 4, "name": "TypeScript" }
    ]
  }
]
```

The example values illustrate the response shape only; they are not portfolio content to seed.

The row-grouping behavior will live in a small data module and have focused Node.js tests, following the Projects pattern. Express will call that module and return its result as JSON.

## React Design

Create `src/Education.tsx` and `src/Education.css`.

`Education.tsx` will:

- Define an education type containing a nested skill type.
- Fetch `/api/education` once when the component mounts.
- Show clear loading, error, and empty states.
- Map over the education array to render one semantic article per entry.
- Map over `education.skills` inside each article.
- Display `Present` when `endDate` is `null`.
- Omit the qualification element when `qualification` is `null`.
- Omit the description element when `description` is `null`.

`App.tsx` will render `<Education />` after `<Projects />`.

## Visual Design

Use a focused one-column card layout consistent with the existing purple portfolio theme. Each card displays:

1. Education type
2. Name
3. Institution
4. Date range
5. Qualification when present
6. Description when present
7. Related skills as reusable purple tags

The layout stays readable on narrow screens, and skill tags wrap rather than overflow.

## Error and Empty States

- Loading: `Loading education...`
- Request failure: `Failed to load education section`
- Empty response: render the Education heading and `Education coming soon.`
- An education entry with no related skills renders an empty skill list without failing.

## Verification

- Run database setup twice and confirm there are no duplicate education rows or junction rows.
- Confirm invalid foreign-key links are rejected.
- Query the three tables and inspect their relationships.
- Test grouping for multiple skills, no skills, multiple education entries, and an empty result.
- Confirm `/education` returns nested JSON directly through Express.
- Confirm `/api/education` returns the same JSON through Vite.
- Verify loading, error, empty, completed-date, and `Present` states in React.
- Verify qualification is hidden when it is `null`.
- Verify description is hidden when it is `null`.
- Confirm desktop and narrow mobile layouts do not overflow.
- Run lint, Node tests, and the production build.

## Builder Calls

- Keep `education_type` as text so the two categories remain easy to understand while learning; validate the allowed values in seed/application code rather than adding a more advanced lookup table.
- Use a composite primary key for `education_skills`; a separate junction-table ID is unnecessary.
- Keep dates as ISO-like text because SQLite has no dedicated date type. Accept `YYYY` for university dates and `YYYY-MM` for course dates without inventing unknown months.
- Keep database reads outside the Express route in a small education data module so grouping can be tested independently.
- Follow the existing BEM-like CSS class naming pattern with an `education` block and double-underscore elements.
- Return education entries in reverse chronological order and nested skills in stable skill-ID order.
- Format stored dates for people in React, for example `2025-09` as `Sep 2025` and `2015` as `2015`.
