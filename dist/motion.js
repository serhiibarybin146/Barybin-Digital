const scene = document.querySelector('.motion-scene');
const portrait = scene.querySelector('.motion-portrait');
const frames = [...portrait.querySelectorAll('i')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let scheduled = false;

function renderScene() {
  scheduled = false;
  const distance = scene.offsetHeight - scene.firstElementChild.offsetHeight;
  const progress = reducedMotion.matches || distance < 1
    ? 0
    : Math.max(0, Math.min(1, -scene.getBoundingClientRect().top / distance));
  scene.style.setProperty('--turn', progress.toFixed(4));
  scene.style.setProperty('--portrait-scale', (1.08 - progress * 0.11).toFixed(4));
  scene.style.setProperty('--portrait-shift', (4 - progress * 7).toFixed(2) + '%');
  const position = progress * (frames.length - 1);
  for (const [index, frame] of frames.entries()) {
    frame.style.opacity = String(Math.max(0, Math.min(1, position - index + 1)));
  }
}

function scheduleScene() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(renderScene);
  }
}

window.addEventListener('scroll', scheduleScene, { passive: true });
window.addEventListener('resize', scheduleScene);
reducedMotion.addEventListener('change', scheduleScene);
renderScene();
