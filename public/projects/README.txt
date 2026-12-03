Project screenshots used on the site (src/data/projects.ts).

  web-studio-demo-{640,960,1280,1600}.webp   Web Studio Demo: the hero with the
                                             nav, from a local build of the demo
                                             repo (F:\AI\web-studio-demo), the
                                             demo notice closed
  mb-hair-salon-{640,960,1280,1600}.webp     MB Hair Salon (the booking section)
  mb-spa-beauty-{640,960,1280,1600}.webp     MB Spa & Beauty: the pool hero with
                                             the nav, without the white info bar
                                             (window 101 px taller, top 900 kept),
                                             from the live site
  keeper-{640,960,1280,1600}.webp            Keeper
  invoice-{640,960,1280,1600}.webp           Invoice Generator: my own dashboard,
                                             the live app needs a login
  animated-tales-{banner,map,tale,episodes}-{640,960,1280,1600}.webp
                                             Animated Tales, four candidates
                                             while Mihailo picks one (2026-12-03,
                                             src/components/Preview.tsx): the
                                             banner hero, the story map opened,
                                             the Marathon tale open on the map,
                                             the Episodes section; from the live
                                             site. The chosen one becomes
                                             animated-tales-{w}.webp, the rest go

Format
  Desktop 1440x900 @2x, cut to 16:10, WebP at 640/960/1280/1600 px.
  The webp() helper in src/data/projects.ts builds src (the 960 file) and
  srcset from the slug. Cards show the top of the image (object-position: top)
  in a 16:10 browser frame drawn in CSS.

The WebP files come from scripts/capture-projects.mjs on the business-site
branch (claude/loving-noether-cqi5ff), except web-studio-demo, mb-spa-beauty
and animated-tales-*: 1440x900 @2x Playwright screenshots exported with
sharp at the same settings (WebP quality 82, smartSubsample, effort 6).
