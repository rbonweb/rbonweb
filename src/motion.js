import { animate } from "motion/mini";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const running = new Set();
let observer;
const ease = [0.22, 1, 0.36, 1];
function reveal(el, delay = 0, distance = 30, duration = 0.85) {
  el.classList.remove("reveal-pending");
  if (reduced.matches) return;
  try {
    const motion = animate(el,
      { opacity: [0, 1], transform: [`translateY(${distance}px)`, "translateY(0px)"] },
      { duration, delay, ease });
    running.add(motion);
    Promise.resolve(motion).then(() => {
      el.style.removeProperty("transform");
      el.style.removeProperty("opacity");
      running.delete(motion);
    }, () => running.delete(motion));
  } catch { el.classList.remove("reveal-pending"); }
}
if (!reduced.matches && "IntersectionObserver" in window) {
  const initial = Array.from(document.querySelectorAll(".hero-kicker, .hero-line, .hero-gradient, .hero-copy .intro, .hero-copy .actions, .hero-aside"));
  initial.forEach((el, i) => reveal(el, 0.07 + i * 0.105, 25, 0.95));
  const groups = Array.from(document.querySelectorAll(".proof > div, .section-head, .service, .consulting > div, .project, .about > div, .cta > *, .tech"));
  observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
      observer.unobserve(entry.target);
      reveal(entry.target, Math.min(i * 0.075, 0.3));
    });
  }, { threshold: 0.085, rootMargin: "0px 0px 8px 0px" });
  groups.forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight + 10) el.classList.add("reveal-pending");
    observer.observe(el);
  });
  const scrollBar = document.querySelector(".scroll-progress");
  let frame = 0;
  const update = () => {
    frame = 0;
    const total = document.documentElement.scrollHeight - innerHeight;
    scrollBar.style.transform = `scaleX(${total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0})`;
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  scrollBar.style.display = "block";
  update();
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  reduced.addEventListener("change", (e) => {
    if (e.matches) {
      observer.disconnect();
      groups.forEach((el) => el.classList.remove("reveal-pending"));
      running.forEach((motion) => motion.cancel());
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      scrollBar.style.display = "none";
    }
  });
}
