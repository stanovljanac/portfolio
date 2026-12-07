/* The projects on the site. Stacks come from each project's own dependencies. */

export type Shot = { src: string; srcSet?: string; width: number; height: number };

export type Project = {
  slug: string;
  name: string;
  /** What kind of thing it is; shown above the name. */
  kind: string;
  /** One sentence: what it is. */
  desc: string;
  stack: string[];
  /** Live site. */
  url: string;
  /** Desktop screenshot, 16:10, top of the page. */
  shot: Shot;
  /** Its group on /projects/ (and its filter): the websites get full-width
      cards, every second one mirrored; the web apps share a row. */
  type: "website" | "app";
  /** Only on /projects/, not in the home page's carousel. */
  pageOnly?: boolean;
};

/* 16:10 WebP screenshots at 640/960/1280/1600 px (public/projects/README.txt). */
const webp = (slug: string): Shot => ({
  src: `/projects/${slug}-960.webp`,
  srcSet: [640, 960, 1280, 1600].map((w) => `/projects/${slug}-${w}.webp ${w}w`).join(", "),
  width: 1440,
  height: 900,
});

/* In the order they are shown, the one Mihailo chose (2026-12-03): the
   hair salon, the studio, the spa, then the web apps. The hero fans out
   the hair salon, Keeper and Invoice (Hero.tsx). */
export const PROJECTS: Project[] = [
  {
    slug: "mb-hair-salon",
    name: "MB Hair Salon",
    kind: "Business website",
    desc: "A complete website for a hair salon: services and prices, stylists, gallery, location and an appointment booking concept.",
    stack: ["Vite", "Three.js", "JavaScript"],
    url: "https://demohairsalon.mihailobuilds.com/",
    shot: webp("mb-hair-salon"),
    type: "website",
  },
  {
    slug: "web-studio-demo",
    name: "Northlane Studio",
    kind: "Web agency website",
    desc: "Professional website for a web agency that serves small businesses: work, services and starting prices, process, FAQ and a contact form.",
    stack: ["Vite", "React", "TypeScript"],
    url: "https://demostudio.mihailobuilds.com/",
    shot: webp("web-studio-demo"),
    type: "website",
  },
  {
    slug: "mb-spa-beauty",
    name: "MB Spa & Beauty",
    kind: "Business website",
    desc: "Website for a spa and beauty salon, designed to turn visitors into bookings. Guests explore every room in 3D, see each treatment with its price and call to book in one tap.",
    stack: ["Next.js", "Three.js", "Tailwind CSS", "MapLibre"],
    url: "https://mb-spa-beaty.vercel.app/",
    shot: webp("mb-spa-beauty"),
    type: "website",
  },
  {
    slug: "animated-tales",
    name: "Animated Tales",
    kind: "YouTube channel website",
    desc: "Website for a YouTube channel of history and myth, drawn by hand in 2D. A story map puts every episode where it happened, by era and region.",
    stack: ["JavaScript", "SVG", "CSS", "Cloudflare Pages"],
    url: "https://animatedtales.mihailobuilds.com/",
    shot: webp("animated-tales"),
    type: "website",
    pageOnly: true,
  },
  {
    slug: "mb-dental",
    name: "MB Dental",
    kind: "Business website",
    desc: "Professional website for a family dental care practice, built to turn visitors into booked appointments. Patients see each service with a fixed price, meet the doctors, drag a before-and-after slider through a treatment and have a friendly tooth guide them through the site.",
    stack: ["Vite", "React", "React Router", "Lottie"],
    url: "https://mb-dentalcare.vercel.app/",
    shot: webp("mb-dental"),
    type: "website",
    pageOnly: true,
  },
  {
    slug: "keeper",
    name: "Keeper",
    kind: "Web product",
    desc: "A 23-module guide to photographing your partner: the angles, light and timing behind phone photos worth posting.",
    stack: ["Next.js", "Supabase", "Tailwind CSS", "Resend"],
    url: "https://keeper.mihailobuilds.com/",
    shot: webp("keeper"),
    type: "app",
  },
  {
    slug: "invoice",
    name: "Invoice Generator",
    kind: "Web app for freelancers",
    desc: "Professional invoices in seconds, with tax handling, PDF export and sending to clients by email.",
    stack: ["Next.js", "Supabase", "Stripe", "Resend"],
    url: "https://invoice.mihailobuilds.com/",
    shot: webp("invoice"),
    type: "app",
  },
];

/* The bachelor thesis: no screenshot, but the pipeline it runs. */
export const THESIS = {
  name: "Accessibility CI Testing",
  kind: "Bachelor thesis",
  desc: "Automated accessibility testing for a web shop. Playwright goes through the key pages and flows, axe-core checks each one against WCAG, and GitHub Actions runs it all on every push and pull request.",
  flows: ["Home page", "Sign-up", "Adding a product", "Purchase"],
  pipeline: ["Push or pull request", "GitHub Actions", "Playwright", "axe-core", "Report and pass/fail"],
  stack: ["Playwright", "axe-core", "GitHub Actions"],
  repo: "https://github.com/stanovljanac/diplomski",
};
