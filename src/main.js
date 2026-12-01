import { gsap } from 'gsap';
import { Collapse } from 'bootstrap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

document.querySelector('#year').textContent = new Date().getFullYear();

const backToTop = document.querySelector('.back-to-top');
const updateBackToTop = () => {
  const isVisible = window.scrollY > 480;
  backToTop?.classList.toggle('is-visible', isVisible);
  backToTop?.setAttribute('aria-hidden', String(!isVisible));
  backToTop?.setAttribute('tabindex', isVisible ? '0' : '-1');
};
updateBackToTop();
window.addEventListener('scroll', updateBackToTop, { passive: true });

const sectionLinks = [...document.querySelectorAll('.navbar-nav a[data-section]')];
if (sectionLinks.length && 'IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
    if (!visible) return;
    sectionLinks.forEach((link) => {
      if (link.dataset.section === visible.target.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-25% 0px -60% 0px' });
  sectionLinks.forEach((link) => {
    const section = document.getElementById(link.dataset.section);
    if (section) sectionObserver.observe(section);
  });
}

const navigation = document.querySelector('#main-nav');
navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 991.98px)').matches) {
      Collapse.getOrCreateInstance(navigation).hide();
    }
  });
});

// Activity cards: the toggle reads "Hide details" while its panel is open.
document.querySelectorAll('.activity-card .project-details-toggle').forEach((toggle) => {
  const panel = document.querySelector(toggle.dataset.bsTarget);
  const label = toggle.firstChild;
  panel?.addEventListener('show.bs.collapse', () => { label.textContent = 'Hide details '; });
  panel?.addEventListener('hide.bs.collapse', () => { label.textContent = 'Show details '; });
});

const contactForm = document.querySelector('#contact-form');
contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = new FormData(contactForm);
  const name = String(values.get('name') || '').trim();
  const email = String(values.get('email') || '').trim();
  const subject = String(values.get('subject') || 'Portfolio inquiry').trim();
  const message = String(values.get('message') || '').trim();
  const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  document.querySelector('#contact-status').textContent = 'Your email app is opening with your message ready to send.';
  window.location.href = `mailto:ismamhossain2000@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const projectTrack = document.querySelector('#project-track');
if (projectTrack) {
  const slides = [...projectTrack.children];
  const prevButton = document.querySelector('#project-prev');
  const nextButton = document.querySelector('#project-next');
  const status = document.querySelector('#project-status');
  const gap = () => parseFloat(getComputedStyle(projectTrack).columnGap) || 0;
  const step = () => slides[0].getBoundingClientRect().width + gap();
  const scrollBySlides = (direction) => projectTrack.scrollBy({ left: direction * step(), behavior: reduceMotion ? 'auto' : 'smooth' });

  slides.forEach((slide, index) => slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`));

  const dotsContainer = document.querySelector('#project-dots');
  let dots = [];

  // One dot per scroll position, so the count adapts to how many cards fit on screen.
  const renderDots = (positions) => {
    if (dots.length === positions) return;
    dotsContainer.replaceChildren();
    dots = Array.from({ length: positions }, (_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `Go to project ${index + 1}`);
      dot.addEventListener('click', () => projectTrack.scrollTo({ left: index * step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
      dotsContainer.append(dot);
      return dot;
    });
  };

  const updateCarousel = () => {
    const first = Math.min(slides.length - 1, Math.round(projectTrack.scrollLeft / step()));
    const visible = Math.max(1, Math.floor((projectTrack.clientWidth + gap() + 2) / step()));
    const last = Math.min(slides.length, first + visible);
    const atStart = projectTrack.scrollLeft <= 2;
    const atEnd = projectTrack.scrollLeft + projectTrack.clientWidth >= projectTrack.scrollWidth - 2;
    status.textContent = last - first > 1 ? `Projects ${first + 1}–${last} of ${slides.length}` : `Project ${first + 1} of ${slides.length}`;
    prevButton.disabled = atStart;
    nextButton.disabled = atEnd;
    renderDots(slides.length - visible + 1);
    dots.forEach((dot, index) => {
      const active = index === Math.min(first, dots.length - 1);
      dot.classList.toggle('is-active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    // Soft edge fades hint that more cards are off-screen.
    projectTrack.style.setProperty('--fade-left', atStart ? '0px' : '2.5rem');
    projectTrack.style.setProperty('--fade-right', atEnd ? '0px' : '2.5rem');
  };

  prevButton.addEventListener('click', () => scrollBySlides(-1));
  nextButton.addEventListener('click', () => scrollBySlides(1));
  projectTrack.addEventListener('keydown', (event) => {
    if (event.target !== projectTrack) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); scrollBySlides(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); scrollBySlides(-1); }
  });
  projectTrack.addEventListener('scroll', updateCarousel, { passive: true });
  window.addEventListener('resize', updateCarousel);
  updateCarousel();
}

if (!reduceMotion) {
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.from('.portrait-wrap', { scale: 0.82, opacity: 0, duration: 0.8 })
    .from('.hero-title', { y: 30, opacity: 0, duration: 0.7 }, '-=0.2')
    .from('.hero-role, .hero-summary, .hero-actions, .hero-social', { y: 16, opacity: 0, duration: 0.45, stagger: 0.1 }, '-=0.25');

  gsap.utils.toArray('.project-feature, .activity-card, .skill-group, .contact-section > *').forEach((element) => {
    gsap.from(element, {
      y: 24,
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  });
}

