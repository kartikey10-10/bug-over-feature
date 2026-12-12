// Add your real entries here. Each item becomes a clickable detail page.
const entries = {
  writeups: [
    {
      title: "Username enumeration using response time",
      summary: "A login timing side channel turns a few hundred milliseconds into a clue.",
      meta: "AUTHENTICATION · LAB WALKTHROUGH",
      image: "assets/timing-lab.svg",
      articleUrl: "writeup.html"
    }
  ],
  creations: []
};

const icons = { writeups: "⌕", creations: "⌘" };
const labels = { writeups: "FIELD NOTE", creations: "BUILD LOG" };

function cardTemplate(entry, type, index) {
  const image = entry.image || (type === "writeups" ? "assets/writeup-signal.svg" : "assets/creation-circuit.svg");
  return `<button class="entry-card" data-type="${type}" data-index="${index}" aria-label="Read ${escapeHTML(entry.title)}">
    <span class="card-image"><img src="${escapeHTML(image)}" alt="" loading="lazy"><span class="image-index">${String(index + 1).padStart(2, "0")}</span><span class="image-open">↗</span></span>
    <span class="entry-top"><span>${labels[type]} / ${String(index + 1).padStart(2, "0")}</span><span class="entry-icon">${icons[type]}</span></span>
    <h3>${escapeHTML(entry.title)}</h3><p>${escapeHTML(entry.summary || "Open to read the full note.")}</p>
    <span class="entry-bottom"><span>${escapeHTML(entry.meta || "IN PROGRESS")}</span><span class="entry-arrow">↗</span></span>
  </button>`;
}

