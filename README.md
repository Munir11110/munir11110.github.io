# Munir Hazi | Personal Portfolio

Personal portfolio website built for the **SITE 1101 Principles of Information
Systems** individual project at **ADA University**.

| | |
|---|---|
| **Student** | Munir Hazi |
| **Program** | Electrical Engineering, ADA University, Class of 2030 |
| **Course** | SITE 1101 · Principles of Information Systems |
| **Live website** | https://munir11110.github.io/ |
| **Repository** | https://github.com/Munir11110/munir11110.github.io |

## Overview

The website introduces who I am, my background and interests, and the three
team projects I completed for SITE 1101. Its visual design is inspired by
electrical engineering, the field I study: dark navy and black surfaces with
electric blue and cyan accents, printed-circuit-board traces, chip-package
frames with pins, and datasheet-style labels. It is written in plain HTML, CSS
and JavaScript, with no frameworks or build step, and is published with
GitHub Pages.

## Pages

| Page | File | Contents |
|---|---|---|
| **Home** | `index.html` | Introduction with my profile photograph in a microchip-style frame, quick facts, an overview of my education, skills, career focus and interests, and links to the three projects. |
| **About Me** | `about.html` | My journey from Baku to ADA University, current education, interests, core strengths and aspirations toward semiconductor engineering. |
| **Projects** | `projects.html` | The three SITE 1101 projects completed with Team 48: **Logic Gates**, **Hour of Code** (School No. 6) and the **Line-Following Robot**. Each shows the team's work and my personal contribution separately, with skills and the project video. |
| **Interactive Resume** | `journey.html` | An interactive résumé designed as a printed circuit board (the bonus task). |

## Interactive features

- **Animated circuit background** on every page, drawn on a `<canvas>`. Signal
  pulses travel along the traces; the animation pauses in hidden tabs and stays
  still for visitors who prefer reduced motion.
- **Interactive Resume as a circuit board.** Seven components (U1 to U6 and the
  J1 output connector) hold the sections of my résumé. Selecting one opens its
  datasheet, lights up the traces to the components it is connected to, and
  explains what each connection means. Traces are drawn as SVG from the
  measured layout, so they fit every screen size.
- **Click-to-play project videos.** Each video starts as a preview; the player
  (privacy-enhanced `youtube-nocookie.com`) loads only when clicked, and nothing
  plays automatically.
- **Logic gate simulator** on the Projects page: choose AND, OR or NOT, switch
  the inputs, and the diagram, output and truth table update.
- **Responsive navigation** with a mobile menu, scroll-reveal effects and smooth
  page transitions in supporting browsers.

## Accessibility

- Semantic HTML, one `h1` per page, a "Skip to main content" link and
  descriptive `alt` text.
- Every control works with the keyboard and shows a visible focus outline. On
  the Interactive Resume, arrow keys, Home and End move between components.
- Text colours were chosen and checked for readable contrast (WCAG AA) against
  the dark background.
- `prefers-reduced-motion` is respected across the site.
- Without JavaScript, all content stays readable: the Interactive Resume shows
  every section as a plain résumé and video previews link to YouTube.

## Technologies

- **HTML5** for structure and content
- **CSS3**: custom properties (design tokens), Grid, Flexbox, media queries
- **Vanilla JavaScript** (no libraries): Canvas API, SVG, IntersectionObserver,
  ResizeObserver
- **Google Fonts**: Space Grotesk, IBM Plex Sans, JetBrains Mono
- **YouTube** privacy-enhanced embeds for the project videos
- **Git and GitHub** for version control; **GitHub Pages** for hosting

## Repository structure

```
├── index.html          Home page
├── about.html          About Me page
├── projects.html       Projects page
├── journey.html        Interactive Resume (circuit-board résumé)
├── css/
│   ├── style.css       Shared styles: design tokens, navigation, footer, components
│   ├── home.css        Home page only
│   ├── about.css       About page only
│   ├── projects.css    Projects page only
│   └── journey.css     Interactive Resume only
├── js/
│   ├── main.js         Shared: mobile menu, circuit background, scroll reveal
│   ├── projects.js     Logic gate simulator and click-to-play videos
│   └── journey.js      Interactive Resume: selection, traces, keyboard
└── assets/
    ├── images/
    │   ├── profile.jpg                 Profile photograph (optimized, metadata removed)
    │   └── projects/hour-of-code-cover.svg   Cover artwork for the Hour of Code video
    └── icons/
        └── mh-monogram.svg  MH logo, also used as the favicon
```

Each page loads the shared `style.css` and `main.js` plus its own CSS and
JavaScript file, so page-specific code stays separate.

## Running locally

No installation or build step is needed.

1. Clone the repository:
   `git clone https://github.com/Munir11110/munir11110.github.io.git`
2. Open `index.html` in a web browser, or, in Visual Studio Code, right-click
   `index.html` and choose **Open with Live Server** (Live Server extension).

The project videos need an internet connection, and YouTube players may not
start when the page is opened directly from a file; they work on the live site
and through Live Server.

## AI assistance disclosure

This website was developed with the help of **Claude Code** (Anthropic's AI
coding assistant, model Claude Opus 5.5). I directed the work phase by phase: I set the requirements, design direction
and privacy rules, provided all personal and project information, reviewed
each stage, and approved every push to GitHub. The assistant proposed the
structure, wrote and explained the code, and tested it. Commits created with
its help carry a `Co-Authored-By: Claude` line.

All personal details and project facts on the site come from me; none were
generated by AI. The complete AI development conversation is submitted
separately as a Markdown file and is intentionally not stored in this public
repository.

## Known limitations

- **Project photographs:** the Projects page uses the project videos as its main
  visual evidence instead of separate photographs. The Hour of Code video uses
  a circuit-style cover so the participating students are not shown.
- **External services:** the videos depend on YouTube, and the Logic Gates and
  Line-Following Robot previews load their thumbnails from YouTube's image
  server when the page opens. Fonts load from Google Fonts.
- **Testing:** the site was tested in Microsoft Edge at desktop, tablet and phone
  sizes (including automated tests and keyboard checks), but not on every
  browser, on physical phones or with a screen reader.

## Credits

- Projects completed with **Team 48**: Sinan Tahirov (Team Leader), Omar Haziyev,
  Munir Hazi and Huseyn Babayev.
- The logo, circuit artwork, icons and Hour of Code cover are original SVG and
  CSS created for this site, except the GitHub logo in the footer, which is
  GitHub's own mark.
- The video thumbnails for the Logic Gates and Line-Following Robot projects are
  YouTube's images of the team's own videos.

© 2026 Munir Hazi. All rights reserved.
