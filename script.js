let entries = { writeups: [], creations: [] };
let cardRevealObserver = null;
const icons = { writeups: "⌕", creations: "⌘" };
const labels = { writeups: "FIELD NOTE", creations: "BUILD LOG" };
const writeupCategories = [
  { id: "web-penetration-testing", label: "Web penetration testing" },
  { id: "networking", label: "Networking" },
  { id: "network-penetration-testing", label: "Network penetration testing" },
  { id: "ai-red-teaming", label: "AI red teaming" },
  { id: "bug-bounty", label: "Bug bounty" }
];
let selectedWriteupCategory = "all";

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function cardTemplate(entry, type, index) {
  const image = entry.image || (type === "writeups" ? "assets/writeup-signal.svg" : "assets/creation-circuit.svg");
  const url = `article.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(entry.id)}`;
  const category = writeupCategories.find(item => item.id === entry.category)?.label || "Web penetration testing";
  return `<a class="entry-card" href="${url}" aria-label="Read ${escapeHTML(entry.title)}">
    <span class="card-image"><img src="${escapeHTML(image)}" alt="" loading="lazy"><span class="image-index">${String(index + 1).padStart(2, "0")}</span><span class="image-open" aria-hidden="true">↗</span></span>
    <span class="entry-top"><span>${labels[type]} / ${String(index + 1).padStart(2, "0")}</span><span class="entry-icon" aria-hidden="true">${icons[type]}</span></span>
    <span class="entry-title">${escapeHTML(entry.title)}</span><span class="entry-summary">${escapeHTML(entry.summary || "Open to read the full note.")}</span>
    <span class="entry-bottom"><span>${type === "writeups" ? `<span class="entry-category">${escapeHTML(category)}</span>` : escapeHTML(entry.meta || "IN PROGRESS")}</span><span class="entry-arrow" aria-hidden="true">↗</span></span>
  </a>`;
}

function render() {
  for (const [type, id] of [["writeups", "writeup-grid"], ["creations", "creation-grid"]]) {
    const grid = document.getElementById(id);
    if (!grid) continue;
    const allEntries = entries[type].filter(entry => entry.status === "published");
    const list = type === "writeups" && selectedWriteupCategory !== "all"
      ? allEntries.filter(entry => (entry.category || "web-penetration-testing") === selectedWriteupCategory)
      : allEntries;
    const count = document.getElementById(type === "writeups" ? "writeup-count" : "creation-count");
    if (count) count.textContent = String(allEntries.length).padStart(2, "0");
    if (type === "writeups") {
      document.querySelectorAll("[data-writeup-category]").forEach(button => {
        const key = button.dataset.writeupCategory;
        const categoryCount = key === "all" ? allEntries.length : allEntries.filter(entry => (entry.category || "web-penetration-testing") === key).length;
        const countNode = button.querySelector("[data-category-count]");
        if (countNode) countNode.textContent = String(categoryCount).padStart(2, "0");
        button.setAttribute("aria-pressed", String(key === selectedWriteupCategory));
        button.classList.toggle("is-active", key === selectedWriteupCategory);
      });
    }
    grid.innerHTML = list.length
      ? list.map((entry, index) => cardTemplate(entry, type, index)).join("")
      : type === "writeups"
        ? `<p class="archive-empty">No write-ups in this category yet. New notes will appear here when published.</p>`
      : `<article class="entry-card empty-card"><span class="card-image"><img src="${type === "writeups" ? "assets/writeup-signal.svg" : "assets/creation-circuit.svg"}" alt="" loading="lazy"><span class="image-index">${type === "writeups" ? "NOTE" : "BUILD"}</span></span><span class="entry-top"><span>${labels[type]} / UPCOMING</span><span class="entry-icon" aria-hidden="true">${icons[type]}</span></span><span class="entry-title">${type === "writeups" ? "The next rabbit hole starts here." : "The next build is in progress."}</span><span class="entry-summary">${type === "writeups" ? "More research notes and lab findings will appear here." : "Tools and experiments will appear here as they are ready to share."}</span><span class="entry-bottom"><span>COMING INTO FOCUS</span></span></article>`;
    grid.querySelectorAll(".entry-card").forEach((card, index) => {
      card.classList.add("reveal");
      card.style.setProperty("--reveal-delay", `${index * 90}ms`);
      if (cardRevealObserver) cardRevealObserver.observe(card);
      else card.classList.add("is-visible");
    });
  }
}

document.querySelectorAll("[data-writeup-category]").forEach(button => button.addEventListener("click", () => {
  selectedWriteupCategory = button.dataset.writeupCategory;
  render();
}));

fetch(`content.json?v=${Date.now()}`, { cache: "no-store" })
  .then(response => { if (!response.ok) throw new Error("Content could not be loaded."); return response.json(); })
  .then(content => { entries = { writeups: content.writeups || [], creations: content.creations || [] }; render(); })
  .catch(() => render());

// Opening sequence, scroll reveals, and pointer-responsive depth.
const intro = document.getElementById("intro-loader");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reducedMotion && intro && document.getElementById("loader-progress") && document.getElementById("loader-message")) {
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
  cardRevealObserver = new IntersectionObserver((observations, observer) => {
    observations.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add("is-visible");
      observer.unobserve(target);
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(element => cardRevealObserver.observe(element));
} else revealTargets.forEach(element => element.classList.add("is-visible"));

const hero = document.querySelector(".hero");
const heroArt = document.querySelector(".hero-art");
if (heroArt && !reducedMotion) {
  const colors = ["#74b9c3", "#8f88ad", "#86aab5"];
  for (let index = 0; index < 9; index++) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.style.setProperty("--spark-x", `${8 + ((index * 37) % 84)}%`);
    spark.style.setProperty("--spark-y", `${8 + ((index * 53) % 82)}%`);
    spark.style.setProperty("--spark-delay", `${(index % 9) * -0.7}s`);
    spark.style.setProperty("--spark-duration", `${3.2 + (index % 5) * 0.45}s`);
    spark.style.setProperty("--spark-size", `${2 + (index % 2)}px`);
    spark.style.setProperty("--spark-color", colors[index % colors.length]);
    heroArt.append(spark);
  }
}
if (hero && heroArt && !reducedMotion) {
  hero.addEventListener("pointermove", event => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroArt.style.setProperty("--parallax-x", `${x * 12}px`);
    heroArt.style.setProperty("--parallax-y", `${y * 9}px`);
  });
  hero.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--parallax-x", "0px");
    heroArt.style.setProperty("--parallax-y", "0px");
  });
}

const companion = document.getElementById("hero-mascot");
const companionPrompt = document.getElementById("mascot-prompt");
const companionMessage = document.getElementById("mascot-message");
const companionHints = ["Follow the signal.", "Small timing gaps can tell a story.", "Verify the result, then write it down."];
let companionHintIndex = 0;
companion?.addEventListener("click", () => {
  const opening = companion.getAttribute("aria-expanded") !== "true";
  companion.setAttribute("aria-expanded", String(opening));
  companion.classList.toggle("is-awake", opening);
  companionPrompt.hidden = !opening;
  if (opening) {
    companionMessage.textContent = companionHints[companionHintIndex % companionHints.length];
    companionHintIndex++;
  }
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || companion?.getAttribute("aria-expanded") !== "true") return;
  companion.setAttribute("aria-expanded", "false");
  companion.classList.remove("is-awake");
  companionPrompt.hidden = true;
});
