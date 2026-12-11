# Munir Hazi | Personal Portfolio

Personal portfolio website built for the **SITE 1101 Principles of Information Systems** individual project at ADA University.

Built with HTML, CSS and vanilla JavaScript. Published on GitHub Pages: https://munir11110.github.io/

> 🚧 Work in progress. This README will be completed as the site is developed.

## Project structure

```
├── index.html        Home page
├── about.html        About page
├── projects.html     Projects page
├── journey.html      Interactive gamified résumé (bonus)
├── css/
│   ├── style.css     Shared styles for all pages (design tokens, nav, footer)
│   ├── home.css      Home page only
│   ├── about.css     About page only
│   ├── projects.css  Projects page only
│   └── journey.css   Journey page only
├── js/
│   ├── main.js       Shared behaviour for all pages
│   ├── projects.js   Logic gate simulator and click-to-play videos
│   └── journey.js    Game logic for the journey page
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

## Running locally

Open `index.html` in a browser, or use the VS Code **Live Server** extension.
