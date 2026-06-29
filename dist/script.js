const COMPONENT_ROOT = '/components';

const features = [
  ['✓', 'Safe Preview Mode', 'Scan first and review every cleanup category before making changes.', 'Review before removal'],
  ['✦', 'Temporary File Cleanup', 'Target common temporary Windows files and routine system clutter.', 'Focused cleanup targets'],
  ['◎', 'Browser Cache Cleanup', 'Clear selected browser cache and temporary internet files.', 'Preserves saved logins'],
  ['↓', 'Recover Disk Space', 'Reclaim storage from files that accumulate during everyday use.', 'Clear space estimates'],
  ['≡', 'Cleanup Reports', 'See a concise summary of what was removed after every cleanup.', 'Transparent results'],
  ['◇', 'Simple Activation', 'Use a local license file to unlock the full cleanup workflow.', 'One-time purchase'],
];

async function fetchComponent(name) {
  const response = await fetch(`${COMPONENT_ROOT}/${name}.html`);
  if (!response.ok) throw new Error(`Unable to load component: ${name}`);
  return response.text();
}

async function loadComponents() {
  const slots = [...document.querySelectorAll('[data-component]')];
  if (!slots.length) return;
  const names = [...new Set(slots.map((slot) => slot.dataset.component))];
  const entries = await Promise.all(names.map(async (name) => [name, await fetchComponent(name)]));
  const components = Object.fromEntries(entries);

  slots.forEach((slot) => {
    slot.outerHTML = components[slot.dataset.component];
  });

  const featureTemplateMarkup = await fetchComponent('feature-card');
  document.body.insertAdjacentHTML('beforeend', featureTemplateMarkup);
  renderFeatureCards();
}

function renderFeatureCards() {
  const grid = document.querySelector('[data-feature-grid]');
  const template = document.querySelector('#feature-card-template');
  if (!grid || !template) return;

  features.forEach(([icon, title, description, detail]) => {
    const card = template.content.cloneNode(true);
    card.querySelector('.feature-icon').textContent = icon;
    card.querySelector('h3').textContent = title;
    card.querySelector('p').textContent = description;
    card.querySelector('small').textContent = detail;
    grid.append(card);
  });
}

function initializeNavigation() {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  if (!menuButton || !nav) return;

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });

  nav.addEventListener('click', (event) => {
    if (event.target.matches('a')) {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
  });
}

function initializeReveals() {
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        instance.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
}

function initializeFaq() {
  document.querySelectorAll('.faq details').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.faq details[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
}

function initializeGallery() {
  const dialog = document.querySelector('.gallery-dialog');
  if (!dialog) return;
  const dialogContent = dialog.querySelector('.dialog-content');
  const dialogCaption = dialog.querySelector('.dialog-caption');

  document.querySelectorAll('[data-gallery]').forEach((button) => {
    button.addEventListener('click', () => {
      dialogContent.replaceChildren(button.cloneNode(true));
      dialogContent.querySelector('button').removeAttribute('data-gallery');
      dialogCaption.textContent = button.closest('figure').querySelector('figcaption').textContent;
      dialog.showModal();
    });
  });

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

async function initializePage() {
  try {
    await loadComponents();
    initializeNavigation();
    initializeReveals();
    initializeFaq();
    initializeGallery();
  } catch (error) {
    console.error(error);
    document.documentElement.classList.add('component-error');
  }
}

initializePage();
