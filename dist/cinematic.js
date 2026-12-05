const scene = document.querySelector(".scene");
const stage = scene.querySelector(".stage");
const motion = window.matchMedia("(min-width: 740px) and (min-height: 590px) and (prefers-reduced-motion: no-preference)");

let frame = 0;
let lastProgress = -1;
let previousFrameTime = 0;

function renderScene(now) {
  frame = 0;
  const distance = scene.offsetHeight - stage.offsetHeight;
  if (distance <= 0) return;

  const scrollTravel = stage.getBoundingClientRect().top - scene.getBoundingClientRect().top;
  const scrollProgress = Math.min(1, Math.max(0, scrollTravel / distance));
  let progress = scrollProgress;

  if (lastProgress >= 0 && Math.abs(scrollProgress - lastProgress) > .001) {
    const elapsed = Math.max(0, now - previousFrameTime);
    const step = 1 - Math.exp(-elapsed / 48);
    progress = lastProgress + (scrollProgress - lastProgress) * step;
    previousFrameTime = now;
    frame = requestAnimationFrame(renderScene);
  }

  if (progress === lastProgress) return;
  lastProgress = progress;

  const portrait = Math.min(1, Math.max(0, (progress - .27) / .23));
  const exam = Math.min(1, Math.max(0, (progress - .41) / .31));
  const portraitFade = portrait * portrait * (3 - 2 * portrait);
  const examFade = exam * exam * (3 - 2 * exam);

  stage.style.setProperty("--room-scale", 1 + progress * .05);
  stage.style.setProperty("--title-shift", `${-42 * progress}px`);
  stage.style.setProperty("--portrait-opacity", 1 - portraitFade);
  stage.style.setProperty("--dog-x", `${48 * progress}px`);
  stage.style.setProperty("--dog-y", `${21 * progress}px`);
  stage.style.setProperty("--exam-opacity", examFade);
  stage.style.setProperty("--exam-scale", 1.065 - examFade * .065);
}

function scheduleScene() {
  if (frame) return;
  previousFrameTime = performance.now();
  frame = requestAnimationFrame(renderScene);
}

function updateMotion() {
  scene.classList.toggle("is-animated", motion.matches);
  lastProgress = -1;

  if (motion.matches) {
    window.addEventListener("scroll", scheduleScene, { passive: true });
    window.addEventListener("resize", scheduleScene);
    scheduleScene();
  } else {
    window.removeEventListener("scroll", scheduleScene);
    window.removeEventListener("resize", scheduleScene);
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

motion.addEventListener("change", updateMotion);
updateMotion();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: .25 });

  document.querySelectorAll(".service-media, .price-category").forEach((item) => revealObserver.observe(item));
}
