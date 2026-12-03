import { Button } from "../ds";
import { useScrolled } from "../hooks/useScrolled";
import { Logo } from "./Logo";

const LINKS = [
  { href: "#projects", label: "Projects" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
];

/* On another page (/projects/), the links lead to the sections of the home
   page, and Projects is the page itself. */
export function Nav({ home = true }: { home?: boolean }) {
  const scrolled = useScrolled();
  const base = home ? "" : "/";
  return (
    <header className={"nav" + (scrolled ? " is-scrolled" : "")}>
      <div className="nav__inner">
        <a className="nav__logo" href={home ? "#top" : "/"} aria-label={home ? "Mihailo Builds, back to top" : "Mihailo Builds, home page"}>
          <Logo size={34} />
        </a>
        <nav className="nav__links" aria-label="Sections">
          {LINKS.map((l) =>
            !home && l.href === "#projects" ? (
              <a key={l.href} className="nav__link" href="/projects/" aria-current="page">
                {l.label}
              </a>
            ) : (
              <a key={l.href} className="nav__link" href={base + l.href}>
                {l.label}
              </a>
            ),
          )}
        </nav>
        <Button as="a" href={base + "#contact"} variant="primary" size="sm" className="nav__cta">
          Contact
        </Button>
      </div>
    </header>
  );
}
