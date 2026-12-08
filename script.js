const root = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: light)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function updateThemeControl() {
  const light = (root.dataset.theme ?? (systemTheme.matches ? 'light' : 'dark')) === 'light';
  themeToggle.setAttribute('aria-pressed', String(light));
  themeToggle.firstElementChild.textContent = light ? '☾' : '☼';
  document.querySelector('meta[name="theme-color"]').content = light ? '#f2f7fb' : '#08111e';
}

themeToggle.hidden = false;
updateThemeControl();
systemTheme.addEventListener('change', updateThemeControl);
themeToggle.addEventListener('click', () => {
  root.dataset.theme = themeToggle.getAttribute('aria-pressed') === 'true' ? 'dark' : 'light';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch { /* Keep the current theme. */ }
  updateThemeControl();
});

const menu = document.querySelector('#primary-nav');
const menuToggle = document.querySelector('.menu-toggle');
const mobile = matchMedia('(max-width: 880px)');

function setMenu(open) {
  menu.toggleAttribute('data-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menu.dataset.enhanced = '';
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => setMenu(!menu.hasAttribute('data-open')));
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !mobile.matches) return;
  setMenu(false);
  const destination = new URL(link.href);
  const current = location.pathname.replace(/index\.html$/, '');
  if (destination.pathname.replace(/index\.html$/, '') === current && destination.hash) {
    const section = document.getElementById(destination.hash.slice(1));
    section?.setAttribute('tabindex', '-1');
    section?.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.site-header')) setMenu(false);
});

const dialog = document.querySelector('#project-modal');
if (dialog?.showModal) {
  document.querySelectorAll('a[data-project]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const project = window.portfolioProjects?.[link.dataset.project];
      if (!project) return;
      event.preventDefault();
      dialog.querySelector('#modal-kicker').textContent = project.eyebrow;
      dialog.querySelector('#modal-title').textContent = project.title;
      dialog.querySelector('#modal-description').textContent = project.summary;
      dialog.querySelector('#modal-case').href = link.href;
      dialog.querySelector('#modal-repo').href = project.repo;
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const nodes = {
  client: ['Client', 'Starts the request. Check addressing, DNS resolution and reachability from the client first.'],
  firewall: ['Firewall', 'Checks the request against policy. Review ACL direction, rule order and deny logs.'],
  router: ['Router', 'Moves packets between network segments. Check the route table, next hop and return path.'],
  server: ['Server', 'Receives the request. Check whether the service is listening and review application logs.'],
  cloud: ['Cloud', 'Represents an upstream service. Check upstream routing, access policy and service health.']
};

function selectNode(buttons, selected) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
  return nodes[selected.dataset.node];
}

const topology = document.querySelector('#topology');
if (topology) {
  const buttons = topology.querySelectorAll('button[data-node]');
  const readout = topology.querySelector('#topology-readout');
  const motionButton = topology.querySelector('#topology-motion');
  buttons.forEach((button) => button.addEventListener('click', () => {
    const [title, description] = selectNode(buttons, button);
    topology.dataset.selected = button.dataset.node;
    const label = document.createElement('strong');
    label.textContent = title;
    readout.replaceChildren(label, ' · ' + description);
  }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      topology.classList.toggle('is-visible', entry.isIntersecting);
    }).observe(topology);
  }
  const updateMotionButton = () => { motionButton.hidden = reducedMotion.matches; };
  updateMotionButton();
  reducedMotion.addEventListener('change', updateMotionButton);
  motionButton.addEventListener('click', () => {
    const paused = topology.toggleAttribute('data-paused');
    motionButton.textContent = paused ? 'Resume' : 'Pause';
    motionButton.setAttribute('aria-label', motionButton.textContent + ' topology animation');
  });
}

const trace = document.querySelector('#trace');
if (trace) {
  const buttons = [...document.querySelectorAll('.lab-path button')];
  const scenario = document.querySelector('#lab-scenario');
  const result = document.querySelector('#lab-result');
  let timer;

  function inspect(button) {
    const [title, description] = selectNode(buttons, button);
    document.querySelector('#lab-title').textContent = title;
    document.querySelector('#lab-text').textContent = description;
  }
  function resetPath() {
    clearTimeout(timer);
    buttons.forEach((button) => button.classList.remove('traced', 'blocked'));
  }

  buttons.forEach((button) => button.addEventListener('click', () => {
    resetPath();
    inspect(button);
    result.textContent = 'Inspecting ' + nodes[button.dataset.node][0] + '.';
  }));
  scenario.addEventListener('change', () => {
    resetPath();
    result.textContent = 'Ready to trace.';
  });
  trace.addEventListener('click', () => {
    resetPath();
    const blocked = scenario.value === 'block';
    const lastHop = blocked ? 1 : buttons.length - 1;

    function visit(hop) {
      const button = buttons[hop];
      button.classList.add(blocked && hop === lastHop ? 'blocked' : 'traced');
      if (hop < lastHop) {
        if (reducedMotion.matches) visit(hop + 1);
        else timer = setTimeout(() => visit(hop + 1), 180);
        return;
      }
      inspect(button);
      result.textContent = blocked
        ? 'Blocked at the firewall. Downstream devices never receive this request.'
        : 'Delivered to the cloud service through all five hops.';
    }
    result.textContent = 'Tracing packet…';
    visit(0);
  });
}

