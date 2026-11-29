# Database-Backed Skills Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a responsive Skills section whose data travels from SQLite through Express to React.

**Architecture:** Store skill rows in a new SQLite `skills` table and expose them through `GET /skills` as a JSON array. A focused React `Skills` component fetches `/api/skills`, handles loading and errors, and renders semantic skill tags.

**Tech Stack:** SQLite through `node:sqlite`, Express 5, React 19, TypeScript, Vite, CSS

**Spec:** `docs/superpowers/specs/2026-11-27-database-skills-section-design.md`

## Global Constraints

- Seed exactly: HTML, CSS, JavaScript, TypeScript, React, Node.js, Express, SQLite, and Git.
- Keep skills read-only; do not add ratings, categories, icons, editing, or authentication.
- Use semantic `<section>`, `<h2>`, `<ul>`, and `<li>` elements.
- Reuse the existing CSS theme variables and support narrow screens.
- Keep each learning step small and explain it before Viktoria writes it.

## Review Focus

- Running the database setup more than once must not create duplicate skills.
- `GET /skills` must return every skill in stable `id` order.
- An API failure must display an understandable error instead of breaking the page.
- The first render before data arrives must display a loading state.
- Long or numerous skill names must wrap instead of overflowing on narrow screens.

---

### Task 1: Create and seed the skills table

**Files:**
- Modify: `server/sqlite.js`
- Data modified by the script: `server/portfolio.db`

**Interfaces:**
- Consumes: `DatabaseSync` connection named `database`
- Produces: SQLite table `skills(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)` containing the nine specified rows

- [ ] **Step 1: Check that the table does not exist yet**

Run a read-only SQLite query through Node for `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'skills'`.

Expected before implementation: no `skills` row.

- [ ] **Step 2: Add the table definition**

Extend the existing `database.exec()` schema setup with `CREATE TABLE IF NOT EXISTS skills`, using the exact columns in the interface above.

- [ ] **Step 3: Add repeatable seed statements**

Prepare one `INSERT OR IGNORE INTO skills (name) VALUES (?)` statement and call `.run()` once for each required skill in display order.

- [ ] **Step 4: Run the setup twice**

Run: `node server/sqlite.js` two times.

Expected: both runs finish without an error.

- [ ] **Step 5: Verify stable, duplicate-free rows**

Query `SELECT * FROM skills ORDER BY id` through Node.

Expected: exactly nine rows in the specified order, including only one row per name.

- [ ] **Step 6: Commit the database change**

```bash
git add server/sqlite.js server/portfolio.db
git commit -m "feat: add skills data"
```

### Task 2: Expose skills through Express

**Files:**
- Modify: `server/express-server.js`

**Interfaces:**
- Consumes: SQLite table `skills` from Task 1
- Produces: `GET /skills`, returning `Array<{ id: number, name: string }>` ordered by `id`

- [ ] **Step 1: Verify the route is missing**

With Express running, open or request `http://localhost:3000/skills`.

Expected before implementation: HTTP 404 or `Cannot GET /skills`.

- [ ] **Step 2: Add the route**

Add `app.get("/skills", ...)`. Prepare `SELECT * FROM skills ORDER BY id`, call `.all()` because multiple rows are expected, and pass the resulting array to `response.json()`.

- [ ] **Step 3: Verify the API response**

Restart Express and open `http://localhost:3000/skills`.

Expected: a JSON array with nine objects in the specified order.

- [ ] **Step 4: Verify the Vite proxy path**

With Express and Vite running, open `http://localhost:5173/api/skills`.

Expected: the same JSON array, proving Vite forwarded `/api/skills` to Express `/skills`.

- [ ] **Step 5: Commit the API route**

```bash
git add server/express-server.js
git commit -m "feat: add skills API route"
```

### Task 3: Render responsive skill tags in React

**Files:**
- Create: `src/Skills.tsx`
- Create: `src/Skills.css`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `GET /api/skills` returning `Array<{ id: number, name: string }>`
- Produces: default-exported `Skills()` React component

- [ ] **Step 1: Confirm the section is absent**

Open the portfolio through Vite.

Expected before implementation: no Skills heading or skill tags are shown.

- [ ] **Step 2: Create the component data shape and state**

In `src/Skills.tsx`, define `type SkillData = { id: number; name: string }`. Create `skills` state as `SkillData[]`, starting with `[]`, and `error` state as `string | null`, starting with `null`.

- [ ] **Step 3: Load the skills**

Add one `useEffect` that defines and calls an async loading function. Fetch `/api/skills`, check `response.ok`, convert the response to JSON, update `skills`, and set a useful message in `catch`.

- [ ] **Step 4: Add loading and error UI**

Return an error message when `error` is present. Return a loading message while `skills.length === 0` and there is no error.

- [ ] **Step 5: Render the semantic list**

Return a `<section>` with a Skills `<h2>` and a `<ul>`. Use `skills.map()` to create one `<li>` per skill and use `skill.id` as its React `key`.

- [ ] **Step 6: Add the component to the page**

Import `Skills` into `src/App.tsx`, render it below `Profile`, and remove the practice counter and its unused `useState` import.

- [ ] **Step 7: Style the skill tags**

In `src/Skills.css`, center the section, remove the list's default styling, and use Flexbox with `flex-wrap: wrap` for the `<ul>`. Give each `<li>` rounded tag styling using the existing theme variables.

- [ ] **Step 8: Verify normal, loading, and error behavior**

Expected with both servers running: nine tags appear. Refresh to observe the loading state. Stop Express and refresh to confirm the error message appears without the page crashing.

- [ ] **Step 9: Verify narrow-screen wrapping**

Use browser responsive mode below 480px.

Expected: tags move onto additional lines without horizontal overflow.

- [ ] **Step 10: Run project checks**

Run: `npm run lint`

Expected: exit code 0.

Run: `npm run build`

Expected: TypeScript and Vite build successfully.

- [ ] **Step 11: Commit the React section**

```bash
git add src/Skills.tsx src/Skills.css src/App.tsx
git commit -m "feat: add skills section"
```
