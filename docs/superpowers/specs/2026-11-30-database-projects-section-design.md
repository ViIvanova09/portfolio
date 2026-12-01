# Database-Backed Projects Section Design

## Intent

Add a separate **Projects** section below the existing **Skills** section. Its first card will present Viktoria's Space Invaders game as evidence of how she applies TypeScript in a real project. The implementation should continue the portfolio's learning goal by taking data through SQLite, Express, the Vite proxy, and React.

## Goals

- Display one Space Invaders project in a focused, responsive card.
- Load the project and its technologies from SQLite through Express.
- Teach a simple relationship between two database tables.
- Make the React component reusable when more projects are added later.
- Link visitors to the GitHub repository.
- Reuse the portfolio's existing purple visual theme.

## Non-Goals

- Hosting or embedding a live version of the game.
- Adding an admin interface or editing projects in the browser.
- Adding project categories, filters, ratings, or search.
- Adding more projects during this feature.
- Changing the existing Profile or Skills sections.

## Constraints

- The Projects and Skills sections remain separate.
- The section order is Profile, Skills, then Projects.
- The user will type the implementation in small guided steps rather than receiving the whole feature at once.
- Existing Node.js, Express, SQLite, Vite, React, and TypeScript choices remain unchanged.
- The current Vite `/api` proxy continues to forward frontend requests to Express.

## Approaches Considered

### Hardcoded React card

This is the quickest approach, but it would skip the backend and database practice that is central to the portfolio project.

### One projects table

This would store technologies in the same row, such as a comma-separated string. It is simpler, but it makes the technology list harder to query and does not teach database relationships.

### Related tables — selected

Use one table for projects and a second table for their technologies. This adds a manageable relationship using `project_id`, keeps the data structured, and prepares the project for additional cards later.

## Data Model

### `projects`

- `id INTEGER PRIMARY KEY`
- `title TEXT NOT NULL`
- `description TEXT NOT NULL`
- `image_url TEXT NOT NULL`
- `github_url TEXT NOT NULL UNIQUE`

The first row contains:

- Title: `Space Invaders`
- Description: `A browser game built with TypeScript and PixiJS, featuring custom collision detection.`
- Image URL: `/images/space-invaders.png`
- GitHub URL: `https://github.com/ViIvanova09/space-invaders`

### `project_technologies`

- `id INTEGER PRIMARY KEY`
- `project_id INTEGER NOT NULL`
- `name TEXT NOT NULL`
- `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE`
- `UNIQUE (project_id, name)`

The Space Invaders project has two technology rows, ordered by ID:

1. TypeScript
2. PixiJS

SQLite foreign-key enforcement will be enabled in the database setup with `PRAGMA foreign_keys = ON`.

## Screenshot

The repository did not contain a finished screenshot, so a real gameplay image was captured from a temporary local build. The captured source is preserved at `.superpowers/brainstorm/28827-1796046378/space-invaders-gameplay.png`, inside the project's Git-ignored brainstorming folder. During implementation it will be copied to `public/images/space-invaders.png`. Storing the final image in `public` gives the database a stable browser path without requiring a hardcoded React import map.

## API Design

Express will add:

```text
GET /projects
```

The route will read projects and their technology rows in stable ID order and return:

```json
[
  {
    "id": 1,
    "title": "Space Invaders",
    "description": "A browser game built with TypeScript and PixiJS, featuring custom collision detection.",
    "imageUrl": "/images/space-invaders.png",
    "githubUrl": "https://github.com/ViIvanova09/space-invaders",
    "technologies": [
      { "id": 1, "name": "TypeScript" },
      { "id": 2, "name": "PixiJS" }
    ]
  }
]
```

The SQL will use a `LEFT JOIN` between `projects` and `project_technologies`. Express will group the flat SQL rows into one project object with a nested `technologies` array. This makes the relationship visible as a learning exercise while giving React a convenient response shape.

The React application will request the endpoint through the existing proxy:

```text
GET /api/projects
```

## React Design

Create `src/Projects.tsx` and `src/Projects.css`.

`Projects.tsx` will:

- Define TypeScript types for a technology and project.
- Fetch `/api/projects` once when the component mounts.
- Display a loading state while data is unavailable.
- Display an error state when the request fails or returns a non-success response.
- Render a semantic Projects section and one article per project.
- Render the technology array as tag-like list items.
- Render the GitHub URL as an external link with safe new-tab attributes.

`App.tsx` will render `<Projects />` after `<Skills />` inside the existing `<main>`.

## Visual Design

The selected **Focused** layout uses this order:

1. Gameplay screenshot
2. Project title
3. Short description
4. TypeScript and PixiJS tags
5. View on GitHub link

The card will use the existing maximum content width and purple theme variables. The screenshot will span the card width without distortion. Technology tags will wrap. On narrow screens, padding and gaps will reduce while all content remains in one column.

## Error and Empty States

- While loading: show a short `Loading projects...` message.
- On request failure: show `Failed to load projects section`.
- If the endpoint returns an empty array: show the Projects heading and a short `Projects coming soon.` message rather than an empty card area.
- A failed image request will retain meaningful alt text: `Space Invaders gameplay`.

## Verification

- Run the database setup twice and confirm no duplicate project or technology rows appear.
- Query both tables and confirm the foreign-key relationship and row order.
- Open `/projects` directly through Express and inspect the nested JSON response.
- Open `/api/projects` through Vite and confirm the same response.
- Confirm the Space Invaders card appears below Skills in the browser.
- Confirm the GitHub link opens the correct repository.
- Confirm the desktop and narrow mobile layouts do not overflow.
- Stop Express temporarily and confirm the React error state appears.
- Run the existing lint and production build commands.

## Builder Calls

- Use stable integer IDs for the initial seed data to keep ordering predictable.
- Keep database seeding idempotent with unique constraints and conflict-safe inserts.
- Keep the API route in the existing `server/express-server.js`; a router split is unnecessary for one route.
- Use the existing CSS naming convention with a `projects` block and double-underscore elements.
