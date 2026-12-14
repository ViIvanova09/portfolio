# Database-Backed Education Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a responsive Education section whose university and course data travels from SQLite through Express to React and reuses the existing Skills data through a many-to-many relationship.

**Architecture:** Add `education` and `education_skills` tables beside the existing `skills` table. A focused data module will join the three tables and group flat SQL rows into education objects with nested `skills` arrays; Express will expose those objects and React will render them as cards.

**Tech Stack:** SQLite through built-in `node:sqlite`, Node.js test runner, Express 5, React 19, TypeScript, Vite, CSS

**Spec:** `docs/superpowers/specs/2026-12-14-database-education-section-design.md`

## Global Constraints

- Use only the seven confirmed university/course entries in the spec; do not copy private CV contact information.
- Keep Education read-only; do not add browser editing, authentication, filters, search, or sorting controls.
- Reuse existing rows from `skills`; do not duplicate skill names or silently add missing skills.
- Use `education_skills` as a junction table with a composite primary key and cascading foreign keys.
- Allow `description`, `end_date`, and `qualification` to be `NULL`.
- Accept `YYYY` and `YYYY-MM` date strings and display them in a human-readable form.
- Return education entries newest first and nested skills in stable skill-ID order.
- Keep each learning step small and explain it before Viktoria writes it.

## Review Focus

- Running database setup repeatedly must not duplicate education rows or junction links; Task 1 verifies counts after two runs.
- An education entry without linked skills must still appear with `skills: []`; Task 2 tests the `LEFT JOIN` grouping case.
- Shared skills must remain nested under each correct education entry without merging entries; Task 2 tests multiple education IDs.
- Nullable description, qualification, and end date must not cause broken output or empty UI elements; Tasks 2 and 4 verify this behavior.
- Both supported date precisions must display correctly (`2015` and `2025-09`) without timezone shifts; Task 4 verifies exact rendered labels.

---

### Task 1: Create the education schema and repeatable seed data

**Files:**
- Modify: `server/sqlite.js`
- Data modified by the script: `server/portfolio.db`

**Interfaces:**
- Consumes: the existing `database` connection and `skills(id, name)` rows
- Produces: `education` and `education_skills` SQLite tables containing the seven confirmed entries and their skill links

- [ ] **Step 1: Confirm the Education tables are absent**

Query `sqlite_master` through a short Node terminal command for tables named `education` and `education_skills`.

Expected before implementation: neither table is returned.

- [ ] **Step 2: Add the `education` table**

In `server/sqlite.js`, create `education` with the exact columns and nullability from the spec. Place it after the `skills` setup because Education will reuse those rows.

- [ ] **Step 3: Add the `education_skills` junction table**

Create the two foreign-key columns, composite primary key, and both `ON DELETE CASCADE` constraints from the spec. Keep the existing `PRAGMA foreign_keys = ON` statement.

- [ ] **Step 4: Add repeatable education inserts**

Prepare an upsert keyed by stable IDs `1` through `7`. Seed the university as ID `1` and the six technical courses as IDs `2` through `7`, using exactly the names, institutions, dates, nullable values, and qualification in the spec.

- [ ] **Step 5: Add repeatable skill links**

Prepare `SELECT id FROM skills WHERE name = ?` and `INSERT OR IGNORE INTO education_skills (education_id, skill_id) VALUES (?, ?)`. Link only JavaScript, React, HTML, and CSS as listed in the spec; leave the university with no links.

- [ ] **Step 6: Run setup twice**

Run: `node server/sqlite.js` two times.

Expected: both runs finish without an error.

- [ ] **Step 7: Verify rows and relationships**

Query the two new tables in the terminal.

Expected: exactly seven education rows, no duplicate `(education_id, skill_id)` pairs, one university row with no links, and the course links listed in the spec.

- [ ] **Step 8: Verify foreign-key enforcement**

Attempt to insert an `education_skills` row with an education or skill ID that does not exist.

Expected: SQLite rejects it with a foreign-key constraint error.

- [ ] **Step 9: Commit the database change**

```bash
git add server/sqlite.js server/portfolio.db
git commit -m "feat: add education data"
```

### Task 2: Group joined education rows with focused tests

**Files:**
- Create: `server/education-data.js`
- Create: `server/education-data.test.js`

**Interfaces:**
- Consumes: a `DatabaseSync`-compatible object whose `prepare(sql).all()` returns joined education/skill rows
- Produces: `groupEducationRows(rows)` and `getEducation(database)` named exports
- `groupEducationRows(rows)` returns `Array<{ id, educationType, name, institution, description, startDate, endDate, qualification, skills }>`
- `getEducation(database)` returns the same array after querying SQLite

- [ ] **Step 1: Write a failing test for nested skills**

Add test `groups skills under one education entry`. Supply two rows with the same `education_id` and different skills. Assert one result object and exactly the two expected nested skill objects.

- [ ] **Step 2: Run the focused test and see it fail**

Run: `node --test server/education-data.test.js`

Expected: FAIL because `groupEducationRows` does not exist yet.

- [ ] **Step 3: Implement the minimum row grouping**

In `server/education-data.js`, export `groupEducationRows(rows)`. Use a `Map` keyed by `education_id`, create each education object once, and append a skill only when `skill_id !== null`.

- [ ] **Step 4: Run the test and see it pass**

Run: `node --test server/education-data.test.js`

Expected: one passing test.

- [ ] **Step 5: Add failing edge-case tests**

Add separate tests that assert:

- `[]` rows return `[]`.
- A row with `skill_id: null` produces `skills: []`.
- Two education IDs remain two objects even when both use JavaScript.
- `description`, `end_date`, and `qualification` values of `null` remain `null` in the grouped object.

