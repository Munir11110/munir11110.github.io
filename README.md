# Munir Hazi | Personal Portfolio

Personal portfolio website built for the **SITE 1101 Principles of Information Systems** individual project at ADA University.

Built with HTML, CSS and vanilla JavaScript. Published on GitHub Pages: https://munir11110.github.io/

> 🚧 Work in progress. This README will be completed as the site is developed.

## Project structure

```
├── index.html        Home page
├── about.html        About page
├── projects.html     Projects page
├── journey.html      Interactive Resume: a résumé designed as a circuit board (bonus)
├── css/
│   ├── style.css     Shared styles for all pages (design tokens, nav, footer)
│   ├── home.css      Home page only
│   ├── about.css     About page only
│   ├── projects.css  Projects page only
│   └── journey.css   Journey page only
├── js/
│   ├── main.js       Shared behaviour for all pages
│   ├── projects.js   Logic gate simulator and click-to-play videos
│   └── journey.js    Circuit-board résumé: selection, traces, keyboard
└── assets/
    ├── images/       profile.jpg, and projects/ (video cover artwork)
    └── icons/        SVG icons (mh-monogram.svg: logo and favicon)
```

## Projects page

Each of the three team projects uses its YouTube video as the main visual
evidence. A video starts as a thumbnail with a play button; the player
(privacy-enhanced `youtube-nocookie.com`) only loads when the visitor clicks,
and nothing autoplays on page load. Without JavaScript the preview is a normal
link to YouTube, and a styled panel replaces any thumbnail that fails to load.

## Design system

All colours, fonts, spacing and animation timings are defined once as CSS custom
properties at the top of `css/style.css`. The visual language is based on
electrical engineering: PCB traces, IC-package frames with pins, and
datasheet-style labels. The animated circuit background is drawn on a
`<canvas>` by `js/main.js`; it pauses in hidden tabs and stays still for users
who prefer reduced motion.

## Interactive Resume

The résumé is drawn as a printed circuit board. Each of its seven sections is
a component (U1 to U6 and the J1 output connector); selecting one shows its
datasheet and lights up the traces to the components it is connected to.
`js/journey.js` measures the real layout and draws the traces as SVG, so they
fit any screen size. Arrow keys, Home and End move between components.
Without JavaScript, and when printed, all seven sections appear as a plain
résumé.

## Running locally

Open `index.html` in a browser, or use the VS Code **Live Server** extension.
