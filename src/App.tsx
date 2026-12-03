import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { ProjectsCarousel } from "./components/ProjectsCarousel";
import { About } from "./components/About";
import { Experience } from "./components/Experience";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { AllProjects } from "./components/AllProjects";
import { PreviewProvider } from "./components/Preview";

/* Two pages: home (/) and all projects (/projects/). */
export type Page = "home" | "projects";

export const pageFromPath = (path: string): Page => (/^\/projects(\/(index\.html)?)?$/.test(path) ? "projects" : "home");

export default function App({ page = "home" }: { page?: Page }) {
  return (
    <PreviewProvider page={page}>
      <div className="page">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav home={page === "home"} />
        <main id="main">
          {page === "projects" ? (
            <AllProjects />
          ) : (
            <>
              <Hero />
              <ProjectsCarousel />
              <About />
              <Experience />
              <Contact />
            </>
          )}
        </main>
        <Footer />
      </div>
    </PreviewProvider>
  );
}
