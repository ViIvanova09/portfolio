import { DatabaseSync } from "node:sqlite";

const database = new DatabaseSync("server/portfolio.db");

database.exec("PRAGMA foreign_keys = ON");

database.exec(`
    CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    bio TEXT)
`);
const columns = database.prepare("PRAGMA table_info(profile)").all();
console.log(columns);
const hasBioColumn = columns.some((column) => column.name === "bio");
if (!hasBioColumn) {
  database.exec(`
    ALTER TABLE profile
    ADD COLUMN bio TEXT
  `);
}
database.exec(`
    CREATE TABLE IF NOT EXISTS SKILLS(
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
    )`);

const saveSkill = database.prepare(`
    INSERT OR IGNORE INTO skills (name)
    VALUES (?)
  `);

const skills = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "SQLite",
  "Git",
];
skills.forEach((skill) => {
  saveSkill.run(skill);
});

database.exec(`
    CREATE TABLE IF NOT EXISTS projects(
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    github_url TEXT NOT NULL UNIQUE
    )
  `);

database.exec(`
    CREATE TABLE IF NOT EXISTS project_technologies (
    id INTEGER PRIMARY KEY,
    project_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    UNIQUE (project_id, name)
  )
`);

const saveProject = database.prepare(`
  INSERT INTO projects (id, title, description, image_url, github_url)
  VALUES (?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title,
    description = excluded.description,
    image_url = excluded.image_url,
    github_url = excluded.github_url
`);

saveProject.run(
    1,
    "Space Invaders",
    "A browser game built with TypeScript and PixiJS, featuring custom collision detection.",
    "/images/space-invaders.png",
    "https://github.com/ViIvanova09/space-invaders",
);

const saveProjectTechnology = database.prepare(`
    INSERT OR IGNORE INTO project_technologies (id, project_id, name)
    VALUES (?, ?, ?)
  `);

saveProjectTechnology.run(1, 1, "TypeScript");
saveProjectTechnology.run(2, 1, "PixiJS");

const saveProfile = database.prepare(`
    INSERT OR REPLACE INTO profile (id, name, role, bio)
    VALUES (?, ?, ?, ?)
  `);

saveProfile.run(
    1,
    "Viktoria Ivanova",
    "Junior Software developer",
    "I have one year of professional experience using JavaScript and TypeScript to develop and maintain online games. Currently learning React and building personal projects to strengthen my front-end skills.",
);

const getProfile = database.prepare(`SELECT * FROM profile WHERE id = ?`);
const profile = getProfile.get(1);
console.log(profile);

database.close();
