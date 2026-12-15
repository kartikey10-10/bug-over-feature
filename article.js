const params = new URLSearchParams(location.search);
const type = params.get("type");
const id = params.get("id");
const main = document.getElementById("article-main");
const progressBar = document.querySelector(".reading-progress span");
document.documentElement.classList.add("js");

function addInline(parent, value) {
  const parts = String(value ?? "").split(/(`[^`]+`)/g);
  for (const part of parts) {
    if (part.startsWith("`") && part.endsWith("`")) {
      const code = document.createElement("code"); code.textContent = part.slice(1, -1); parent.append(code);
    } else parent.append(document.createTextNode(part));
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function evidenceFigure(imageInfo) {
  const figure = element("figure", "evidence-figure");
  const link = document.createElement("a"); link.href = imageInfo.src; link.target = "_blank"; link.rel = "noreferrer"; link.setAttribute("aria-label", `Open image: ${imageInfo.caption || "lab evidence"}`);
  const image = document.createElement("img"); image.src = imageInfo.src; image.alt = imageInfo.alt || "Lab evidence screenshot"; image.loading = "lazy"; link.append(image);
  const caption = element("figcaption"); addInline(caption, imageInfo.caption || "Lab evidence");
  figure.append(link, caption); return figure;
}

function render(entry) {
  const heading = document.createElement("article");
  const hero = element("header", "article-hero");
  const copy = element("div", "article-hero-copy");
  const category = element("div", "article-category");
  category.append(element("span", "status-dot"));
  const categoryNames = { "web-penetration-testing": "WEB PENETRATION TESTING", "network-penetration-testing": "NETWORK PENETRATION TESTING", "ai-red-teaming": "AI RED TEAMING" };
  category.append(document.createTextNode(` ${type === "creations" ? "PROJECT / CREATION" : categoryNames[entry.category || "web-penetration-testing"] || "WEB PENETRATION TESTING"}`));
  const title = element("h1");
  const titleMain = document.createTextNode(entry.title);
  title.append(titleMain);
  const dek = element("p", "article-dek", entry.summary || "Notes and details from the work.");
  const byline = element("div", "article-byline");
  byline.append(document.createTextNode("WRITTEN BY "));
  byline.append(element("b", "", "KARTIKEY"));
  byline.append(element("i"));
  byline.append(document.createTextNode(type === "creations" ? "BUILD LOG" : "FIELD NOTE"));
  const mascot = element("div", "article-mascot");
  const mascotImage = document.createElement("img"); mascotImage.src = "assets/bugverse-mascot.svg"; mascotImage.alt = "";
  mascot.append(mascotImage, element("span", "", "BUGVERSE FIELD COMPANION"));
  copy.append(category, title, dek, byline, mascot);
  hero.append(copy);
  if (entry.image) {
    const figure = element("figure", "article-cover");
    const image = document.createElement("img"); image.src = entry.image; image.alt = "";
    const caption = element("figcaption", "", entry.meta || "BUGVERSE / FIELD NOTE");
    figure.append(image, caption); hero.append(figure);
  }
  heading.append(hero);
  const content = element("div", "article-content");
  (entry.sections || []).forEach((item, index) => {
    const section = element("section", "article-section");
    const row = element("div", "section-heading");
    row.append(element("span", "section-number", String(index + 1).padStart(2, "0")));
    const label = element("div"); label.append(element("p", "section-kicker", index === 0 ? "OVERVIEW" : index === 1 ? "DETAILS" : "METHOD"));
    label.append(element("h2", "", item.title || `Section ${index + 1}`)); row.append(label);
    const body = element("div", "section-copy");
    for (const paragraph of String(item.body || "").split(/\n\s*\n/).filter(Boolean)) {
      const p = element("p"); addInline(p, paragraph); body.append(p);
    }
    if (Array.isArray(item.steps) && item.steps.length) {
      const list = element("ol", "method-list");
      const evidence = Array.isArray(item.evidence) ? item.evidence : [];
      item.steps.forEach((step, stepIndex) => {
        const li = document.createElement("li");
        li.append(element("span", "", String(stepIndex + 1).padStart(2, "0")));
        const p = element("p"); addInline(p, typeof step === "string" ? step : step.text); li.append(p);
        const related = evidence.filter(imageInfo => Number(imageInfo.step) === stepIndex + 1);
        if (related.length) {
          const gallery = element("div", "step-evidence");
          related.forEach(imageInfo => gallery.append(evidenceFigure(imageInfo)));
          li.append(gallery);
        }
        list.append(li);
      });
      body.append(list);
    }
    if (item.note) { const note = element("aside", "article-note"); note.append(element("span", "", type === "creations" ? "PROJECT NOTE" : "LAB RESULT / NOTE")); const p = element("p"); addInline(p, item.note); note.append(p); body.append(note); }
    if (Array.isArray(item.evidence) && item.evidence.length) {
      const unassigned = item.evidence.filter(imageInfo => !Number(imageInfo.step));
      if (unassigned.length) {
        const gallery = element("div", "article-evidence");
        unassigned.forEach(imageInfo => gallery.append(evidenceFigure(imageInfo)));
        body.append(gallery);
      }
    }
    section.append(row, body); content.append(section);
  });
  const footer = element("footer", "article-end");
  footer.append(element("span", "", `${type === "creations" ? "BUILD LOG" : "FIELD NOTE"} / BUGVERSE`));
  const collectionPath = type === "creations" ? "creations.html" : "writeups.html";
  const back = element("a", "", type === "creations" ? "Back to creations →" : "Back to write-ups →"); back.href = collectionPath; footer.append(back); content.append(footer);
  heading.append(content); main.replaceChildren(heading);
  document.title = `${entry.title} | Bugverse`;
  document.getElementById("article-index").textContent = `${type === "creations" ? "BUILD" : "LAB"} / ${String((entry._index || 0) + 1).padStart(3, "0")}`;
  document.querySelector(".back-link").href = collectionPath;
  document.querySelector(".back-link").lastChild.textContent = type === "creations" ? " CREATIONS" : " WRITE-UPS";
  const sections = [...content.querySelectorAll(".article-section")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((changes, current) => changes.forEach(change => { if (change.isIntersecting) { change.target.classList.add("is-visible"); current.unobserve(change.target); } }), { threshold: .06 });
    sections.forEach(section => observer.observe(section));
  } else sections.forEach(section => section.classList.add("is-visible"));
  const updateProgress = () => { const max = document.documentElement.scrollHeight - innerHeight; progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
  addEventListener("scroll", updateProgress, { passive: true }); updateProgress();
}

fetch(`content.json?v=${Date.now()}`, { cache: "no-store" }).then(response => response.json()).then(data => {
  const collection = data[type];
  const index = Array.isArray(collection) ? collection.findIndex(item => item.id === id && item.status === "published") : -1;
  if (index < 0) throw new Error("This page is unavailable.");
  render({ ...collection[index], _index: index });
}).catch(() => { main.replaceChildren(element("p", "article-loading", "This page is unavailable. Go back to Bugverse and choose a published entry.")); });
