# Database-Backed Skills Section Design

## Intent

Add a useful Skills section to the portfolio while teaching how multiple SQLite rows become an Express JSON array and then a rendered React list.

## Data

Create a `skills` table with two columns: `id INTEGER PRIMARY KEY` and `name TEXT NOT NULL UNIQUE`. Seed these skills in display order: HTML, CSS, JavaScript, TypeScript, React, Node.js, Express, SQLite, and Git.

## API

Add `GET /skills` to Express. It selects all skill rows ordered by `id` and returns them as a JSON array. This introduces SQLite `.all()` in contrast to the existing profile route's `.get()`.

## React

Create a `Skills` component with its own `SkillData` type, loading state, error state, and `useEffect` request to `/api/skills`. Render the array using `.map()`, with each database `id` used as the React `key`. Add the component below `Profile` in `App.tsx` and remove the practice counter from the portfolio page.

## Presentation

Create `Skills.css`. Use a semantic `<section>`, heading, `<ul>`, and `<li>` elements. Style the list as centered rounded tags with Flexbox and `flex-wrap`, reusing the existing theme variables and remaining readable at narrow widths.

## Approaches Considered

### Data source

1. Hardcode a React array: simpler, but it would not extend the backend learning.
2. Use SQLite, Express, and React: selected because it teaches multiple rows, array APIs, `.map()`, and React keys.

### Presentation

1. Plain vertical list: simplest but uses unnecessary vertical space.
2. Skill tags: selected because they suit a portfolio and teach responsive `flex-wrap` while retaining semantic list markup.
3. Grouped categories: useful later, but it requires another column and more UI logic than this learning step needs.

## Scope

This feature adds read-only skills. It does not add proficiency ratings, categories, icons, editing controls, or authentication.
