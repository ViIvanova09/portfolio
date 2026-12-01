# Database-Backed Projects Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a separate Projects section that loads Viktoria's Space Invaders project and its technologies from related SQLite tables and renders a responsive Focused card in React.

**Architecture:** SQLite stores projects separately from their technology rows. A small backend data module joins and groups those rows, Express exposes the nested result at `GET /projects`, and React fetches it through the existing Vite `/api` proxy. The captured gameplay image is served from Vite's `public/images` directory.

**Tech Stack:** Node.js, built-in `node:sqlite`, built-in `node:test`, Express, Vite, React, TypeScript, CSS

**Spec:** `docs/superpowers/specs/2026-11-30-database-projects-section-design.md`

## Global Constraints

- Keep Projects and Skills as separate sections in the order Profile, Skills, Projects.
- Use the selected Focused card layout: image, title, description, technology tags, GitHub link.
- Use exactly one initial project: Space Invaders.
- Use exactly two technology rows in order: TypeScript, PixiJS.
- Use `https://github.com/ViIvanova09/space-invaders` and no live-demo link.
- Preserve the existing Vite `/api` proxy, theme variables, and BEM-style CSS names.
- Make every seed operation repeatable without creating duplicate rows.
- Guide the user in small steps; do not replace the learning exercise with a complete pasted implementation.

## Review Focus

- Repeated database setup must keep one project and two technology rows; Task 1 pins this with count assertions after two runs.
- A project with no technology rows must still become a project with `technologies: []`; Task 2 pins this in the grouping unit test.
- Multiple joined rows for one project must not produce duplicate project objects; Task 2 pins this in the grouping unit test.
- A failed or non-successful API request must show the Projects error state; Task 3 verifies this with Express stopped.
- Long text and narrow screens must not overflow the Focused card; Task 4 verifies this at 320px and 480px widths.

---

## File Structure

- Modify `server/sqlite.js`: enable foreign keys, create the related tables, and seed Space Invaders data.
- Create `server/project-data.js`: query joined project rows and group them into the API response shape.
- Create `server/project-data.test.js`: test row grouping, including empty technologies and duplicate project rows.
- Modify `server/express-server.js`: expose `GET /projects` using the data module.
- Create `src/Projects.tsx`: fetch and render loading, error, empty, and populated project states.
- Create `src/Projects.css`: style the Focused card and responsive layout.
- Modify `src/App.tsx`: render Projects below Skills.
- Create `public/images/space-invaders.png`: permanent copy of the captured gameplay image.

### Task 1: Related Project Tables and Seed Data

**Files:**
- Modify: `server/sqlite.js`
- Modify: `server/portfolio.db`
- Include in first commit: `docs/superpowers/specs/2026-11-30-database-projects-section-design.md`
- Include in first commit: `docs/superpowers/plans/2026-11-30-database-projects-section.md`

**Interfaces:**
- Consumes: existing `DatabaseSync` connection at `server/portfolio.db`
- Produces: `projects(id, title, description, image_url, github_url)` and `project_technologies(id, project_id, name)` with stable seed IDs

- [ ] **Step 1: Create the feature branch**

Run: `git switch -c feat/add-projects-section`

Expected: Git reports that it switched to the new branch.

- [ ] **Step 2: Run a failing precondition check for the new tables**

Run a read-only Node terminal assertion that prepares `SELECT * FROM projects` against `server/portfolio.db`.

Expected before implementation: FAIL with `no such table: projects`.

- [ ] **Step 3: Enable foreign keys in `server/sqlite.js`**

Add `PRAGMA foreign_keys = ON` immediately after opening the database so the `project_id` relationship is enforced.

- [ ] **Step 4: Create the two tables in `server/sqlite.js`**

Use the exact columns and constraints from the spec, including `ON DELETE CASCADE`, unique `github_url`, and unique `(project_id, name)`.

- [ ] **Step 5: Add idempotent seed statements**

Seed project ID `1` with the approved title, description, `/images/space-invaders.png`, and GitHub URL. Seed technology IDs `1` and `2` with `project_id` `1`, using conflict-safe statements that update the project values and do not duplicate technologies.

- [ ] **Step 6: Run the database setup twice**

Run twice: `node server/sqlite.js`

