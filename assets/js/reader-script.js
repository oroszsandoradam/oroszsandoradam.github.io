document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const content = document.getElementById("content");
  const header = document.querySelector(".reader-header");
  const footer = document.querySelector(".reader-footer");
  const toc = document.getElementById("toc");
  const toggle = document.getElementById("toggle-toc");
  const note = document.getElementById("note");
  const progress = document.getElementById("reading-progress");

  // Privát böngészéskor a tárhely le lehet tiltva.
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Csak erre a megnyitásra érvényes. */ }
  }

  function showControls(visible) {
    header.classList.toggle("is-visible", visible);
    footer.classList.toggle("is-visible", visible);
    if (!visible) openToc(false);
  }

  function openToc(open) {
    toc.inert = !open;
    toc.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  // A korábban megosztott fejezetlinkek azonosítói maradjanak érvényesek.
  const headings = content.querySelectorAll("h2.fejezet");
  headings.forEach((heading) => {
    const link = document.createElement("a");
    heading.id = heading.textContent.trim().replace(/\s+/g, "-")
      .toLowerCase().replace(/[^a-z0-9-]/g, "");
    link.href = "#" + heading.id;
    link.textContent = heading.textContent;
    toc.append(link);
  });
  if (!headings.length) toggle.style.display = "none";
  toggle.addEventListener("click", (event) => {
    openToc(toc.inert);
    if (!toc.inert && event.detail === 0) toc.firstElementChild.focus();
  });
  toc.addEventListener("click", (event) => {
    if (event.target.closest("a")) showControls(false);
  });
  toc.addEventListener("focusout", (event) => {
    if (!toc.contains(event.relatedTarget) && event.relatedTarget !== toggle) openToc(false);
  });
  for (const bar of [header, footer]) {
    bar.addEventListener("focusin", () => showControls(true));
  }
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || note.open || (help && help.open)) return;
    if (!toc.inert) {
      openToc(false);
      toggle.focus();
    } else showControls(false);
  });
  document.body.addEventListener("click", (event) => {
    if (event.target.closest("a, button, header, footer, nav, dialog") || !getSelection().isCollapsed) return;
    showControls(!header.classList.contains("is-visible"));
  });

  // A kezelőfelület látható állapotban indul. Első alkalommal (amíg ki nem kapcsolják)
  // egy súgóablak elmagyarázza, hogy a szövegre kattintva jelenik meg vagy tűnik el.
  // Az „Értem” (vagy az Esc) bezárja az ablakot, és elrejti a kezelőfelületet.
  const help = document.getElementById("help");
  showControls(true);
  if (help && help.showModal && read("readerHelpHidden") !== "1") {
    const finishHelp = () => {
      if (document.getElementById("help-hide").checked) save("readerHelpHidden", "1");
      showControls(false);
    };
    document.getElementById("help-ok").addEventListener("click", () => {
      finishHelp();
      help.close();
    });
    help.addEventListener("cancel", finishHelp);
    help.showModal();
  }

  function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");
    for (const name of ["light", "dark"]) {
      const button = document.getElementById("theme-" + name + "-btn");
      button.classList.toggle("active", theme === name);
      button.setAttribute("aria-pressed", String(theme === name));
    }
  }
  applyTheme(read("readerTheme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  for (const theme of ["light", "dark"]) {
    document.getElementById("theme-" + theme + "-btn").addEventListener("click", () => {
      applyTheme(theme);
      save("readerTheme", theme);
    });
  }

  // Az eredeti hivatkozás új lapon és JavaScript nélkül is használható.
  const noteLink = document.getElementById("note-link");
  content.addEventListener("click", (event) => {
    const ref = event.target.closest("a.footnote");
    if (!ref || !note.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const source = document.getElementById(decodeURIComponent(ref.hash.slice(1)));
    if (!source) return;
    event.preventDefault();
    const copy = source.cloneNode(true);
    copy.querySelectorAll(".reversefootnote").forEach(link => link.remove());
    copy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
    document.getElementById("note-title").textContent = ref.textContent + ". lábjegyzet";
    document.getElementById("note-text").replaceChildren(...copy.childNodes);
    noteLink.href = ref.hash;
    showControls(false);
    note.showModal();
    note.scrollTop = 0;
  });
  note.addEventListener("click", (event) => {
    if (event.target.closest("button, a")) note.close();
    if (event.target !== note) return;
    const rect = note.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) note.close();
  });

  const tables = Array.from(content.querySelectorAll("table"), table => {
    const hint = document.createElement("div");
    hint.className = "table-hint";
    hint.textContent = "↔ Oldalra görgethető";
    hint.hidden = true;
    table.before(hint);
    return { table, hint };
  });
  function checkTables() {
    for (const { table, hint } of tables) {
      hint.hidden = table.scrollWidth <= table.clientWidth;
      if (hint.hidden) table.removeAttribute("tabindex");
      else table.tabIndex = 0;
    }
  }

  // Az első látható szövegblokk és a blokkon belüli arány tördeléskor is használható.
  const blocks = Array.from(content.querySelectorAll(
    ":scope > :not(.table-hint, .footnotes, ol, ul), :scope > ol > li, :scope > ul > li, .footnotes li"
  ));
  const key = "readerPosition:" + location.pathname;
  let position = null;
  let ready = false;
  let pending;
  function capture() {
    if (scrollY <= 0) return null;
    let index = 0;
    let stop = blocks.length;
    while (index < stop) {
      const mid = Math.floor((index + stop) / 2);
      if (blocks[mid].getBoundingClientRect().bottom > 0) stop = mid;
      else index = mid + 1;
    }
    if (index === blocks.length) return { end: true };
    const rect = blocks[index].getBoundingClientRect();
    return { index, fraction: -rect.top / Math.max(1, rect.height) };
  }
  function restore(place) {
    if (!place) return;
    if (place.end) return scrollTo(0, root.scrollHeight);
    const block = blocks[place.index];
    if (!block || !Number.isFinite(place.fraction)) return;
    const rect = block.getBoundingClientRect();
    scrollTo(0, scrollY + rect.top + rect.height * place.fraction);
  }
  function updateProgress() {
    const height = root.scrollHeight - root.clientHeight;
    const ratio = height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
  }
  function persist() {
    if (!pending) return;
    clearTimeout(pending);
    pending = null;
    position = capture();
    save(key, JSON.stringify(position));
  }

  let scale = Math.round(Number(read("readerFontScale")) * 100);
  if (!(scale >= 70 && scale <= 180)) scale = 100;
  function applyScale(value) {
    const place = capture();
    scale = Math.max(70, Math.min(180, value));
    root.style.fontSize = scale + "%";
    checkTables();
    restore(place);
    updateProgress();
  }
  applyScale(scale);
  for (const [id, delta] of [["increase-font", 5], ["decrease-font", -5]]) {
    document.getElementById(id).addEventListener("click", () => {
      applyScale(scale + delta);
      save("readerFontScale", scale / 100);
    });
  }

  document.fonts.ready.then(() => {
    checkTables();
    if (location.hash) {
      const id = location.hash.slice(1);
      try { document.getElementById(decodeURIComponent(id))?.scrollIntoView(); }
      catch { /* Hibásan kódolt hivatkozás. */ }
    } else if (!scrollY) {
      try { restore(JSON.parse(read(key))); } catch { /* Hibás mentés. */ }
    }
    position = capture();
    updateProgress();
    ready = true;
  });
  let width = root.clientWidth;
  window.addEventListener("resize", () => {
    checkTables();
    if (ready && width !== root.clientWidth) restore(position);
    width = root.clientWidth;
    updateProgress();
  });
  window.addEventListener("scroll", () => {
    updateProgress();
    if (!ready) return;
    clearTimeout(pending);
    pending = setTimeout(persist, 250);
  }, { passive: true });
  window.addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) persist();
  });
});
