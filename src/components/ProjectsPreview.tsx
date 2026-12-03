import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Projects } from "./Projects";
import { ProjectsCarousel } from "./ProjectsCarousel";
import { ProjectsFeatured } from "./ProjectsFeatured";

/* TEMPORARY, for choosing a layout of the Projects section. Three variants:
     A  current   the section as it is on mihailobuilds.com
     B  link      three projects, then "All projects" → /projects/
     C  carousel  every project, one per slide, arrows at its sides
   ?projects=current|link|carousel picks one (any page URL), and a switcher
   at the bottom of the screen flips between them in place. The switcher
   shows off production (localhost, Vercel previews), or anywhere with the
   parameter. The prerendered page is A; another variant replaces it once
   JavaScript runs. Once one is chosen, this file and the others go. */
const VARIANTS = [
  { id: "current", key: "A", label: "Current", short: "Current" },
  { id: "link", key: "B", label: "All projects link", short: "Link" },
  { id: "carousel", key: "C", label: "Carousel", short: "Carousel" },
] as const;
type Variant = (typeof VARIANTS)[number]["id"];
const PARAM = "projects";
const PRODUCTION = /(^|\.)mihailobuilds\.com$/;
const isVariant = (v: string | null): v is Variant => VARIANTS.some((x) => x.id === v);

export function ProjectsSection() {
  const [variant, setVariant] = useState<Variant>("current");
  const [switcher, setSwitcher] = useState(false);

  useEffect(() => {
    const v = new URLSearchParams(location.search).get(PARAM);
    if (isVariant(v)) setVariant(v);
    setSwitcher(v !== null || !PRODUCTION.test(location.hostname));
  }, []);

  /* Switch in place: the section's top stays where it was on screen (or at
     the top, if it was scrolled past), so the two can be compared. */
  const choose = (v: Variant) => {
    const before = document.getElementById("projects")?.getBoundingClientRect().top ?? 0;
    flushSync(() => setVariant(v));
    const after = document.getElementById("projects")?.getBoundingClientRect().top ?? 0;
    window.scrollBy({ top: after - Math.max(before, 0), behavior: "instant" });
    const url = new URL(location.href);
    url.searchParams.set(PARAM, v);
    history.replaceState(history.state, "", url);
  };

  return (
    <>
      {variant === "link" ? <ProjectsFeatured /> : variant === "carousel" ? <ProjectsCarousel /> : <Projects />}
      {switcher ? (
        <div className="vswitch" role="group" aria-label="Projects layout (preview only)">
          <span className="vswitch__label">Projects layout</span>
          {VARIANTS.map((v) => (
            <button key={v.id} type="button" className="vswitch__btn" aria-pressed={variant === v.id} onClick={() => choose(v.id)}>
              <b>{v.key}</b>
              <span className="vswitch__long">{v.label}</span>
              <span className="vswitch__short">{v.short}</span>
            </button>
          ))}
          <button type="button" className="vswitch__close" aria-label="Hide the layout switcher" onClick={() => setSwitcher(false)}>
            ×
          </button>
        </div>
      ) : null}
    </>
  );
}
