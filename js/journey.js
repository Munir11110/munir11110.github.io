// ==========================================================================
// journey.js: the interactive circuit-board résumé (journey.html only)
//
//   1. Circuit data: what each trace connects and what it means
//   2. Drawing the traces (they adapt to the board's layout)
//   3. Selecting components
//   4. Keyboard navigation and "Show all sections"
//   5. Start-up
//
// Without JavaScript the board stays hidden and every section is shown as
// a normal résumé, so nothing here is needed to read the content.
// ==========================================================================

(function () {
  "use strict";

  const pcb = document.querySelector("[data-pcb]");
  if (!pcb) return;

  const board = pcb.querySelector("[data-board]");
  const svg = pcb.querySelector("[data-traces]");
  const readout = document.querySelector("[data-readout]");
  const status = pcb.querySelector("[data-status]");
  const showAllButton = pcb.querySelector("[data-show-all]");
  const parts = Array.from(pcb.querySelectorAll("[data-part]"));
  const panels = Array.from(readout.querySelectorAll("[data-panel]"));
  const readoutHome = readout.parentElement;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const mobileQuery = window.matchMedia("(max-width: 640px)");
  const sideBySideQuery = window.matchMedia("(min-width: 1080px)");

  // ------------------------------------------------------------------------
  // 1. CIRCUIT DATA
  // Each trace joins two components and says why they are connected.
  // route: how it is drawn on the full board
  //   "z"     out of the right side, across a gap, into the left side
  //   "v"     straight up or down between components in the same column
  //   "under" along the bottom edge of the board
  // ------------------------------------------------------------------------
  const TRACES = [
    { from: "intro",     to: "education", route: "z",     meaning: "My background leads into the schools that shaped me" },
    { from: "intro",     to: "interests", route: "z",     meaning: "Who I am drives what I am passionate about" },
    { from: "education", to: "skills",    route: "z",     meaning: "Electrical Engineering studies build my technical skills" },
    { from: "education", to: "strengths", route: "z",     meaning: "Nine schools, including two years in the United States, built my adaptability" },
    { from: "skills",    to: "projects",  route: "v",     meaning: "Skills put into practice in my SITE 1101 projects" },
    { from: "strengths", to: "projects",  route: "v",     meaning: "Teamwork in Team 48 made the projects possible" },
    { from: "projects",  to: "ambitions", route: "z",     meaning: "Engineering foundations on the way to semiconductor engineering" },
    { from: "interests", to: "ambitions", route: "under", meaning: "My interest in semiconductors and chip design defines my career goal" }
  ];

  const partById = {};
  parts.forEach(function (part) { partById[part.dataset.part] = part; });

  const nameOf = function (id) {
    const part = partById[id];
    return part.querySelector(".part__ref").textContent + " " + part.querySelector(".part__name").textContent;
  };

  let selectedId = null;
  let traceElements = [];  // one <g> per trace, same order as TRACES

  // ------------------------------------------------------------------------
  // 2. DRAWING THE TRACES
  // Positions are measured from the real layout, so the traces always meet
  // the components, whatever the screen size.
  // ------------------------------------------------------------------------

  // Rectangle of a component relative to the board
  function box(id) {
    const b = board.getBoundingClientRect();
    const r = partById[id].getBoundingClientRect();
    return {
      left: r.left - b.left, right: r.right - b.left,
      top: r.top - b.top, bottom: r.bottom - b.top,
      cx: r.left - b.left + r.width / 2, cy: r.top - b.top + r.height / 2
    };
  }

  // Spreads several traces leaving the same side of a component, so they
  // run in parallel instead of on top of each other
  function makePortAllocator() {
    const counts = {};
    const used = {};
    return {
      reserve: function (id, side) { const k = id + side; counts[k] = (counts[k] || 0) + 1; },
      next: function (id, side) {
        const k = id + side;
        used[k] = (used[k] || 0) + 1;
        return (used[k] - 1 - (counts[k] - 1) / 2) * 14;  // offsets like -7, +7
      }
    };
  }

  // Builds an SVG path through the points, with 45-degree chamfered corners
  // like real PCB traces
  function chamferedPath(points) {
    const pts = points.filter(function (p, i) {
      const prev = points[i - 1];
      return !prev || Math.abs(prev.x - p.x) > 0.5 || Math.abs(prev.y - p.y) > 0.5;
    });
    let d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], c = pts[i], n = pts[i + 1];
      const lenIn = Math.hypot(c.x - a.x, c.y - a.y);
      const lenOut = Math.hypot(n.x - c.x, n.y - c.y);
      const cut = Math.min(12, lenIn / 2, lenOut / 2);
      const p1 = { x: c.x - (c.x - a.x) / lenIn * cut, y: c.y - (c.y - a.y) / lenIn * cut };
      const p2 = { x: c.x + (n.x - c.x) / lenOut * cut, y: c.y + (n.y - c.y) / lenOut * cut };
      d += " L" + p1.x.toFixed(1) + " " + p1.y.toFixed(1) + " L" + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
    }
    const last = pts[pts.length - 1];
    return d + " L" + last.x.toFixed(1) + " " + last.y.toFixed(1);
  }

  // Works out the corner points of every trace for the current layout
  function routeAll() {
    const ports = makePortAllocator();
    const boardHeight = board.clientHeight;

    if (mobileQuery.matches) {
      // Phone layout: components are stacked; every trace runs down a bus
      // on the left edge, each in its own lane
      TRACES.forEach(function (t) { ports.reserve(t.from, "L"); ports.reserve(t.to, "L"); });
      return TRACES.map(function (t, i) {
        const s = box(t.from), e = box(t.to);
        const lane = 10 + (i % 4) * 5;
        const sy = s.cy + ports.next(t.from, "L") / 2;
        const ey = e.cy + ports.next(t.to, "L") / 2;
        return [{ x: s.left, y: sy }, { x: lane, y: sy }, { x: lane, y: ey }, { x: e.left, y: ey }];
      });
    }

    TRACES.forEach(function (t) {
      if (t.route === "z") { ports.reserve(t.from, "R"); ports.reserve(t.to, "L"); }
    });
    return TRACES.map(function (t) {
      const s = box(t.from), e = box(t.to);
      if (t.route === "v") {
        const x = (s.cx + e.cx) / 2;
        return s.cy < e.cy
          ? [{ x: x, y: s.bottom }, { x: x, y: e.top }]
          : [{ x: x, y: s.top }, { x: x, y: e.bottom }];
      }
      if (t.route === "under") {
        const busY = boardHeight - 22;
        return [{ x: s.cx, y: s.bottom }, { x: s.cx, y: busY }, { x: e.cx, y: busY }, { x: e.cx, y: e.bottom }];
      }
      const sy = s.cy + ports.next(t.from, "R");
      const ey = e.cy + ports.next(t.to, "L");
      const midX = (s.right + e.left) / 2;
      return [{ x: s.right, y: sy }, { x: midX, y: sy }, { x: midX, y: ey }, { x: e.left, y: ey }];
    });
  }

  function svgEl(name, attrs) {
    const el = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function drawTraces() {
    const w = board.clientWidth, h = board.clientHeight;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.textContent = "";

    traceElements = routeAll().map(function (points, i) {
      const d = chamferedPath(points);
      const g = svgEl("g", { "class": "trace" });
      g.appendChild(svgEl("path", { "class": "trace__line", d: d }));
      // A short bright dash that travels along the trace (the "signal")
      const pulse = svgEl("path", { "class": "trace__pulse", d: d, pathLength: "100" });
      pulse.style.setProperty("--pulse-duration", (5 + (i % 4) * 0.9) + "s");
      pulse.style.setProperty("--pulse-delay", (-i * 0.7) + "s");
      g.appendChild(pulse);
      // Solder pads at both ends
      const first = points[0], last = points[points.length - 1];
      g.appendChild(svgEl("circle", { "class": "trace__pad", cx: first.x, cy: first.y, r: 3.5 }));
      g.appendChild(svgEl("circle", { "class": "trace__pad", cx: last.x, cy: last.y, r: 3.5 }));
      svg.appendChild(g);
      return g;
    });
    applyHighlight();
  }

  // ------------------------------------------------------------------------
  // 3. SELECTING COMPONENTS
  // ------------------------------------------------------------------------
  function connectionsOf(id) {
    return TRACES.map(function (t, i) { return { trace: t, index: i }; })
      .filter(function (c) { return c.trace.from === id || c.trace.to === id; });
  }

  function applyHighlight() {
    const linked = {};
    traceElements.forEach(function (g, i) {
      const t = TRACES[i];
      const active = t.from === selectedId || t.to === selectedId;
      g.classList.toggle("is-active", active);
      if (active) { linked[t.from] = true; linked[t.to] = true; }
    });
    // Draw active traces last, so they sit on top where traces meet
    traceElements.forEach(function (g) { if (g.classList.contains("is-active")) svg.appendChild(g); });
    parts.forEach(function (part) {
      const id = part.dataset.part;
      part.classList.toggle("is-linked", !!linked[id] && id !== selectedId);
    });
  }

  function select(id, options) {
    options = options || {};
    selectedId = id;

    parts.forEach(function (part) {
      const on = part.dataset.part === id;
      part.setAttribute("aria-pressed", String(on));
      part.classList.toggle("is-selected", on);
    });
    panels.forEach(function (panel) {
      if (!pcb.classList.contains("is-show-all")) panel.hidden = panel.dataset.panel !== id;
      panel.classList.toggle("is-current", panel.dataset.panel === id);
    });
    applyHighlight();
    placeReadout();
    status.textContent = "Showing " + nameOf(id) + ". " + connectionsOf(id).length + " connected traces.";

    const panel = readout.querySelector('[data-panel="' + id + '"]');
    if (options.reveal) revealPanel(panel);
  }

  // On phones the readout appears directly under the chosen component.
  // Moving it shifts the components below, so the traces are redrawn
  // straight away to stay attached.
  function placeReadout() {
    const target = mobileQuery.matches && !pcb.classList.contains("is-show-all") && selectedId
      ? partById[selectedId].parentElement
      : readoutHome;
    if (readout.parentElement === target) return;
    target.appendChild(readout);
    if (traceElements.length) drawTraces();
  }

  // After a click, bring the readout into view if it is off-screen
  function revealPanel(panel) {
    const r = panel.getBoundingClientRect();
    const navHeight = 80;
    const offScreen = r.top > window.innerHeight - 120 || r.bottom < navHeight;
    if (pcb.classList.contains("is-show-all") || (!sideBySideQuery.matches && offScreen)) {
      panel.scrollIntoView({ block: "start" });
    }
  }

  // "Connected traces" list at the bottom of each readout
  function buildConnectionLists() {
    panels.forEach(function (panel) {
      const id = panel.dataset.panel;
      const section = document.createElement("section");
      section.className = "connections";
      const heading = document.createElement("h3");
      heading.className = "connections__title";
      heading.textContent = "Connected traces";
      section.appendChild(heading);
      const list = document.createElement("ul");
      list.className = "connections__list";
      list.setAttribute("role", "list");
      connectionsOf(id).forEach(function (c) {
        const other = c.trace.from === id ? c.trace.to : c.trace.from;
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "connections__link";
        button.textContent = (c.trace.from === id ? "→ " : "← ") + nameOf(other);
        button.addEventListener("click", function () {
          select(other, { reveal: true });
          partById[other].focus({ preventScroll: true });
        });
        const meaning = document.createElement("span");
        meaning.className = "connections__meaning";
        meaning.textContent = c.trace.meaning;
        li.appendChild(button);
        li.appendChild(meaning);
        list.appendChild(li);
      });
      section.appendChild(list);
      panel.appendChild(section);
    });
  }

  // ------------------------------------------------------------------------
  // 4. KEYBOARD NAVIGATION AND "SHOW ALL SECTIONS"
  // Tab reaches every component; arrow keys, Home and End move between
  // them and select as they go.
  // ------------------------------------------------------------------------
  function onKeydown(event) {
    const index = parts.indexOf(event.currentTarget);
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % parts.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + parts.length) % parts.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = parts.length - 1;
    if (next === null) return;
    event.preventDefault();
    parts[next].focus();
    select(parts[next].dataset.part);
  }

  function setShowAll(on) {
    pcb.classList.toggle("is-show-all", on);
    readout.classList.toggle("is-show-all", on);
    showAllButton.setAttribute("aria-pressed", String(on));
    showAllButton.textContent = on ? "Show one section" : "Show all sections";
    panels.forEach(function (panel) { panel.hidden = on ? false : panel.dataset.panel !== selectedId; });
    placeReadout();
  }

  // ------------------------------------------------------------------------
  // 5. START-UP
  // ------------------------------------------------------------------------
  pcb.hidden = false;
  readout.classList.add("is-enhanced");
  readoutHome.classList.add("is-enhanced");
  buildConnectionLists();

  parts.forEach(function (part) {
    part.addEventListener("click", function () { select(part.dataset.part, { reveal: true }); });
    part.addEventListener("keydown", onKeydown);
  });
  showAllButton.addEventListener("click", function () {
    setShowAll(!pcb.classList.contains("is-show-all"));
  });

  // Redraw the traces whenever the board changes size
  let frame = 0;
  const redraw = function () {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () { placeReadout(); drawTraces(); });
  };
  if ("ResizeObserver" in window) new ResizeObserver(redraw).observe(board);
  else window.addEventListener("resize", redraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);

  // Start with the core (introduction) selected, without stealing focus
  select("intro");
  drawTraces();
  board.classList.add("is-powering-on");
  setTimeout(function () { board.classList.remove("is-powering-on"); }, 1600);
})();
