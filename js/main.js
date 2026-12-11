// ==========================================================================
// main.js: shared behaviour loaded on every page
//
//   1. Mobile navigation menu
//   2. Footer year
//   3. Animated circuit-board background
//   4. Scroll reveal
//   5. Photo frame fallback
//   6. Accessible tabs
//
// Active-page highlighting needs no JavaScript: each page marks its own
// link with aria-current="page" in the HTML, and the CSS styles it.
// ==========================================================================

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. MOBILE NAVIGATION MENU
  // The button toggles the class "is-open" on the header. CSS shows or hides
  // the menu based on that class. aria-expanded tells screen readers whether
  // the menu is open.
  // ------------------------------------------------------------------------
  function initMobileMenu() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav__toggle");
    if (!header || !toggle) return;

    function setMenuOpen(isOpen) {
      header.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    }

    function isMenuOpen() {
      return header.classList.contains("is-open");
    }

    // Open or close when the button is clicked
    toggle.addEventListener("click", function () {
      setMenuOpen(!isMenuOpen());
    });

    // Close with the Escape key and return focus to the button
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isMenuOpen()) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    // Close when the user clicks anywhere outside the header
    document.addEventListener("click", function (event) {
      if (isMenuOpen() && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    // Close if the window is resized to desktop width while open
    const desktopQuery = window.matchMedia("(min-width: 769px)");
    desktopQuery.addEventListener("change", function (event) {
      if (event.matches) setMenuOpen(false);
    });
  }

  // ------------------------------------------------------------------------
  // 2. FOOTER YEAR
  // Keeps the copyright year current. The HTML already contains a year, so
  // the footer is still correct if JavaScript is turned off.
  // ------------------------------------------------------------------------
  function updateFooterYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach(function (element) {
      element.textContent = year;
    });
  }

  // ------------------------------------------------------------------------
  // 3. ANIMATED CIRCUIT-BOARD BACKGROUND
  //
  // How it works:
  //   a) Random PCB-style traces are generated on an invisible grid. Like real
  //      circuit boards, they run horizontally/vertically and bend at 45°.
  //   b) The traces are drawn ONCE onto an off-screen canvas (the "static
  //      layer"). Redrawing hundreds of lines every frame would waste power.
  //   c) Each animation frame copies that layer to the screen and draws a few
  //      small glowing "signals" travelling along the traces.
  //
  // Performance and accessibility:
  //   - The animation pauses when the browser tab is hidden.
  //   - With "reduce motion" turned on, only the still traces are drawn.
  //   - The number of traces scales with screen size, with an upper limit.
  // ------------------------------------------------------------------------
  function initCircuitBackground() {
    const canvas = document.querySelector(".circuit-bg");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Colours come from the CSS design tokens, so the theme lives in one place
    const rootStyles = getComputedStyle(document.documentElement);
    const TRACE_COLOR = rootStyles.getPropertyValue("--color-trace").trim() || "rgba(70, 140, 210, 0.13)";
    const PULSE_COLOR = rootStyles.getPropertyValue("--color-pulse").trim() || "#3ee0ff";

    const GRID = 32;          // grid cell size in CSS pixels
    const TAIL_LENGTH = 28;   // length of a signal's fading tail
    // The 8 directions on the grid: right, down-right, down, down-left, ...
    const DIRECTIONS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let traces = [];
    let pulses = [];
    let staticLayer = null;
    let animationId = null;
    let lastTime = 0;

    function randomBetween(min, max) {
      return min + Math.random() * (max - min);
    }

    function randomInt(min, max) {
      return Math.floor(randomBetween(min, max + 1));
    }

    // a) Build one trace as a list of points, plus the length of each segment
    function createTrace(columns, rows) {
      let x = randomInt(0, columns);
      let y = randomInt(0, rows);
      let direction = randomInt(0, 3) * 2;  // even index = straight direction
      const points = [[x * GRID, y * GRID]];
      const bends = randomInt(1, 3);

      for (let i = 0; i <= bends; i++) {
        // Straight run
        const runLength = randomInt(3, 9);
        x += DIRECTIONS[direction][0] * runLength;
        y += DIRECTIONS[direction][1] * runLength;
        points.push([x * GRID, y * GRID]);

        if (i < bends) {
          // Short 45° diagonal, then turn again to become straight
          const turn = Math.random() < 0.5 ? 1 : -1;
          direction = (direction + turn + 8) % 8;
          const diagonalLength = randomInt(1, 2);
          x += DIRECTIONS[direction][0] * diagonalLength;
          y += DIRECTIONS[direction][1] * diagonalLength;
          points.push([x * GRID, y * GRID]);
          // Same turn again = 90° corner; opposite turn = sideways "jog"
          const secondTurn = Math.random() < 0.5 ? turn : -turn;
          direction = (direction + secondTurn + 8) % 8;
        }
      }

      const lengths = [];
      let totalLength = 0;
      for (let i = 1; i < points.length; i++) {
        const length = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
        lengths.push(length);
        totalLength += length;
      }
      return { points: points, lengths: lengths, totalLength: totalLength };
    }

    // b) Draw all traces once onto an off-screen canvas
    function drawStaticLayer() {
      staticLayer = document.createElement("canvas");
      staticLayer.width = canvas.width;
      staticLayer.height = canvas.height;
      const layer = staticLayer.getContext("2d");
      layer.scale(pixelRatio, pixelRatio);
      layer.strokeStyle = TRACE_COLOR;
      layer.fillStyle = TRACE_COLOR;
      layer.lineWidth = 1.2;
      layer.lineJoin = "round";

      traces.forEach(function (trace) {
        const start = trace.points[0];
        const end = trace.points[trace.points.length - 1];

        layer.beginPath();
        layer.moveTo(start[0], start[1]);
        trace.points.slice(1).forEach(function (point) {
          layer.lineTo(point[0], point[1]);
        });
        layer.stroke();

        // Square solder pad at the start, round via at the end
        layer.fillRect(start[0] - 2.5, start[1] - 2.5, 5, 5);
        layer.beginPath();
        layer.arc(end[0], end[1], 3, 0, Math.PI * 2);
        layer.stroke();
      });

      // Fade the traces near the top centre, where page content sits
      const fade = layer.createRadialGradient(width / 2, height * 0.35, 0,
                                              width / 2, height * 0.35, Math.max(width, height) * 0.55);
      fade.addColorStop(0, "rgba(0, 0, 0, 0.55)");
      fade.addColorStop(1, "rgba(0, 0, 0, 0)");
      layer.globalCompositeOperation = "destination-out";
      layer.fillStyle = fade;
      layer.fillRect(0, 0, width, height);
    }

    // c) Signals ("pulses") that travel along the traces
    function createPulse() {
      const trace = traces[randomInt(0, traces.length - 1)];
      return {
        trace: trace,
        distance: -randomBetween(0, trace.totalLength),  // negative = start delayed
        speed: randomBetween(45, 100)                     // pixels per second
      };
    }

    // Find the x/y position at a given distance along a trace
    function pointAlong(trace, distance) {
      let remaining = Math.max(0, Math.min(distance, trace.totalLength));
      for (let i = 0; i < trace.lengths.length; i++) {
        if (remaining <= trace.lengths[i]) {
          const t = trace.lengths[i] === 0 ? 0 : remaining / trace.lengths[i];
          const a = trace.points[i];
          const b = trace.points[i + 1];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        remaining -= trace.lengths[i];
      }
      return trace.points[trace.points.length - 1];
    }

    function drawPulse(pulse) {
      if (pulse.distance < 0 || pulse.distance - TAIL_LENGTH > pulse.trace.totalLength) return;

      ctx.fillStyle = PULSE_COLOR;

      // Fading tail: small dots behind the head
      for (let i = 6; i >= 1; i--) {
        const point = pointAlong(pulse.trace, pulse.distance - i * (TAIL_LENGTH / 6));
        ctx.globalAlpha = 0.5 * (1 - i / 7);
        ctx.fillRect(point[0] - 1, point[1] - 1, 2, 2);
      }

      // Bright head with a soft glow
      if (pulse.distance <= pulse.trace.totalLength) {
        const head = pointAlong(pulse.trace, pulse.distance);
        ctx.globalAlpha = 0.15;
        ctx.beginPath();
        ctx.arc(head[0], head[1], 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(head[0], head[1], 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawFrame(time) {
      const seconds = Math.min((time - lastTime) / 1000, 0.05);  // cap after pauses
      lastTime = time;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(staticLayer, 0, 0);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      for (let i = 0; i < pulses.length; i++) {
        pulses[i].distance += pulses[i].speed * seconds;
        if (pulses[i].distance - TAIL_LENGTH > pulses[i].trace.totalLength) {
          pulses[i] = createPulse();  // finished: start a new signal elsewhere
        }
        drawPulse(pulses[i]);
      }

      animationId = requestAnimationFrame(drawFrame);
    }

    function startAnimation() {
      if (animationId !== null || reducedMotion.matches || document.hidden) return;
      lastTime = performance.now();
      animationId = requestAnimationFrame(drawFrame);
    }

    function stopAnimation() {
      if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    }

    // Draw just the still traces (used for reduced motion)
    function drawStillImage() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(staticLayer, 0, 0);
    }

    // (Re)build everything for the current window size
    function setup() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);  // cap for performance
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);

      const columns = Math.ceil(width / GRID);
      const rows = Math.ceil(height / GRID);
      const traceCount = Math.min(70, Math.max(12, Math.round((width * height) / 22000)));
      const pulseCount = Math.max(4, Math.round(traceCount / 6));

      traces = [];
      for (let i = 0; i < traceCount; i++) traces.push(createTrace(columns, rows));
      pulses = [];
      for (let i = 0; i < pulseCount; i++) pulses.push(createPulse());

      drawStaticLayer();
      drawStillImage();
    }

    setup();
    startAnimation();

    // Rebuild after resizing. Ignore small height changes, such as a
    // mobile browser's address bar appearing or disappearing.
    let resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        const widthChanged = window.innerWidth !== width;
        const heightChanged = Math.abs(window.innerHeight - height) > 120;
        if (widthChanged || heightChanged) setup();
      }, 200);
    });

    // Pause when the tab is hidden, to save battery
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAnimation();
      else startAnimation();
    });

    // React if the user changes their motion preference while on the page
    reducedMotion.addEventListener("change", function () {
      if (reducedMotion.matches) {
        stopAnimation();
        drawStillImage();
      } else {
        startAnimation();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 4. SCROLL REVEAL
  // Elements marked data-reveal fade up when they scroll into view.
  // Only elements that start BELOW the screen are hidden, so nothing that
  // is already visible flickers on page load. Skipped for reduced motion.
  // ------------------------------------------------------------------------
  function initScrollReveal() {
    const items = document.querySelectorAll("[data-reveal]");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (items.length === 0 || prefersReducedMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-hidden");
          observer.unobserve(entry.target);  // reveal once only
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (item) {
      if (item.getBoundingClientRect().top > window.innerHeight) {
        item.classList.add("is-hidden");
        observer.observe(item);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 5. PHOTO FRAME FALLBACK
  // If the photo inside a [data-photo-frame] cannot load (for example, it
  // has not been added yet), add .is-missing so CSS shows a placeholder
  // instead of a broken-image icon.
  // ------------------------------------------------------------------------
  function initPhotoFallback() {
    document.querySelectorAll("[data-photo-frame]").forEach(function (frame) {
      const image = frame.querySelector("img");
      if (!image) return;
      function markMissing() {
        frame.classList.add("is-missing");
      }
      // The image may already have failed before this script ran. A
      // lazy-loaded image that has not started loading yet also reports
      // complete with no size, but its currentSrc is still empty, so it
      // is not mistaken for a missing file.
      const alreadyFailed = image.complete && image.naturalWidth === 0 && image.currentSrc !== "";
      if (alreadyFailed) markMissing();
      else image.addEventListener("error", markMissing);
    });
  }

  // ------------------------------------------------------------------------
  // 6. ACCESSIBLE TABS
  // Markup: <div data-tabs data-tabs-label="...">, containing several
  // <div class="tabs__panel" id="..."> that each start with an
  // <h3 class="tabs__heading">. The tab buttons are created here from those
  // headings, so the HTML has no duplicated labels. Without JavaScript the
  // panels simply appear one after another.
  //
  // Follows the WAI-ARIA tabs pattern: role="tablist"/"tab"/"tabpanel",
  // aria-selected, and arrow / Home / End keys to move between tabs.
  // ------------------------------------------------------------------------
  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (container) {
      const panels = Array.from(container.querySelectorAll(":scope > .tabs__panel"));
      if (panels.length < 2) return;

      const list = document.createElement("div");
      list.className = "tabs__list";
      list.setAttribute("role", "tablist");
      list.setAttribute("aria-label", container.dataset.tabsLabel || "Sections");

      const tabs = panels.map(function (panel, index) {
        const heading = panel.querySelector(".tabs__heading");
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "tabs__tab";
        tab.id = panel.id + "-tab";
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-controls", panel.id);
        tab.textContent = heading ? heading.textContent : "Section " + (index + 1);

        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
        panel.tabIndex = 0;
        // The tab now shows the label; keep the heading for screen readers only
        if (heading) heading.classList.add("visually-hidden");

        list.appendChild(tab);
        return tab;
      });

      container.insertBefore(list, panels[0]);
      container.classList.add("is-enhanced");

      function selectTab(index, moveFocus) {
        tabs.forEach(function (tab, i) {
          const isSelected = i === index;
          tab.setAttribute("aria-selected", String(isSelected));
          tab.tabIndex = isSelected ? 0 : -1;  // only the active tab is in the Tab order
          panels[i].hidden = !isSelected;
        });
        if (moveFocus) tabs[index].focus();
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () {
          selectTab(index, false);
        });
      });

      // Keyboard: Left/Right arrows cycle, Home/End jump to first/last
      list.addEventListener("keydown", function (event) {
        const current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        let next = null;
        if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        if (next !== null) {
          event.preventDefault();
          selectTab(next, true);
        }
      });

      selectTab(0, false);
    });
  }

  // Run everything once the HTML has loaded
  initMobileMenu();
  updateFooterYear();
  initCircuitBackground();
  initScrollReveal();
  initPhotoFallback();
  initTabs();
})();
