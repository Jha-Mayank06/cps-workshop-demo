// Small notice shown on every page of the portfolio demo.
(function () {
  var bar = document.createElement("div");
  bar.setAttribute("role", "note");
  bar.textContent = "Portfolio demo by Mayank Jha · registrations and payments are simulated, nothing is charged or sent";
  bar.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:99999;max-width:calc(100vw - 24px);" +
    "background:#1a1a2e;color:#fff;font:600 12px/1.4 system-ui,sans-serif;padding:8px 12px;" +
    "border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25);opacity:.92;pointer-events:none";
  document.body.appendChild(bar);
})();
