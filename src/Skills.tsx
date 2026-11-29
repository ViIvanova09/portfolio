import { useEffect, useState } from "react";
import "./Skills.css";

type SkillData = {
  id: number;
  name: string;
};
export default function Skills() {
  const [skills, setSkills] = useState<SkillData[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const loadSkills = async () => {
      try {
        const response = await fetch("/api/skills");
        if (!response.ok) {
          throw new Error("Failed to load");
        }
        const data = await response.json();
        setSkills(data);
      } catch {
        setError("Failed to load skills section");
      }
    };
    loadSkills();
  }, []);
  if (error) {
    return <div>Error: {error}</div>;
  }
  if (!skills) {
    return <div>Loading...</div>;
  }
  return(
    <section className="skills">
        <h2 className="skills__title">Skills</h2>
        <ul className="skills__list">
            {skills.map((skill)=> (
                <li key={skill.id} className="skills__tag">
                    {skill.name}
                </li>
            ))}
        </ul>
    </section>
  )
}
