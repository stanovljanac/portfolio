import { useEffect, useRef, useState, type ReactNode } from "react";
import { PROJECTS, THESIS, type Project } from "../data/projects";
import { motionOK } from "../lib/motion";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { ProjectCard, ThesisCard } from "./Projects";

/* Variant C of the Projects section: every project, two per slide, in the
   layout of the full-width cards. The track is a horizontal scroll-snap
   strip (so touch swipes and trackpads work natively); the arrows and dots
   scroll it, and the slide shown follows its scroll position. On wide
   screens the neighbouring slides show, dimmed, in the side margins; a
   click on one brings it in. */
type Item = Project | "thesis";
const ITEMS: Item[] = [...PROJECTS, "thesis"];
const PER_SLIDE = 2;
const SLIDES: Item[][] = [];
for (let i = 0; i < ITEMS.length; i += PER_SLIDE) SLIDES.push(ITEMS.slice(i, i + PER_SLIDE));
const LAST = SLIDES.length - 1;
const names = (items: Item[]) => items.map((it) => (it === "thesis" ? THESIS.name : it.name)).join(" and ");
const pad = (n: number) => String(n).padStart(2, "0");

/* Previous and next, with `children` (the dots) between them. */
function Arrows({ index, go, children }: { index: number; go: (i: number) => void; children?: ReactNode }) {
  return (
    <>
      <button type="button" className="carousel__btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous projects">
        <ArrowLeftIcon />
      </button>
      {children}
      <button type="button" className="carousel__btn" onClick={() => go(index + 1)} disabled={index === LAST} aria-label="Next projects">
        <ArrowRightIcon />
      </button>
    </>
  );
}

export function ProjectsCarousel() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const slides = () => [...(track.current?.children ?? [])] as HTMLElement[];

  /* The slide shown is the one the track is scrolled to, however it got
     there: arrows, dots, a swipe, a trackpad or keyboard focus. */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const [a, b] = slides();
        const step = b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
        setIndex(Math.min(LAST, Math.max(0, Math.round(el.scrollLeft / step))));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* Slides out of view can't be focused or clicked (their peek button can). */
  useEffect(() => {
    slides().forEach((item, i) => item.querySelector(".carousel__slide")?.toggleAttribute("inert", i !== index));
  }, [index]);

  /* `fromFoot`: the controls under the slides also bring the section's top
     back into view, where the new slide starts. */
  const go = (i: number, fromFoot = false) => {
    const el = track.current;
    const all = slides();
    if (!el || !all.length) return;
    const n = Math.min(LAST, Math.max(0, i));
    const behavior = motionOK() ? "smooth" : "instant";
    el.scrollTo({ left: all[n].offsetLeft - all[0].offsetLeft, behavior });
    const top = section.current;
    if (fromFoot && top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior });
  };

  return (
    <section ref={section} id="projects" className="section section--alt" aria-labelledby="projects-title" aria-roledescription="carousel">
      <div className="container">
        <div className="section__head carousel__head">
          <h2 id="projects-title" className="section__title">
            Projects
          </h2>
          <div className="carousel__nav">
            <p className="carousel__count" aria-hidden="true">
              <b>{pad(index + 1)}</b> / {pad(SLIDES.length)}
            </p>
            <Arrows index={index} go={go} />
          </div>
        </div>
      </div>

      <div className="carousel__track" ref={track}>
        {SLIDES.map((items, s) => (
          <div key={s} className={"carousel__item" + (s === index ? " is-active" : "")}>
            <div className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${s + 1} of ${SLIDES.length}: ${names(items)}`}>
              {items.map((it, i) =>
                it === "thesis" ? <ThesisCard key="thesis" /> : <ProjectCard key={it.slug} p={it} wide flip={i % 2 === 1} />,
              )}
            </div>
            {s !== index ? (
              <button type="button" className="carousel__peek" tabIndex={-1} aria-hidden="true" onClick={() => go(s)} />
            ) : null}
          </div>
        ))}
      </div>

      <div className="container carousel__foot">
        <Arrows index={index} go={(i) => go(i, true)}>
          <div className="carousel__dots">
            {SLIDES.map((items, s) => (
              <button
                key={s}
                type="button"
                className="carousel__dot"
                aria-label={`Show ${names(items)}`}
                aria-current={s === index ? "true" : undefined}
                onClick={() => go(s, true)}
              />
            ))}
          </div>
        </Arrows>
      </div>
      <p className="sr-only" aria-live="polite">
        {`Projects, slide ${index + 1} of ${SLIDES.length}: ${names(SLIDES[index])}`}
      </p>
    </section>
  );
}
