const storySections = [...document.querySelectorAll(".story-section")];
const storyLinks = [...document.querySelectorAll(".article-rail a")];

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  storySections.forEach(section => revealObserver.observe(section));

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      storyLinks.forEach(link => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: "-18% 0px -68% 0px" });
  storySections.forEach(section => sectionObserver.observe(section));
} else {
  storySections.forEach(section => section.classList.add("is-visible"));
}
