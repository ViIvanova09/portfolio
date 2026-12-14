import { useEffect, useState } from "react";
import "./Projects.css";

type TechnologyData = {
  id: number;
  name: string;
};
type ProjectData = {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  githubUrl: string;
  technologies: TechnologyData[];
};

export default function Projects() {
  const [projects, setProjects] = useState<ProjectData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await fetch("/api/projects");
        if (!response.ok) {
          throw new Error("Failed to load");
        }
        const data = await response.json();
        setProjects(data);
      } catch {
        setError("Failed to load projects section");
      }
    };
    loadProjects();
  }, []);
  if (error) {
    return <div>{error}</div>;
  }
  if (!projects) {
    return <div>Loading projects...</div>;
  }
  if (projects.length === 0) {
    return (
      <section className="projects">
        <h2 className="projects__title">Projects</h2>
        <div>Projects coming soon.</div>
      </section>
    );
  }
  return (
    <section className="projects">
      <h2 className="projects__title">Projects</h2>
      <div className="projects__list">
        {projects.map((project) => (
          <article key={project.id} className="projects__card">
            <img
              className="projects__image"
              src={project.imageUrl}
              alt={`${project.title} gameplay`}
            />
            <div className="projects__content">
              <h3 className="projects__name">{project.title}</h3>
              <p className="projects__description">{project.description}</p>
              <ul className="projects__technologies">
                {project.technologies.map((technology) => (
                  <li key={technology.id} className="projects__technology">
                    {technology.name}
                  </li>
                ))}
              </ul>
              <a
                className="projects__link"
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                View on GitHub
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