function render() {
  for (const [type, id] of [["writeups", "writeup-grid"], ["creations", "creation-grid"]]) {
    const grid = document.getElementById(id);
    const list = entries[type];
    document.getElementById(type === "writeups" ? "writeup-count" : "creation-count").textContent = String(list.length).padStart(2, "0");
    grid.innerHTML = list.length
      ? list.map((entry, index) => cardTemplate(entry, type, index)).join("")
      : `<article class="entry-card empty-card" aria-label="${type === "writeups" ? "More write-ups are on the way" : "More creations are on the way"}"><span class="card-image"><img src="${type === "writeups" ? "assets/writeup-signal.svg" : "assets/creation-circuit.svg"}" alt="" loading="lazy"><span class="image-index">${type === "writeups" ? "NOTE" : "BUILD"}</span><span class="image-open" aria-hidden="true">✳</span></span><span class="entry-top"><span>${labels[type]} / UPCOMING</span><span class="entry-icon" aria-hidden="true">${icons[type]}</span></span><h3>${type === "writeups" ? "The next rabbit hole starts here." : "The next build is in progress."}</h3><p>${type === "writeups" ? "More research notes and lab findings will appear here." : "Tools and experiments will appear here as they are ready to share."}</p><span class="entry-bottom"><span>COMING INTO FOCUS</span><span class="entry-arrow" aria-hidden="true">✳</span></span></article>`;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function openEntry(type, index, updateLocation = true) {
  const entry = entries[type]?.[index];
  if (!entry) return;
  const dialog = document.getElementById("entry-dialog");
  const content = document.getElementById("entry-content");
  content.innerHTML = `<span class="dialog-meta">${labels[type]} / ${String(index + 1).padStart(2, "0")} · ${escapeHTML(entry.meta || "NOTED")}</span><h2>${escapeHTML(entry.title)}</h2><div class="dialog-body">${(entry.body || entry.summary || "Details coming soon.").split("\n\n").map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("")}</div>${entry.url ? `<p><a class="text-link" href="${escapeHTML(entry.url)}" target="_blank" rel="noreferrer">Open project ↗</a></p>` : ""}`;
  if (updateLocation) history.pushState({ type, index }, "", `#/${type}/${index + 1}`);
  dialog.showModal();
}

function closeEntry(updateLocation = true) {
  const dialog = document.getElementById("entry-dialog");
  if (dialog.open) dialog.close();
  if (updateLocation && location.hash.startsWith("#/")) history.pushState({}, "", "#top");
}

document.addEventListener("click", event => {
  const card = event.target.closest(".entry-card[data-type]");
  if (card) {
    const entry = entries[card.dataset.type]?.[Number(card.dataset.index)];
    if (entry?.articleUrl) window.location.href = entry.articleUrl;
    else openEntry(card.dataset.type, Number(card.dataset.index));
  }
  if (event.target.closest(".dialog-close")) closeEntry();
});
document.getElementById("entry-dialog").addEventListener("click", event => {
  if (event.target.id === "entry-dialog") closeEntry();
});
document.getElementById("entry-dialog").addEventListener("close", () => {
  if (location.hash.startsWith("#/")) history.replaceState({}, "", "#top");
});
window.addEventListener("popstate", () => {
  const match = location.hash.match(/^#\/(writeups|creations)\/(\d+)$/);
  if (match) openEntry(match[1], Number(match[2]) - 1, false);
  else if (document.getElementById("entry-dialog").open) closeEntry(false);
});
render();
const initialEntry = location.hash.match(/^#\/(writeups|creations)\/(\d+)$/);
if (initialEntry) openEntry(initialEntry[1], Number(initialEntry[2]) - 1, false);

// Opening sequence, scroll reveals, and pointer-responsive depth.
const intro = document.getElementById("intro-loader");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reducedMotion) {
  document.body.classList.add("intro-active");
  const progress = document.getElementById("loader-progress");
  const message = document.getElementById("loader-message");
  const messages = [[12, "WAKING THE SIGNAL…"], [38, "MAPPING THE SURFACE…"], [67, "CHECKING THE ASSUMPTIONS…"], [92, "ALL CLEAR / LOOK CLOSER"]];
  let value = 0;
  const timer = window.setInterval(() => {
    value = Math.min(value + 2 + Math.floor(Math.random() * 2), 100);
    progress.textContent = `${String(value).padStart(2, "0")}%`;
    const current = messages.findLast ? messages.findLast(([threshold]) => value >= threshold) : [...messages].reverse().find(([threshold]) => value >= threshold);
    if (current) message.textContent = current[1];
    if (value >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        document.body.classList.remove("intro-active");
        document.body.classList.add("intro-done");
        window.setTimeout(() => intro?.setAttribute("hidden", ""), 980);
      }, 260);
    }
  }, 42);
} else {
  intro?.setAttribute("hidden", "");
  document.body.classList.add("intro-done");
}

const revealTargets = document.querySelectorAll(".section-kicker, .about-layout > *, .section-heading, .entry-card, .closing");
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
});
if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((observations, observer) => {
    observations.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add("is-visible");
      observer.unobserve(target);
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(element => revealObserver.observe(element));
} else revealTargets.forEach(element => element.classList.add("is-visible"));

const hero = document.querySelector(".hero");
const heroArt = document.querySelector(".hero-art");
if (heroArt && !reducedMotion) {
  const colors = ["#e72975", "#9b79f5", "#81d8c9", "#d6ff76"];
  for (let index = 0; index < 18; index++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.setProperty("--spark-x", `${8 + ((index * 37) % 84)}%`);
    spark.style.setProperty("--spark-y", `${8 + ((index * 53) % 82)}%`);
    spark.style.setProperty("--spark-delay", `${(index % 9) * -0.7}s`);
    spark.style.setProperty("--spark-duration", `${3.2 + (index % 5) * 0.45}s`);
    spark.style.setProperty("--spark-size", `${2 + (index % 3)}px`);
    spark.style.setProperty("--spark-color", colors[index % colors.length]);
    heroArt.append(spark);
  }
}
if (hero && heroArt && !reducedMotion) {
  hero.addEventListener("pointermove", event => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroArt.style.setProperty("--parallax-x", `${x * 15}px`);
    heroArt.style.setProperty("--parallax-y", `${y * 12}px`);
  });
  hero.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--parallax-x", "0px");
    heroArt.style.setProperty("--parallax-y", "0px");
  });
}
