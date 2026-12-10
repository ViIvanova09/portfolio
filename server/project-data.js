export function groupProjectRows(rows) {
  const projects = new Map();

  for (const row of rows) {
    if (!projects.has(row.project_id)) {
      projects.set(row.project_id, {
        id: row.project_id,
        title: row.title,
        description: row.description,
        imageUrl: row.image_url,
        githubUrl: row.github_url,
        technologies: [],
      });
    }
    const project = projects.get(row.project_id)
    if(row.technology_id !== null){
        project.technologies.push({
            id: row.technology_id,
            name: row.technology_name
        })
    }
  }

  return [...projects.values()];
}
export function getProjects(database){
    const getProjectRows = database.prepare(`
        SELECT
        projects.id AS project_id,
        projects.title,
        projects.description,
        projects.image_url,
        projects.github_url,
        project_technologies.id AS technology_id,
        project_technologies.name AS technology_name
        FROM projects
        LEFT JOIN project_technologies
        ON project_technologies.project_id = projects.id
        ORDER BY projects.id, project_technologies.id
    `)
    const rows = getProjectRows.all();
    return groupProjectRows(rows);
}
