import test from "node:test"; // defines a test case
import assert from "node:assert/strict"; // compares the actual result with the expected result
import { groupProjectRows } from "./project-data.js"; // the function that is build

test("groups technologies under one project", () => {
  const rows = [
    {
      project_id: 1,
      title: "Space Invaders",
      description: "A browser game built with TypeScript and PixiJS.",
      image_url: "/images/space-invaders.png",
      github_url: "https://github.com/example/space-invaders",
      technology_id: 1,
      technology_name: "TypeScript",
    },
    {
      project_id: 1,
      title: "Space Invaders",
      description: "A browser game built with TypeScript and PixiJS.",
      image_url: "/images/space-invaders.png",
      github_url: "https://github.com/example/space-invaders",
      technology_id: 2,
      technology_name: "PixiJS",
    },
  ];

  const result = groupProjectRows(rows);

  assert.equal(result.length, 1);
  assert.equal(result[0].technologies.length, 2);
  assert.ok(result[0].githubUrl);
  assert.deepEqual(result[0].technologies, [
    { id: 1, name: "TypeScript" },
    { id: 2, name: "PixiJS" },
  ]);
});
test("returns an empty array when there are no rows", () => {
  const result = groupProjectRows([]);

  assert.deepEqual(result, []);
});

test("keeps technologies empty when a project has no technologies", () => {
  const rows = [
    {
      project_id: 2,
      title: "Another Project",
      description: "A project without technologies.",
      image_url: "/images/project.png",
      github_url: "https://github.com/example/project",
      technology_id: null,
      technology_name: null,
    },
  ];

  const result = groupProjectRows(rows);

  assert.equal(result.length, 1);
  assert.deepEqual(result[0].technologies, []);
});
test("keep different projects separate", () => {
  const rows = [
    {
      project_id: 1,
      title: "First Project",
      description: "First description",
      image_url: "/images/first.png",
      github_url: "https://github.com/example/first",
      technology_id: 1,
      technology_name: "TypeScript",
    },
    {
      project_id: 2,
      title: "Second Project",
      description: "Second description",
      image_url: "/images/second.png",
      github_url: "https://github.com/example/second",
      technology_id: 2,
      technology_name: "React",
    },
  ];

  const result = groupProjectRows(rows);

  assert.equal(result.length, 2);
  assert.equal(result[0].id, 1);
  assert.equal(result[1].id, 2);
});
