if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  for (const section of document.querySelectorAll('[data-reveal]')) observer.observe(section);
}

const hackathonHover = matchMedia('(min-width: 761px) and (hover: hover)');
for (const card of document.querySelectorAll('.hackathon-card')) {
  let hoverTimer;
  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && hackathonHover.matches && !card.open) {
      hoverTimer = setTimeout(() => { card.open = true; }, 85);
    }
  });
  card.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
}

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const desktopNavigation = matchMedia('(min-width: 821px)');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menuToggle.hidden = false;
header.dataset.menuReady = '';
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
desktopNavigation.addEventListener('change', () => setMenu(false));

const pageProgress = document.querySelector('.scroll-progress');
const backToTop = document.querySelector('.back-to-top');
const home = document.querySelector('#top');
const headerLinks = [...navigation.querySelectorAll('a')];
const sectionLinks = [...document.querySelectorAll('.section-rail a')];
const sectionTargets = sectionLinks.map((link) => document.querySelector(link.hash));
const topLevelSection = {
  hackathons: 'work',
  skills: 'experience',
};
for (const section of sectionTargets) section.tabIndex = -1;

function markCurrent(links, id) {
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

let scheduledFrame = 0;
let currentSection;
function updateScrollState() {
  scheduledFrame = 0;
  const page = document.documentElement;
  const range = Math.max(0, page.scrollHeight - innerHeight);
  pageProgress.style.transform = `scaleX(${range ? Math.min(1, Math.max(0, scrollY / range)) : 0})`;
  const headerBottom = header.getBoundingClientRect().bottom;
  backToTop.hidden = home.getBoundingClientRect().bottom > headerBottom;

  const readingLine = Math.max(headerBottom + 32, innerHeight * .37);
  let section = sectionTargets[0];
  for (const target of sectionTargets) {
    if (target.getBoundingClientRect().top > readingLine) break;
    section = target;
  }
  if (range > 0 && scrollY >= range - 2) section = sectionTargets.at(-1);
  if (currentSection !== section.id) {
    currentSection = section.id;
    markCurrent(sectionLinks, currentSection);
    markCurrent(headerLinks, topLevelSection[currentSection] || currentSection);
  }
}

function scheduleScrollUpdate() {
  if (!scheduledFrame) scheduledFrame = requestAnimationFrame(updateScrollState);
}
window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
window.addEventListener('load', scheduleScrollUpdate);
if ('ResizeObserver' in window) {
  new ResizeObserver(scheduleScrollUpdate).observe(document.body);
}
updateScrollState();