Expected: both runs finish without a unique-constraint or foreign-key error.

- [ ] **Step 7: Assert the stored relationship and repeatability**

Use a read-only `node --input-type=module -e` assertion to verify:

```text
projects count = 1
project_technologies count = 2
project 1 title = Space Invaders
technology names ordered by id = [TypeScript, PixiJS]
both technology rows have project_id = 1
```

Expected: command exits `0` and prints the rows.

- [ ] **Step 8: Run project checks**

Run: `npm run lint`

Expected: exit `0` with no ESLint errors.

- [ ] **Step 9: Commit the database stage**

```bash
git add server/sqlite.js server/portfolio.db docs/superpowers/specs/2026-11-30-database-projects-section-design.md docs/superpowers/plans/2026-11-30-database-projects-section.md
git commit -m "feat: add project database schema"
```

### Task 2: Project Data Mapping and Express Route

**Files:**
- Create: `server/project-data.js`
- Create: `server/project-data.test.js`
- Modify: `server/express-server.js`

**Interfaces:**
- Consumes: a `DatabaseSync` object containing the Task 1 tables
- Produces: `groupProjectRows(rows)` and `getProjects(database)`; `GET /projects` returns `ProjectData[]`
- `ProjectData`: `{ id, title, description, imageUrl, githubUrl, technologies: { id, name }[] }`

- [ ] **Step 1: Write failing grouping tests in `server/project-data.test.js`**

Use `node:test` and `node:assert/strict`. Import `groupProjectRows` from `./project-data.js` and define these tests:

```text
groups two technology rows into one project object
keeps two projects as two objects in input order
returns an empty technologies array when technology_id is null
returns an empty array for no rows
```

Use the exact camelCase `ProjectData` output names from the Interfaces block.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test server/project-data.test.js`

Expected: FAIL because `server/project-data.js` does not exist.

- [ ] **Step 3: Implement `groupProjectRows(rows)` in `server/project-data.js`**

Group by `project_id` using a `Map`. Create one project object for the first row of each ID, then append a technology only when `technology_id` is not `null`.

- [ ] **Step 4: Run the grouping tests**

Run: `node --test server/project-data.test.js`

Expected: four passing tests and zero failures.

- [ ] **Step 5: Implement `getProjects(database)` in `server/project-data.js`**

Prepare one `LEFT JOIN` query. Alias the SQL columns to `project_id`, `image_url`, `github_url`, `technology_id`, and `technology_name`; order by project ID and technology ID. Pass `.all()` into `groupProjectRows`.

- [ ] **Step 6: Verify the real database result**

Run a Node terminal assertion that imports `getProjects`, opens `server/portfolio.db` read-only, and compares the result with one Space Invaders object containing TypeScript and PixiJS.

Expected: exit `0`.

- [ ] **Step 7: Add `GET /projects` to `server/express-server.js`**

Import `getProjects`, call it with the existing database connection, and return the result with `response.json(projects)`.

- [ ] **Step 8: Verify Express and Vite responses**

With Express and Vite running, open:

```text
http://localhost:3000/projects
http://localhost:5173/api/projects
```

Expected: both display the same array with one nested Space Invaders object.

- [ ] **Step 9: Run automated checks**

Run: `node --test server/project-data.test.js`

Expected: four passing tests.

Run: `npm run lint`

Expected: exit `0`.

- [ ] **Step 10: Commit the API stage**

```bash
git add server/project-data.js server/project-data.test.js server/express-server.js
git commit -m "feat: expose projects API"
```

### Task 3: React Projects States and Semantic Markup

**Files:**
- Create: `src/Projects.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `GET /api/projects` returning the Task 2 `ProjectData[]` shape
- Produces: default React component `Projects`; renders `section.projects` below Skills

- [ ] **Step 1: Define the frontend data types in `src/Projects.tsx`**

Define `TechnologyData` with `id` and `name`, then `ProjectData` with `id`, `title`, `description`, `imageUrl`, `githubUrl`, and `technologies: TechnologyData[]`.

- [ ] **Step 2: Add component state and the API request**

`Projects` owns `projects: ProjectData[] | null` and `error: string | null`. Its mount effect fetches `/api/projects`, rejects non-success responses, parses JSON, and stores the array.