- [ ] **Step 6: Run the edge-case tests**

Run: `node --test server/education-data.test.js`

Expected: all tests pass; if one fails, adjust only the minimum grouping behavior needed by that test.

- [ ] **Step 7: Add the database query**

Export `getEducation(database)`. Prepare one `SELECT` with `LEFT JOIN` from `education` to `education_skills` to `skills`, alias snake-case columns for the grouping input, order education by `start_date DESC, id DESC`, and order nested skills by `skills.id ASC`. Call `.all()` and pass the rows to `groupEducationRows`.

- [ ] **Step 8: Test the query contract without the real database**

Add a test with a small fake database object. Assert that `getEducation(fakeDatabase)` calls `.all()` and returns the grouped nested structure supplied by the fake rows.

- [ ] **Step 9: Run all data-module tests**

Run: `node --test server/education-data.test.js`

Expected: every Education data test passes.

- [ ] **Step 10: Commit the tested data module**

```bash
git add server/education-data.js server/education-data.test.js
git commit -m "feat: add education data query"
```

### Task 3: Expose nested Education JSON through Express

**Files:**
- Modify: `server/express-server.js`

**Interfaces:**
- Consumes: `getEducation(database)` from Task 2
- Produces: `GET /education`, returning the nested Education array from the spec

- [ ] **Step 1: Confirm the route is absent**

With Express running, request `http://localhost:3000/education`.

Expected before implementation: HTTP 404 or `Cannot GET /education`.

- [ ] **Step 2: Import the data function**

Add a named import for `getEducation` from `./education-data.js` in `server/express-server.js`.

- [ ] **Step 3: Add the route**

Add `app.get("/education", ...)`, call `getEducation(database)`, and send its result with `response.json(education)`.

- [ ] **Step 4: Verify the direct Express response**

Restart Express and request `http://localhost:3000/education`.

Expected: seven education objects in reverse chronological order, each containing a nested `skills` array; the university has an empty one.

- [ ] **Step 5: Verify the Vite proxy response**

With Express and Vite running, request `http://localhost:5173/api/education`.

Expected: the same nested JSON returned by the direct Express URL.

- [ ] **Step 6: Run backend regression tests**

Run: `node --test server/project-data.test.js server/education-data.test.js`

Expected: all Projects and Education tests pass.

- [ ] **Step 7: Commit the API route**

```bash
git add server/express-server.js
git commit -m "feat: add education API route"
```

### Task 4: Render and style the Education section in React

**Files:**
- Create: `src/Education.tsx`
- Create: `src/Education.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `GET /api/education` returning the nested Education array from Task 3
- Produces: default-exported `Education()` React component
- Internal helper: `formatEducationDate(value: string): string`, where `2015` stays `2015` and `2025-09` becomes `Sep 2025`

- [ ] **Step 1: Confirm the section is absent**

Open the portfolio through Vite.

Expected before implementation: no Education heading or cards are shown.

- [ ] **Step 2: Define the TypeScript response shape and state**

In `src/Education.tsx`, define `SkillData` and `EducationData` types using the exact camel-case API properties from Task 2. Type `description`, `endDate`, and `qualification` as `string | null`. Add `education` state as `EducationData[] | null` and `error` state as `string | null`.

- [ ] **Step 3: Load Education once**

Add one `useEffect` with an async `loadEducation` function. Fetch `/api/education`, check `response.ok`, parse JSON, update state, and set `Failed to load education section` in `catch`.

- [ ] **Step 4: Add error, loading, and empty states**

Use explicit checks in this order: `error`, `education === null`, then `education.length === 0`. Use the exact messages from the spec.

- [ ] **Step 5: Implement date formatting**

Add `formatEducationDate(value: string): string`. Return four-digit year values unchanged. Format `YYYY-MM` values with an English short month and year in UTC so `2025-09` renders exactly `Sep 2025` without a timezone shift.

- [ ] **Step 6: Render semantic Education cards**

Render a `<section>`, heading, list container, and one `<article>` per entry. Display type, name, institution, and the formatted date range. Use `Present` only when `endDate` is `null`.

- [ ] **Step 7: Render optional content safely**

Render qualification and description only when their values are not `null`. Render the skills list only when `educationEntry.skills.length > 0`, then map its nested skills with `skill.id` as the key.

- [ ] **Step 8: Add Education to the page**

Import `Education` into `src/App.tsx` and render `<Education />` immediately after `<Projects />`.

- [ ] **Step 9: Add focused responsive styling**

Import `Education.css` from the component. Follow the existing BEM-like `education__...` class pattern, use a centered one-column layout and existing theme variables, and style nested skills like the current purple tags. Add a narrow-screen rule at `max-width: 480px` so cards and tags do not overflow.

- [ ] **Step 10: Verify real content and date formats in the browser**

Expected: `JavaScript Advanced` shows `Sep 2025 – Nov 2025`; the university shows `2015 – 2019`; no empty qualification or description elements appear; the university renders without skill tags.

- [ ] **Step 11: Verify loading, error, and empty behavior**

Refresh to observe loading. Stop Express and refresh to observe the error. Temporarily return an empty array from the route to verify `Education coming soon.`, then restore the route.

- [ ] **Step 12: Run final project checks**

Run: `node --test server/project-data.test.js server/education-data.test.js`

Expected: all backend tests pass.

Run: `npm run lint`

Expected: exit code 0.

Run: `npm run build`

Expected: TypeScript and Vite build successfully.

Run: `git diff --check`

Expected: no whitespace errors.

- [ ] **Step 13: Commit the React section**

```bash
git add src/Education.tsx src/Education.css src/App.tsx
git commit -m "feat: add education section"
```

