import { useEffect, useRef, useState } from "react";
import { SHOWCASE, THESIS, type Project } from "../data/projects";
import { motionOK } from "../lib/motion";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { ProjectCard, ThesisCard } from "./Projects";

/* Variant C of the Projects section: one project per slide, a larger card
   than the full-width ones, every project and the thesis. The track is a
   horizontal scroll-snap strip (so touch swipes and trackpads work
   natively); the arrows and dots scroll it, and the slide shown follows its
   scroll position. The arrows sit at the card's middle, left and right (on
   phones under it, by the dots), so a whole card is in view while
   switching. On wide screens the neighbouring slides show, dimmed, in the
   side margins; a click on one brings it in. */
type Item = Project | "thesis";
const SLIDES: Item[] = [...SHOWCASE, "thesis"];
const LAST = SLIDES.length - 1;
const nameOf = (it: Item) => (it === "thesis" ? THESIS.name : it.name);

function Arrow({ dir, index, go, className }: { dir: -1 | 1; index: number; go: (i: number) => void; className: string }) {
  const prev = dir < 0;
  return (
    <button
      type="button"
      className={`carousel__btn ${className}`}
      onClick={() => go(index + dir)}
      disabled={prev ? index === 0 : index === LAST}
      aria-label={prev ? "Previous project" : "Next project"}
    >
      {prev ? <ArrowLeftIcon /> : <ArrowRightIcon />}
    </button>
  );
}

export function ProjectsCarousel() {
  const wrap = useRef<HTMLDivElement>(null);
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

  /* The shown slide's height, as --h on the track: on phones, where the
     cards differ most (the thesis is twice as tall), the others are cut to
     it, so the track is as tall as the card in view (site.css). */
  useEffect(() => {
    const el = track.current;
    const slide = slides()[index]?.querySelector<HTMLElement>(".carousel__slide");
    if (!el || !slide || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(() => el.style.setProperty("--h", `${slide.offsetHeight}px`));
    ro.observe(slide);
    return () => ro.disconnect();
  }, [index]);

  /* If the top of the card has scrolled out of view (on phones, where the
     card is taller than the screen and the arrows are under it), the page
     goes back to it, so the next card is seen from its top. */
  const go = (i: number) => {
    const el = track.current;
    const all = slides();
    if (!el || !all.length) return;
    const n = Math.min(LAST, Math.max(0, i));
    const behavior = motionOK() ? "smooth" : "instant";
    el.scrollTo({ left: all[n].offsetLeft - all[0].offsetLeft, behavior });
    const box = wrap.current;
    if (box && box.getBoundingClientRect().top < 24) box.scrollIntoView({ behavior });
  };

  return (
    <section id="projects" className="section section--alt" aria-labelledby="projects-title" aria-roledescription="carousel">
      <div className="container">
        <div className="section__head">
          <h2 id="projects-title" className="section__title">
            Projects
          </h2>
        </div>
      </div>

      <div className="carousel" ref={wrap}>
        <div className="carousel__track" ref={track}>
          {SLIDES.map((it, s) => (
            <div key={s} className={"carousel__item" + (s === index ? " is-active" : "")}>
              <div className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${s + 1} of ${SLIDES.length}: ${nameOf(it)}`}>
                {it === "thesis" ? <ThesisCard /> : <ProjectCard p={it} wide />}
              </div>
              {s !== index ? (
                <button type="button" className="carousel__peek" tabIndex={-1} aria-hidden="true" onClick={() => go(s)} />
              ) : null}
            </div>
          ))}
        </div>
        <Arrow dir={-1} index={index} go={go} className="carousel__side carousel__side--prev" />
        <Arrow dir={1} index={index} go={go} className="carousel__side carousel__side--next" />
      </div>

      <div className="container carousel__foot">
        <Arrow dir={-1} index={index} go={go} className="carousel__under" />
        <div className="carousel__dots">
          {SLIDES.map((it, s) => (
            <button
              key={s}
              type="button"
              className="carousel__dot"
              aria-label={`Show ${nameOf(it)}`}
              aria-current={s === index ? "true" : undefined}
              onClick={() => go(s)}
            />
          ))}
        </div>
        <Arrow dir={1} index={index} go={go} className="carousel__under" />
      </div>
      <p className="sr-only" aria-live="polite">
        {`Projects, slide ${index + 1} of ${SLIDES.length}: ${nameOf(SLIDES[index])}`}
      </p>
    </section>
  );
}
