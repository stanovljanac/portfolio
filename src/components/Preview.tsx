import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { webp, type Project } from "../data/projects";

/* TEMPORARY, for choosing a version (2026-12-03). The Projects section is
   the carousel in all three; they differ in where the bachelor thesis goes
   and whether there is an "All projects" page:
     1  thesis on /projects/ only   carousel + "All projects" link
     2  thesis in Experience        the same, and the thesis card at the
                                    end of the Experience section
     3  no /projects/ page          Animated Tales in the carousel, the
                                    thesis card under About
   and in the screenshot of Animated Tales (the four `SHOTS`).
   ?v=1|2|3 and ?shot=banner|map|tale|episodes pick them; the choice is kept
   (localStorage) across both pages. The switcher at the bottom of the
   screen shows off production (localhost, Vercel previews) or with either
   parameter. The prerendered pages are version 1, the banner. Once one is
   chosen, this file and the others go. */
const VERSIONS = [
  { id: "1", label: "Thesis on All projects", short: "All projects" },
  { id: "2", label: "Thesis in Experience", short: "Experience" },
  { id: "3", label: "No All projects page", short: "No page" },
] as const;
const SHOTS = [
  { id: "banner", label: "Banner" },
  { id: "map", label: "Map" },
  { id: "tale", label: "Tale" },
  { id: "episodes", label: "Episodes" },
] as const;
type Version = (typeof VERSIONS)[number]["id"];
type ShotId = (typeof SHOTS)[number]["id"];
type State = { version: Version; shot: ShotId };

const DEFAULT: State = { version: "1", shot: "banner" };
const KEY = "mb-preview";
const PRODUCTION = /(^|\.)mihailobuilds\.com$/;
const isVersion = (v: unknown): v is Version => VERSIONS.some((x) => x.id === v);
const isShot = (v: unknown): v is ShotId => SHOTS.some((x) => x.id === v);

const Ctx = createContext<State>(DEFAULT);
export const usePreview = () => useContext(Ctx);

/* The project with the Animated Tales screenshot chosen. */
export function useTalesShot() {
  const { shot } = usePreview();
  return (p: Project): Project => (p.slug === "animated-tales" ? { ...p, shot: webp(`animated-tales-${shot}`) } : p);
}

/* The block at the top of the screen, so a switch keeps it in place. */
function topBlock() {
  const blocks = document.querySelectorAll<HTMLElement>("main > section, main > div, main section");
  return [...blocks].find((b) => b.getBoundingClientRect().bottom > 80) ?? null;
}

export function PreviewProvider({ page, children }: { page: "home" | "projects"; children: ReactNode }) {
  const [state, setState] = useState<State>(DEFAULT);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let saved: Partial<State> = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    } catch {}
    const v = q.get("v") ?? saved.version;
    const s = q.get("shot") ?? saved.shot;
    const next: State = { version: isVersion(v) ? v : DEFAULT.version, shot: isShot(s) ? s : DEFAULT.shot };
    setState(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setOpen(q.has("v") || q.has("shot") || !PRODUCTION.test(location.hostname));
  }, []);

  const choose = (next: Partial<State>) => {
    const block = topBlock();
    const before = block?.getBoundingClientRect().top ?? 0;
    const merged = { ...state, ...next };
    flushSync(() => setState(merged));
    if (block?.isConnected) window.scrollBy({ top: block.getBoundingClientRect().top - before, behavior: "instant" });
    try {
      localStorage.setItem(KEY, JSON.stringify(merged));
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set("v", merged.version);
    url.searchParams.set("shot", merged.shot);
    history.replaceState(history.state, "", url);
  };

  /* Home: the versions, and the screenshot only where Animated Tales is on
     the page (version 3). /projects/: the screenshot only. */
  const showVersions = page === "home";
  const showShots = page === "projects" || state.version === "3";

  return (
    <Ctx.Provider value={state}>
      {children}
      {open ? (
        <aside className="vswitch" aria-label="Preview only: version and screenshot">
          {showVersions ? (
            <div className="vswitch__group" role="group" aria-label="Version">
              <span className="vswitch__label">Version</span>
              {VERSIONS.map((v) => (
                <button key={v.id} type="button" className="vswitch__btn" aria-pressed={state.version === v.id} onClick={() => choose({ version: v.id })}>
                  <b>{v.id}</b>
                  <span className="vswitch__long">{v.label}</span>
                  <span className="vswitch__short">{v.short}</span>
                </button>
              ))}
            </div>
          ) : null}
          {showShots ? (
            <div className="vswitch__group" role="group" aria-label="Animated Tales screenshot">
              <span className="vswitch__label">Animated Tales</span>
              {SHOTS.map((s) => (
                <button key={s.id} type="button" className="vswitch__btn" aria-pressed={state.shot === s.id} onClick={() => choose({ shot: s.id })}>
                  {s.label}
                </button>
              ))}
            </div>
          ) : null}
          <button type="button" className="vswitch__close" aria-label="Hide the switcher" onClick={() => setOpen(false)}>
            ×
          </button>
        </aside>
      ) : null}
    </Ctx.Provider>
  );
}
