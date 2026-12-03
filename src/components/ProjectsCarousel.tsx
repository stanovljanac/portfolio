import { useEffect, useRef, useState } from "react";
import { PROJECTS } from "../data/projects";
import { motionOK } from "../lib/motion";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { ProjectCard } from "./Projects";

/* The Projects section: a carousel, one project per slide, then a link to
   /projects/. The track is a horizontal scroll-snap strip, so touch swipes
   and trackpads move it natively, and the slide shown follows its scroll
   position. The arrows sit at the card's middle, left and right (on phones
   under it, by the dots), so a whole card is in view while switching. On
   wide screens the neighbouring slides show, dimmed, in the side margins; a
   click on one brings it in.

   Arrows and dots do not use the browser's smooth scroll: Chromium's
   starts slowly, then moves the card up to ~140px a frame, which reads as
   a jerk on a large screenshot. The track jumps to the slide at once, and
   the slides are drawn where they were and glide in (a transform animation,
   which the GPU runs) on an ease-in-out curve with a low top speed, the
   same in every browser. Only the slides' faces move, never the snap
   areas, so scroll snapping is not disturbed. */
const EASE = "cubic-bezier(0.37, 0, 0.63, 1)";

/* Animated Tales is on /projects/ only. */
const SLIDES = PROJECTS.filter((p) => !p.pageOnly);
const LAST = SLIDES.length - 1;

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
  const glide = useRef<Animation[]>([]);
  const [index, setIndex] = useState(0);

  const items = () => [...(track.current?.children ?? [])] as HTMLElement[];
  const faces = () => items().map((it) => it.querySelector<HTMLElement>(".carousel__slide")!);
  const stop = () => {
    glide.current.forEach((a) => a.finish());
    glide.current = [];
  };

  /* The slide shown is the one the track is scrolled to, however it got
     there: arrows, dots, a swipe, a trackpad or keyboard focus. */
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const [a, b] = items();
        const step = b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
        setIndex(Math.min(LAST, Math.max(0, Math.round(el.scrollLeft / step))));
      });
    };
    /* A swipe or a sideways trackpad scroll takes over from a glide. */
    const onPointer = (e: PointerEvent) => e.pointerType !== "mouse" && stop();
    const onWheel = (e: WheelEvent) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && stop();
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onPointer, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onPointer);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* Slides out of view can't be focused or clicked (their peek button can). */
  useEffect(() => {
    faces().forEach((face, i) => face.toggleAttribute("inert", i !== index));
  }, [index]);

  /* The shown slide's height, as --h on the track: on phones, where the
     cards differ in height, the others are cut to it, so the track is as
     tall as the card in view (site.css). */
  useEffect(() => {
    const el = track.current;
    const face = faces()[index];
    if (!el || !face || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(() => el.style.setProperty("--h", `${face.offsetHeight}px`));
    ro.observe(face);
    return () => ro.disconnect();
  }, [index]);

  /* The screenshots load and decode before the carousel is reached, so a
     slide never comes in blank. */
  useEffect(() => {
    const box = wrap.current;
    if (!box || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        box.querySelectorAll<HTMLImageElement>("img[loading='lazy']").forEach((img) => {
          img.loading = "eager";
          img.decode?.().catch(() => {});
        });
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  /* How far the faces are drawn from their place, mid-glide. */
  const drift = () => {
    const face = faces()[0];
    if (!face || !glide.current.length) return 0;
    const t = getComputedStyle(face).transform;
    return t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
  };

  /* If the top of the card has scrolled out of view (on phones, where the
     card is taller than the screen and the arrows are under it), the page
     goes back to it, so the next card is seen from its top. */
  const go = (i: number) => {
    const el = track.current;
    const all = items();
    if (!el || !all.length) return;
    const n = Math.min(LAST, Math.max(0, i));
    const from = drift();
    glide.current.forEach((a) => a.cancel());
    glide.current = [];
    const before = el.scrollLeft;
    el.scrollTo({ left: all[n].offsetLeft - all[0].offsetLeft, behavior: "instant" });
    const shift = el.scrollLeft - before + from;
    setIndex(n);
    if (motionOK() && Math.abs(shift) >= 1) {
      /* 650ms for one card, a little longer for a jump across several. */
      const cards = Math.abs(shift) / (all[0].offsetWidth || 1);
      const duration = Math.min(1000, 520 + 130 * cards);
      glide.current = faces().map((face) =>
        face.animate([{ transform: `translateX(${shift}px)` }, { transform: "translateX(0)" }], { duration, easing: EASE }),
      );
    }
    const box = wrap.current;
    if (box && box.getBoundingClientRect().top < 24) box.scrollIntoView({ behavior: motionOK() ? "smooth" : "instant" });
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
          {SLIDES.map((p, s) => (
            <div key={p.slug} className={"carousel__item" + (s === index ? " is-active" : "")}>
              <div className="carousel__slide" role="group" aria-roledescription="slide" aria-label={`${s + 1} of ${SLIDES.length}: ${p.name}`}>
                <ProjectCard p={p} wide />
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

      <div className="container">
        <div className="carousel__foot">
          <Arrow dir={-1} index={index} go={go} className="carousel__under" />
          <div className="carousel__dots">
            {SLIDES.map((p, s) => (
              <button
                key={p.slug}
                type="button"
                className="carousel__dot"
                aria-label={`Show ${p.name}`}
                aria-current={s === index ? "true" : undefined}
                onClick={() => go(s)}
              />
            ))}
          </div>
          <Arrow dir={1} index={index} go={go} className="carousel__under" />
        </div>
        <p className="all-link">
          <a href="/projects/">
            All projects
            <ArrowRightIcon />
          </a>
        </p>
        <p className="sr-only" aria-live="polite">
          {`Projects, slide ${index + 1} of ${SLIDES.length}: ${SLIDES[index].name}`}
        </p>
      </div>
    </section>
  );
}
