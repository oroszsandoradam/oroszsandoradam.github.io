// Téma (világos / sötét) váltása. Ugyanazt a beállítást használja, mint az online olvasó.
(function () {
  var root = document.documentElement;
  var gomb = document.querySelector(".temavalto");
  if (!gomb) return;

  function frissit() {
    var sotet = root.getAttribute("data-theme") === "dark";
    gomb.setAttribute("aria-label", sotet ? "Világos téma" : "Sötét téma");
    gomb.setAttribute("aria-pressed", sotet ? "true" : "false");
  }

  gomb.addEventListener("click", function () {
    var uj = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", uj);
    try { localStorage.setItem("readerTheme", uj); } catch (e) {}
    frissit();
  });

  frissit();
})();
