import { SHOWCASE } from "../data/projects";
import { ArrowRightIcon } from "./icons";
import { ProjectCard } from "./Projects";

/* Variant B of the Projects section: three projects (the hair salon, the
   spa, the studio), then a link to /projects/, the page with all of them
   (AllProjects.tsx). */
const FEATURED = SHOWCASE.slice(0, 3);

export function ProjectsFeatured() {
  return (
    <section id="projects" className="section section--alt" aria-labelledby="projects-title">
      <div className="container">
        <div className="section__head">
          <h2 id="projects-title" className="section__title">
            Projects
          </h2>
        </div>
        {FEATURED.map((p, i) => (
          <ProjectCard key={p.slug} p={p} wide flip={i % 2 === 1} />
        ))}
        <p className="all-link">
          <a href="/projects/">
            All projects
            <ArrowRightIcon />
          </a>
        </p>
      </div>
    </section>
  );
}
