import type { ReactNode } from "react";
import { SHOWCASE } from "../data/projects";
import { ArrowLeftIcon } from "./icons";
import { ProjectCard, ThesisCard } from "./Projects";

/* The /projects/ page: every project, grouped. The home page (variant B,
   ProjectsFeatured.tsx) shows the first three and links here. */
const WEBSITES = SHOWCASE.filter((p) => p.wide);
const APPS = SHOWCASE.filter((p) => !p.wide);

function Group({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section className="allp__group" aria-labelledby={id}>
      <h2 id={id} className="allp__label">
        {title}
        <span aria-hidden="true">{String(count).padStart(2, "0")}</span>
      </h2>
      {children}
    </section>
  );
}

export function AllProjects() {
  return (
    <div id="top" className="allp">
      <div className="allp__bg" aria-hidden="true" />
      <div className="container">
        <header className="allp__head">
          <a className="allp__back" href="/#projects">
            <ArrowLeftIcon />
            Home
          </a>
          <h1 className="allp__title">All projects</h1>
        </header>

        <Group id="g-websites" title="Websites" count={WEBSITES.length}>
          {WEBSITES.map((p, i) => (
            <ProjectCard key={p.slug} p={p} wide flip={i % 2 === 1} />
          ))}
        </Group>
        <Group id="g-apps" title="Web apps" count={APPS.length}>
          <div className="proj-grid">
            {APPS.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </Group>
        <Group id="g-testing" title="Testing" count={1}>
          <ThesisCard />
        </Group>
      </div>
    </div>
  );
}
