// A webhely kis szkriptjei: téma (világos / sötét), betűméret és keresés.
// A téma ugyanazt a beállítást használja, mint az online olvasó; a betűméret csak a webhelyre vonatkozik.
(function () {
  var root = document.documentElement;

  // A témaoldalakon mobilon a tanulmányok kerüljenek előtérbe.
  var temavalaszto = document.querySelector("details.temavalaszto");
  if (temavalaszto) {
    var mobil = window.matchMedia("(max-width: 720px)");
    function temavalasztoFrissit() {
      temavalaszto.open = !mobil.matches;
    }
    temavalasztoFrissit();
    mobil.addEventListener("change", temavalasztoFrissit);
  }

  // A tanulmány teljes szövege csukott blokkban van. Ha egy link a blokkon belüli helyre mutat
  // (fejezet, lábjegyzet), a blokk lenyílik, és a cél látható lesz. Nyomtatáskor is lenyílik.
  var teljes = document.querySelector("details.teljes-szoveg");
  if (teljes) {
    var nyisCelhoz = function () {
      var cel = null;
      try { cel = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
      var belul = cel && cel !== teljes && teljes.contains(cel);
      if (belul && !teljes.open) {
        teljes.open = true;
        cel.scrollIntoView();
      }
      return belul;
    };
    // Betöltéskor csukva indul (a böngésző frissítéskor visszaállíthatná a lenyitott állapotot),
    // kivéve, ha a cím a szöveg egy helyére mutat.
    if (!nyisCelhoz()) teljes.open = false;
    window.addEventListener("hashchange", nyisCelhoz);
    var nyomtatasElott = false;
    window.addEventListener("beforeprint", function () { nyomtatasElott = !teljes.open; teljes.open = true; });
    window.addEventListener("afterprint", function () { if (nyomtatasElott) teljes.open = false; });
  }

  // --- Téma ---
  var temaGomb = document.querySelector(".temavalto");
  function temaFrissit() {
    if (!temaGomb) return;
    var sotet = root.getAttribute("data-theme") === "dark";
    temaGomb.setAttribute("aria-label", sotet ? "Világos téma" : "Sötét téma");
    temaGomb.setAttribute("aria-pressed", sotet ? "true" : "false");
  }
  if (temaGomb) {
    temaGomb.addEventListener("click", function () {
      var uj = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", uj);
      try { localStorage.setItem("readerTheme", uj); } catch (e) {}
      temaFrissit();
    });
    temaFrissit();
  }

  // --- Betűméret: normál → nagyobb → legnagyobb → normál ---
  var meretek = ["1", "1.15", "1.3"], nevek = ["normál", "nagyobb", "legnagyobb"];
  var meretGomb = document.querySelector(".betumeret");
  function meretIndex() {
    var m = root.style.getPropertyValue("--meret").trim() || "1";
    var i = meretek.indexOf(m);
    return i < 0 ? 0 : i;
  }
  function meretFrissit() {
    if (meretGomb) meretGomb.setAttribute("aria-label", "Betűméret: " + nevek[meretIndex()]);
  }
  if (meretGomb) {
    meretGomb.addEventListener("click", function () {
      var uj = meretek[(meretIndex() + 1) % meretek.length];
      if (uj === "1") root.style.removeProperty("--meret"); else root.style.setProperty("--meret", uj);
      try { localStorage.setItem("siteFontScale", uj); } catch (e) {}
      meretFrissit();
    });
    meretFrissit();
  }

  // --- Visszajelzés: a mű címe a címből (?mu=…), küldés az oldalon maradva ---
  var urlap = document.querySelector("form.urlap");
  if (urlap) {
    var muMezo = urlap.querySelector("#v-mu");
    try {
      var mu = new URLSearchParams(location.search).get("mu");
      if (mu && muMezo) {
        muMezo.value = mu;
        muMezo.disabled = false;
        var muSor = urlap.querySelector(".urlap-mu");
        if (muSor) {
          muSor.querySelector("strong").textContent = mu;
          muSor.hidden = false;
        }
      }
    } catch (e) {}
    // Az üzenet legfeljebb 10 000 karakter; a számláló a határ közelében (8 000-től) jelenik meg.
    var uzenet = urlap.querySelector("#v-uzenet");
    var szamlalo = urlap.querySelector(".urlap-szamlalo");
    if (uzenet && szamlalo) {
      var hatar = parseInt(uzenet.getAttribute("maxlength"), 10) || 10000;
      var szamol = function () {
        var n = uzenet.value.length;
        szamlalo.hidden = n < hatar * 0.8;
        szamlalo.textContent = n.toLocaleString("hu-HU") + " / " + hatar.toLocaleString("hu-HU") + " karakter";
        szamlalo.classList.toggle("tele", n >= hatar);
      };
      uzenet.addEventListener("input", szamol);
      szamol();
    }
    var allapot = urlap.querySelector(".urlap-allapot");
    var gomb = urlap.querySelector("button[type=submit]");
    if (window.fetch && window.FormData) {
      urlap.addEventListener("submit", function (e) {
        e.preventDefault();
        var adat = new FormData(urlap);
        var targy = urlap.querySelector("input[name=_subject]");
        if (targy && muMezo && !muMezo.disabled && muMezo.value) adat.set("_subject", "Visszajelzés: " + muMezo.value);
        gomb.disabled = true;
        allapot.className = "urlap-allapot";
        allapot.textContent = "Küldés…";
        fetch(urlap.action, { method: "POST", body: adat, headers: { Accept: "application/json" } })
          .then(function (v) {
            if (!v.ok) throw new Error(v.status);
            var koszonet = document.createElement("p");
            koszonet.className = "visszajelzes-koszonet";
            koszonet.setAttribute("role", "status");
            koszonet.textContent = "Köszönöm, megkaptam az üzenetedet.";
            urlap.replaceWith(koszonet);
          })
          .catch(function () {
            gomb.disabled = false;
            allapot.className = "urlap-allapot hiba";
            allapot.textContent = "Az üzenetet most nem sikerült elküldeni. Kérlek, próbáld újra később.";
          });
      });
    }
  }

  // --- Keresés: a párbeszédablak minden tanulmányt és írást tartalmaz, gépelésre szűr ---
  var ablak = document.querySelector("dialog.kereso");
  var keresoGomb = document.querySelector(".keresogomb");
  if (ablak && keresoGomb && typeof ablak.showModal === "function") {
    var mezo = ablak.querySelector("input");
    var elemek = Array.prototype.slice.call(ablak.querySelectorAll(".kereso-lista li"));
    var nincs = ablak.querySelector(".kereso-nincs");
    var norm = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    elemek.forEach(function (li) { li._szoveg = norm(li.getAttribute("data-szoveg") || ""); });
    var szur = function () {
      var szavak = norm(mezo.value.trim()).split(/\s+/).filter(Boolean), db = 0;
      elemek.forEach(function (li) {
        var jo = szavak.every(function (w) { return li._szoveg.indexOf(w) >= 0; });
        li.hidden = !jo;
        if (jo) db++;
      });
      nincs.hidden = db > 0;
    };
    mezo.addEventListener("input", szur);
    keresoGomb.addEventListener("click", function () {
      mezo.value = "";
      szur();
      ablak.showModal();
      mezo.focus();
    });
    ablak.addEventListener("click", function (e) { if (e.target === ablak) ablak.close(); });
  } else if (keresoGomb) {
    keresoGomb.hidden = true;
  }
})();
