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

// Másolás gomb (pl. a hírcsatorna címéhez): data-masol="<elem azonosítója>"
(function () {
  document.querySelectorAll("[data-masol]").forEach(function (gomb) {
    gomb.addEventListener("click", function () {
      var elem = document.getElementById(gomb.getAttribute("data-masol"));
      if (!elem) return;
      var szoveg = elem.textContent.trim();
      var kesz = function () {
        var eredeti = gomb.textContent;
        gomb.textContent = "Másolva ✓";
        setTimeout(function () { gomb.textContent = eredeti; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(szoveg).then(kesz, function () {});
      } else {
        var r = document.createRange(); r.selectNodeContents(elem);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        try { document.execCommand("copy"); kesz(); } catch (e) {}
      }
    });
  });
})();
