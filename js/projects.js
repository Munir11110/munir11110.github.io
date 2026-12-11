// ==========================================================================
// projects.js: behaviour used only by projects.html
//
//   1. Logic gate simulator (AND / OR / NOT)
//   2. Click-to-play video previews
// ==========================================================================

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. LOGIC GATE SIMULATOR
  // The team built AND, OR and NOT gates; OR (Munir's gate) is shown first.
  // Choose a gate, switch the inputs, and the diagram, output and truth
  // table update together. Without JavaScript, the OR diagram and its
  // truth table are still shown (the buttons stay hidden).
  // ------------------------------------------------------------------------
  const GATES = {
    AND: {
      inputs: 2,
      evaluate: function (a, b) { return a && b; },
      body: "M42 14H82A26 26 0 0 1 82 66H42Z",          // flat back, round front
      inputEnd: 42
    },
    OR: {
      inputs: 2,
      evaluate: function (a, b) { return a || b; },
      body: "M42 14Q60 40 42 66Q84 66 108 40Q84 14 42 14Z", // curved back, pointed front
      inputEnd: 49
    },
    NOT: {
      inputs: 1,
      evaluate: function (a) { return !a; },
      body: "M48 18L98 40L48 62Z",                       // triangle (+ bubble)
      inputEnd: 48
    }
  };

  function initGateSimulator() {
    const sim = document.querySelector("[data-gate-sim]");
    if (!sim) return;

    const state = { gate: "OR", a: false, b: false };
    const el = {
      gateButtons: sim.querySelectorAll("[data-gate]"),
      inputButtons: sim.querySelectorAll("[data-input]"),
      inputB: sim.querySelector('[data-input="b"]'),
      output: sim.querySelector("[data-output]"),
      body: sim.querySelector(".gate-body"),
      bubble: sim.querySelector(".gate-bubble"),
      wireA: sim.querySelector(".wire-a"),
      wireB: sim.querySelector(".wire-b"),
      wireY: sim.querySelector(".wire-y"),
      led: sim.querySelector(".led"),
      labelA: sim.querySelector(".label-a"),
      labelB: sim.querySelector(".label-b"),
      caption: sim.querySelector("caption"),
      head: sim.querySelector("thead"),
      rows: sim.querySelector("tbody")
    };

    // Build the truth table for the chosen gate
    function buildTable(gate) {
      const two = GATES[gate].inputs === 2;
      el.caption.textContent = gate + " truth table";
      el.head.innerHTML = "<tr><th scope=\"col\">A</th>" + (two ? "<th scope=\"col\">B</th>" : "") + "<th scope=\"col\">Y</th></tr>";
      const combos = two ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]];
      el.rows.innerHTML = combos.map(function (combo) {
        const y = GATES[gate].evaluate(combo[0] === 1, combo[1] === 1) ? 1 : 0;
        return "<tr data-row=\"" + combo.join("") + "\"><td>" + combo.join("</td><td>") + "</td><td>" + y + "</td></tr>";
      }).join("");
    }

    // Reshape the diagram for the chosen gate
    function drawGate(gate) {
      const g = GATES[gate];
      const two = g.inputs === 2;
      el.body.setAttribute("d", g.body);
      el.bubble.style.display = gate === "NOT" ? "" : "none";
      el.wireA.setAttribute("d", two ? "M16 28H" + g.inputEnd : "M16 40H" + g.inputEnd);
      el.labelA.setAttribute("y", two ? "32" : "44");
      el.wireB.style.display = two ? "" : "none";
      el.labelB.style.display = two ? "" : "none";
      el.inputB.hidden = !two;
    }

    function render() {
      const g = GATES[state.gate];
      const y = g.evaluate(state.a, state.b);

      el.gateButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.gate === state.gate));
      });
      el.inputButtons.forEach(function (button) {
        const on = state[button.dataset.input];
        button.setAttribute("aria-pressed", String(on));
        button.querySelector("[data-value]").textContent = on ? "1" : "0";
      });

      el.wireA.classList.toggle("is-high", state.a);
      el.wireB.classList.toggle("is-high", state.b);
      el.wireY.classList.toggle("is-high", y);
      el.led.classList.toggle("is-high", y);
      el.output.textContent = y ? "1" : "0";

      const key = (state.a ? "1" : "0") + (g.inputs === 2 ? (state.b ? "1" : "0") : "");
      el.rows.querySelectorAll("[data-row]").forEach(function (row) {
        row.classList.toggle("is-active", row.dataset.row === key);
      });
    }

    function selectGate(gate) {
      state.gate = gate;
      drawGate(gate);
      buildTable(gate);
      render();
    }

    el.gateButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        selectGate(button.dataset.gate);
      });
    });

    el.inputButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const name = button.dataset.input;
        state[name] = !state[name];
        render();
      });
    });

    // Reveal the interactive controls (hidden in the HTML for no-JS visitors)
    sim.querySelectorAll("[data-js-only]").forEach(function (node) {
      node.hidden = false;
    });

    selectGate("OR");
  }

  // ------------------------------------------------------------------------
  // 2. CLICK-TO-PLAY VIDEO PREVIEWS
  // Each preview is a link to the video on YouTube, showing its thumbnail.
  // On click, the link is replaced by a privacy-enhanced YouTube player
  // (youtube-nocookie.com), so no player loads until a visitor asks for it.
  // Ctrl/Cmd/Shift-click keeps the normal "open in new tab" behaviour.
  // If the thumbnail cannot load, a styled fallback panel is shown instead.
  // ------------------------------------------------------------------------
  function initVideoPreviews() {
    document.querySelectorAll("[data-video]").forEach(function (video) {
      const facade = video.querySelector(".video__facade");
      const thumb = video.querySelector(".video__thumb");
      if (!facade) return;

      if (thumb) {
        const showFallback = function () {
          video.classList.add("no-thumb");
        };
        // YouTube serves a tiny 120x90 grey image when a thumbnail does not
        // exist, so a very small image is treated as missing too.
        const isMissing = function () {
          return thumb.naturalWidth <= 120;
        };
        thumb.addEventListener("error", showFallback);
        thumb.addEventListener("load", function () {
          if (isMissing()) showFallback();
        });
        if (thumb.complete && thumb.currentSrc !== "" && isMissing()) showFallback();
      }

      facade.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();

        const iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(video.dataset.videoId) + "?autoplay=1&rel=0";
        iframe.title = video.dataset.videoTitle || "Project video";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";

        facade.replaceWith(iframe);
        video.classList.add("is-playing");
        iframe.focus();
      });
    });
  }

  initGateSimulator();
  initVideoPreviews();
})();
