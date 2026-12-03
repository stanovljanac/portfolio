import { useEffect, useState, type ReactNode } from "react";
import { PROJECTS } from "../data/projects";
import { ArrowLeftIcon } from "./icons";
import { ProjectCard, ThesisCard } from "./Projects";
import { useTalesShot } from "./Preview";

/* The /projects/ page: every project, grouped, with a filter by group next
   to the title. The home page's carousel links here. The filter is kept in
   the address (?filter=websites), so a reload or a shared link keeps it;
   the prerendered page shows them all. */
const WEBSITES = PROJECTS.filter((p) => p.type === "website");
const APPS = PROJECTS.filter((p) => p.type === "app");

const GROUPS = [
  { id: "websites", title: "Websites", count: WEBSITES.length },
  { id: "apps", title: "Web apps", count: APPS.length },
  { id: "testing", title: "Testing", count: 1 },
] as const;
type Filter = "all" | (typeof GROUPS)[number]["id"];
const FILTERS: { id: Filter; label: string; count: number }[] = [
  { id: "all", label: "All", count: GROUPS.reduce((n, g) => n + g.count, 0) },
  ...GROUPS.map((g) => ({ id: g.id, label: g.title, count: g.count })),
];
const isFilter = (v: string | null): v is Filter => FILTERS.some((f) => f.id === v);
const pad = (n: number) => String(n).padStart(2, "0");

function Group({ id, title, count, children }: { id: string; title: string; count: number; children: ReactNode }) {
  return (
    <section id={id} className="allp__group" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="allp__label">
        {title}
        <span aria-hidden="true">{pad(count)}</span>
      </h2>
      {children}
    </section>
  );
}

export function AllProjects() {
  const withShot = useTalesShot();
  const [filter, setFilter] = useState<Filter>("all");
  const [said, setSaid] = useState("");

  useEffect(() => {
    const f = new URLSearchParams(location.search).get("filter");
    if (isFilter(f)) setFilter(f);
  }, []);

  const choose = (f: Filter) => {
    setFilter(f);
    const shown = FILTERS.find((x) => x.id === f)!;
    setSaid(`Showing ${f === "all" ? "all projects" : shown.label.toLowerCase()}: ${shown.count}`);
    const url = new URL(location.href);
    if (f === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", f);
    history.replaceState(history.state, "", url);
  };
  const shows = (id: Filter) => filter === "all" || filter === id;

  return (
    <div id="top" className="allp">
      <div className="allp__bg" aria-hidden="true" />
      <div className="container">
        <header className="allp__head">
          <a className="allp__back" href="/#projects">
            <ArrowLeftIcon />
            Home
          </a>
          <div className="allp__row">
            <h1 className="allp__title">All projects</h1>
            <div className="filter" role="group" aria-label="Filter projects">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" className="filter__btn" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
                  {f.label}
                  <span className="filter__count" aria-hidden="true">
                    {pad(f.count)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </header>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>

        {/* Keyed by the filter, so the groups shown fade in on each change. */}
        <div key={filter} className="allp__list">
          {shows("websites") ? (
            <Group {...GROUPS[0]}>
              {WEBSITES.map((p, i) => (
                <ProjectCard key={p.slug} p={withShot(p)} wide flip={i % 2 === 1} />
              ))}
            </Group>
          ) : null}
          {shows("apps") ? (
            <Group {...GROUPS[1]}>
              <div className="proj-grid">
                {APPS.map((p) => (
                  <ProjectCard key={p.slug} p={p} />
                ))}
              </div>
            </Group>
          ) : null}
          {shows("testing") ? (
            <Group {...GROUPS[2]}>
              <ThesisCard />
            </Group>
          ) : null}
        </div>
      </div>
    </div>
  );
}