- [ ] **Step 3: Add the loading, error, and empty branches**

Use the exact messages from the spec:

```text
Loading projects...
Failed to load projects section
Projects coming soon.
```

The empty branch still renders the `Projects` heading.

- [ ] **Step 4: Add semantic populated markup**

Render:

```text
section.projects
  h2.projects__title
  div.projects__list
    article.projects__card (one per project, keyed by project.id)
      img.projects__image
      div.projects__content
        h3.projects__name
        p.projects__description
        ul.projects__technologies
          li.projects__technology
        a.projects__link
```

The image alt is `${project.title} gameplay`. The external link text is `View on GitHub` and uses `target="_blank"` with `rel="noreferrer"`.

- [ ] **Step 5: Render Projects from `src/App.tsx`**

Import the default component and place `<Projects />` immediately after `<Skills />` inside `<main id="center">`.

- [ ] **Step 6: Run the compile and lint checks**

Run: `npm run build`

Expected: TypeScript and Vite build exit `0`.

Run: `npm run lint`

Expected: exit `0`.

- [ ] **Step 7: Verify request states in the browser**

- With Express running: the populated semantic content appears.
- With Express stopped and the page refreshed: `Failed to load projects section` appears.
- After Express restarts: the project content returns.
- For the empty state, temporarily return `[]` from the route, confirm `Projects coming soon.`, then restore the database result before committing.

- [ ] **Step 8: Commit the React behavior stage**

```bash
git add src/Projects.tsx src/App.tsx
git commit -m "feat: render projects from API"
```

### Task 4: Focused Card Styling and Screenshot

**Files:**
- Create: `src/Projects.css`
- Modify: `src/Projects.tsx`
- Create: `public/images/space-invaders.png`

**Interfaces:**
- Consumes: captured source `.superpowers/brainstorm/28827-1796046378/space-invaders-gameplay.png`
- Produces: responsive Focused project card using the existing CSS theme variables

- [ ] **Step 1: Copy the preserved gameplay screenshot**

Create `public/images` if necessary, then copy the preserved image to `public/images/space-invaders.png`.

Expected: opening `http://localhost:5173/images/space-invaders.png` displays the gameplay image.

- [ ] **Step 2: Import `Projects.css` from `Projects.tsx`**

Expected: the new stylesheet participates in the Vite build.

- [ ] **Step 3: Style the section and focused card in `src/Projects.css`**

Use these responsibilities:

```text
.projects                 centered section, max-width 640px, responsive padding
.projects__list           one-column card list
.projects__card           bounded card using theme surface and border colors
.projects__image          display block, width 100%, height auto
.projects__content        vertical content spacing and padding
.projects__technologies   wrapping semantic list with reset list styles
.projects__technology     purple pill using existing accent variables
.projects__link           visible GitHub action with keyboard focus retained
```

Do not use fixed card heights or crop the gameplay screenshot.

- [ ] **Step 4: Add the narrow-screen media query**

At `max-width: 480px`, reduce section/content padding and tag gaps without changing the one-column order.

- [ ] **Step 5: Verify the Focused layout visually**

Confirm at desktop, 480px, and 320px widths:

```text
image is not distorted or cropped
description wraps inside the card
technology tags wrap without overflow
GitHub link remains visible and keyboard accessible
Projects remains visually separate from Skills
```

- [ ] **Step 6: Verify the GitHub action**

Click `View on GitHub`.

Expected: `https://github.com/ViIvanova09/space-invaders` opens in a new tab.

- [ ] **Step 7: Run the complete verification suite**

Run: `node --test server/project-data.test.js`

Expected: four passing tests.

Run: `npm run lint`

Expected: exit `0`.

Run: `npm run build`

Expected: exit `0`.

Run: `git diff --check`

Expected: exit `0` with no output.

- [ ] **Step 8: Commit the visual stage**

```bash
git add src/Projects.css src/Projects.tsx public/images/space-invaders.png
git commit -m "feat: style focused project card"
```

- [ ] **Step 9: Review the final branch**

Run: `git status --short`

Expected: no unexpected or uncommitted product files.

Run: `git log --oneline main..HEAD`

Expected: the database, API, React, and visual commits appear in order.
