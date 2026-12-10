// --- START OF FILE reader-script.js ---

document.addEventListener("DOMContentLoaded", function () {
  // --- VÁLTOZÓK DEFINIÁLÁSA ---
  const bodyElement = document.body;
  const rootElement = document.documentElement;
  const content = document.getElementById("content");
  const tocContainer = document.getElementById("toc");
  const readerHeader = document.querySelector(".reader-header");
  const readerFooter = document.querySelector(".reader-footer");
  const mainContent = document.getElementById("content");
  const toggleTocButton = document.getElementById("toggle-toc");
  const increaseFontBtn = document.getElementById("increase-font");
  const decreaseFontBtn = document.getElementById("decrease-font");
  const themeLightBtn = document.getElementById("theme-light-btn");
  const themeDarkBtn = document.getElementById("theme-dark-btn");
  let currentScale = 1.0;

  // --- SEGÉDFÜGGVÉNYEK A PANELEKHEZ ---
  function setTocOpen(open) {
    if (!tocContainer) return;
    tocContainer.classList.toggle("open", open);
    if (toggleTocButton) {
      toggleTocButton.setAttribute("aria-expanded", open ? "true" : "false");
    }
  }
  function showUi() {
    if (readerHeader) readerHeader.classList.add("is-visible");
    if (readerFooter) readerFooter.classList.add("is-visible");
  }
  function hideUi() {
    if (readerHeader) readerHeader.classList.remove("is-visible");
    if (readerFooter) readerFooter.classList.remove("is-visible");
    setTocOpen(false);
  }

  // --- TARTALOMJEGYZÉK GENERÁLÁSA ---
  if (content && tocContainer) {
    const headers = content.querySelectorAll("h1");
    //const headers = content.querySelectorAll("h1, h2, h3");
    if (headers.length > 0) {
      headers.forEach((h) => {
        const link = document.createElement("a");
        const id = h.textContent
          .trim()
          .replace(/\s+/g, "-")
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "");
        h.id = id;
        link.href = "#" + id;
        link.textContent = h.textContent;

        if (h.tagName === "H2") {
          link.classList.add("level-h2");
        }
        if (h.tagName === "H3") {
          link.classList.add("level-h3");
        }

        tocContainer.appendChild(link);
      });
    } else {
      if (toggleTocButton) {
        toggleTocButton.style.display = "none";
      }
      tocContainer.innerHTML = "<p>Nincsenek fejezetcímek.</p>";
    }
  }

  // --- BECSÚSZÓ MENÜ (TOC) VEZÉRLÉSE ---
  if (toggleTocButton) {
    toggleTocButton.addEventListener("click", function () {
      setTocOpen(!tocContainer.classList.contains("open"));
    });
  }
  if (tocContainer) {
    tocContainer.addEventListener("click", function (e) {
      // Ha a tartalomjegyzéken belül egy linkre ('A' tag) kattint a felhasználó,
      // bezárjuk az összes UI elemet
      if (e.target.tagName === "A") {
        hideUi();
      }
    });
  }

  // --- BETŰMÉRET ÁLLÍTÁSA ÉS MENTÉSE ---
  function applyScale(scale) {
    currentScale = Math.round(scale * 100) / 100;
    rootElement.style.fontSize = Math.round(currentScale * 100) + "%";
  }
  const savedScale = parseFloat(localStorage.getItem("readerFontScale"));
  if (savedScale >= 0.7 && savedScale <= 1.8) {
    applyScale(savedScale);
  }
  if (increaseFontBtn && decreaseFontBtn) {
    increaseFontBtn.addEventListener("click", function () {
      if (currentScale < 1.8) {
        applyScale(currentScale + 0.05);
        localStorage.setItem("readerFontScale", currentScale);
      }
    });
    decreaseFontBtn.addEventListener("click", function () {
      if (currentScale > 0.7) {
        applyScale(currentScale - 0.05);
        localStorage.setItem("readerFontScale", currentScale);
      }
    });
  }

  // --- TÉMAVÁLTÁS ÉS MENTÉS ---
  function applyTheme(theme) {
    if (theme === "dark") {
      bodyElement.classList.add("dark-theme");
      themeDarkBtn.classList.add("active");
      themeLightBtn.classList.remove("active");
    } else {
      bodyElement.classList.remove("dark-theme");
      themeLightBtn.classList.add("active");
      themeDarkBtn.classList.remove("active");
    }
  }

  function setThemeAndSave(theme) {
    applyTheme(theme);
    localStorage.setItem("readerTheme", theme); // Egyedi név a mentésnek
  }

  if (themeLightBtn && themeDarkBtn) {
    themeLightBtn.addEventListener("click", () => setThemeAndSave("light"));
    themeDarkBtn.addEventListener("click", () => setThemeAndSave("dark"));

    // Oldalbetöltéskor ellenőrizzük a mentett témát
    const savedTheme = localStorage.getItem("readerTheme");
    if (savedTheme) {
      applyTheme(savedTheme);
    }
    // Ha nincs mentett téma, a rendszerbeállítást vesszük alapul
    else if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      applyTheme("dark");
    } else {
      applyTheme("light"); // Alapértelmezett
    }
  }

  // --- FEJLÉC, LÁBLÉC ÉS TOC KEZELÉSE KATTINTÁSRA ---
  if (readerHeader && readerFooter && mainContent && tocContainer) {
    // FIGYELJÜK AZ EGÉSZ BODY-T!
    document.body.addEventListener("click", (event) => {
      // Ha linkre kattint, ne csináljon semmit
      if (event.target.closest("a")) {
        return;
      }

      // Megnézzük, hogy a UI látható-e (elég csak az egyiket ellenőrizni)
      const isUiVisible = readerHeader.classList.contains("is-visible");

      // Ha bármi látható volt, bezárunk mindent
      if (isUiVisible) {
        hideUi();
      }
      // Ha minden zárva volt, megnyitjuk a paneleket
      else {
        showUi();
      }
    });

    // --- BILLENTYŰZETES KEZELÉS ---
    // Ha Tab-bal egy gombra/linkre lép a felhasználó, a panelek megjelennek
    readerHeader.addEventListener("focusin", showUi);
    readerFooter.addEventListener("focusin", showUi);
    tocContainer.addEventListener("focusin", function () {
      showUi();
      setTocOpen(true);
    });
    tocContainer.addEventListener("focusout", function (event) {
      if (!tocContainer.contains(event.relatedTarget)) {
        setTocOpen(false);
      }
    });
    // Esc: minden panel bezárása
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        hideUi();
      }
    });

    // Megakadályozzuk, hogy a paneleken belüli kattintás bezárja a UI-t
    readerHeader.addEventListener("click", (event) => {
      event.stopPropagation();
    });
    readerFooter.addEventListener("click", (event) => {
      event.stopPropagation();
    });
    tocContainer.addEventListener("click", (event) => {
      if (event.target.tagName !== "A") {
        event.stopPropagation();
      }
    });
  }
});
