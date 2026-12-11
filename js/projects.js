// ==========================================================================
// projects.js: behaviour used only by projects.html
//
//   OR gate simulator: two input switches (A and B), an output Y, a gate
//   diagram whose wires light up when they carry a 1, and a truth table
//   that highlights the row matching the current inputs.
//
//   OR logic: Y = A OR B, so Y is 1 when at least one input is 1.
// ==========================================================================

(function () {
  "use strict";

  function initOrGateSimulator() {
    const simulator = document.querySelector("[data-or-sim]");
    if (!simulator) return;

    const inputs = { a: false, b: false };
    const buttons = simulator.querySelectorAll("[data-input]");
    const outputValue = simulator.querySelector("[data-output]");
    const rows = simulator.querySelectorAll("[data-row]");

    // Show the current state everywhere it appears
    function render() {
      const output = inputs.a || inputs.b;  // the OR operation

      buttons.forEach(function (button) {
        const isOn = inputs[button.dataset.input];
        button.setAttribute("aria-pressed", String(isOn));
        button.querySelector("[data-value]").textContent = isOn ? "1" : "0";
      });

      simulator.querySelector(".wire-a").classList.toggle("is-high", inputs.a);
      simulator.querySelector(".wire-b").classList.toggle("is-high", inputs.b);
      simulator.querySelector(".wire-y").classList.toggle("is-high", output);
      simulator.querySelector(".led").classList.toggle("is-high", output);

      outputValue.textContent = output ? "1" : "0";

      // Row keys are "00", "01", "10", "11" (A then B)
      const key = (inputs.a ? "1" : "0") + (inputs.b ? "1" : "0");
      rows.forEach(function (row) {
        row.classList.toggle("is-active", row.dataset.row === key);
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        const name = button.dataset.input;
        inputs[name] = !inputs[name];
        render();
      });
    });

    render();
  }

  initOrGateSimulator();
})();