const contact = document.querySelector('#contact-form');
const printResume = document.querySelector('#print-resume');
if (printResume) {
  printResume.hidden = false;
  printResume.addEventListener('click', () => window.print());
}

contact?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(contact);
  const name = data.get('name').trim().replace(/[\r\n]+/g, ' ');
  const email = data.get('email').trim();
  const message = data.get('message').trim();
  const subject = encodeURIComponent('Portfolio inquiry from ' + name);
  const body = encodeURIComponent(message + '\r\n\r\n' + name + '\r\n' + email);
  contact.querySelector('.form-status').textContent = 'Review and send the draft in your email app.';
  location.href = 'mailto:basitrehman159@gmail.com?subject=' + subject + '&body=' + body;
});

const feed = document.querySelector('#updates');
if (feed) {
  const refresh = feed.querySelector('#refresh-news');
  const status = feed.querySelector('#news-status');
  const list = feed.querySelector('#news-grid');
  let loaded = false;

  async function loadNews() {
    refresh.disabled = true;
    status.textContent = 'Loading stories…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('https://hn.algolia.com/api/v1/search_by_date?tags=story&query=technology&hitsPerPage=6', { signal: controller.signal });
      if (!response.ok) throw new Error('News service unavailable');
      const { hits } = await response.json();
      const stories = hits.filter((item) => item.title && /^\d+$/.test(item.objectID)).map((item) => {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = 'https://news.ycombinator.com/item?id=' + item.objectID;
        link.textContent = item.title;
        row.append(link);
        return row;
      });
      list.replaceChildren(...stories);
      loaded = true;
      status.textContent = stories.length ? '' : 'No stories returned.';
    } catch {
      status.textContent = loaded ? 'Refresh unavailable. Showing the previous stories.' : 'Feed unavailable. Open Hacker News directly or try again.';
    } finally {
      clearTimeout(timeout);
      refresh.disabled = false;
    }
  }

  feed.addEventListener('toggle', () => { if (feed.open && !loaded && !refresh.disabled) loadNews(); });
  refresh.addEventListener('click', loadNews);
  function openLinkedFeed() {
    if (location.hash === '#updates') feed.open = true;
  }
  window.addEventListener('hashchange', openLinkedFeed);
  openLinkedFeed();
}

function loadAnimationScript(filename) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/' + filename;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

const tiltSurfaces = '.topology, .project-card, .skills-grid article, .lab, .detail-visual';
const revealItems = [
  '.section-heading', '.work-grid', '.feature > *', '.timeline > *', '.lab',
  '.skills-grid', '.credentials', '.about-summary > *', '.contact-intro', '.contact-form',
  '.subpage h1', '.project-detail-content h2', '.project-cta', '.footer-inner'
].join(', ');
const precisePointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

function addPointerTilt(surface) {
  let frame;
  let bounds;

  function reset() {
    cancelAnimationFrame(frame);
    surface.removeAttribute('data-tilting');
    surface.style.removeProperty('--tilt-x');
    surface.style.removeProperty('--tilt-y');
  }

  surface.addEventListener('pointerenter', () => {
    bounds = surface.getBoundingClientRect();
  });
  surface.addEventListener('pointermove', (event) => {
    if (!precisePointer.matches || !bounds || event.pointerType === 'touch') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const x = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5));
      const y = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5));
      surface.style.setProperty('--tilt-x', (-y * 20).toFixed(2) + 'deg');
      surface.style.setProperty('--tilt-y', (x * 24).toFixed(2) + 'deg');
      surface.dataset.tilting = '';
    });
  });
  surface.addEventListener('pointerleave', reset);
  surface.addEventListener('pointercancel', reset);
  precisePointer.addEventListener('change', reset);
}

window.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll(tiltSurfaces).forEach(addPointerTilt);
  if (reducedMotion.matches) return;

  try {
    await loadAnimationScript('gsap.min.js');
    await loadAnimationScript('ScrollTrigger.min.js');
    const splash = document.querySelector('.splash');
    await Promise.allSettled(splash?.getAnimations().map((animation) => animation.finished) ?? []);
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add({
      motion: '(prefers-reduced-motion: no-preference)',
      touch: '(pointer: coarse)'
    }, ({ conditions }) => {
      if (!conditions.motion) return;
      const rotation = conditions.touch ? 3 : 7;
      const distance = conditions.touch ? 8 : 15;
      const heroItems = document.querySelectorAll('.hero-copy > *');
      if (heroItems.length && scrollY < 80) {
        gsap.from(heroItems, {
          transformPerspective: 950, rotationX: -rotation, y: distance, opacity: .76,
          duration: .55, ease: 'power3.out', stagger: .075, clearProps: 'transform,opacity'
        });
      }

      document.querySelectorAll('main .section, .project-detail-content, .project-cta, .site-footer').forEach((section) => {
        const items = [...section.querySelectorAll(revealItems)].flatMap((item) =>
          item.matches('.work-grid, .skills-grid') ? [...item.children] : [item]
        );
        if (!items.length) return;
        gsap.from(items, {
          y: distance, opacity: .82, duration: .5, stagger: .065, ease: 'power3.out',
          immediateRender: false, clearProps: 'transform,opacity',
          scrollTrigger: { trigger: items[0], start: 'top 91%', once: true }
        });
      });
    });
  } catch {
    // Content and CSS interactions remain available when the animation CDN is unavailable.
  }
});
