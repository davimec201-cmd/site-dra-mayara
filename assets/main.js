const header = document.querySelector('.site-header');
const toggle = document.querySelector('#nav-toggle');
const nav = header.querySelector('nav');
const navItems = [...nav.querySelectorAll('a')];
const sections = [...document.querySelectorAll('main > section')].map((section) => {
  const id = section.classList.contains('hero') ? 'inicio' : section.id;
  return { section, link: navItems.find((a) => a.hash === '#' + id) };
});

function menu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
toggle.addEventListener('click', () => menu(!header.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target)) menu(false);
});
window.matchMedia('(max-width: 1010px)').addEventListener('change', () => menu(false));

function updateNav() {
  header.classList.toggle('scrolled', window.scrollY > 35);
  const active = sections
    .filter(({ section }) => section.getBoundingClientRect().top <= 145)
    .at(-1)?.link;
  for (const a of navItems) {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
document.querySelectorAll('.gallery').forEach((gallery) => {
  const track = gallery.querySelector('.track');
  const count = track.children.length;
  const [prev, next] = gallery.querySelectorAll('button');
  const render = (n) => String(n).padStart(2, '0');
  const number = gallery.querySelector('.gallery-number');
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  function slide(delta) {
    const to = (index() + delta + count) % count;
    track.scrollTo({
      left: to * track.clientWidth,
      behavior: reduceMotion.matches ? 'instant' : 'smooth',
    });
  }
  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  track.addEventListener(
    'scroll',
    () => {
      const caption = render(index() + 1) + ' / ' + render(count);
      if (number.textContent !== caption) number.textContent = caption;
    },
    { passive: true },
  );
});

// Local-only event. No third-party scripts, campaign identifiers or patient information.
document.querySelectorAll('a[data-contact]').forEach((link) => {
  link.addEventListener('click', () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'whatsapp_click',
      page_type: document.body.classList.contains('landing') ? 'campanha' : 'institucional',
      placement: link.dataset.contact,
    });
  });
});

// Keep the links functional when someone opens the files directly after extracting the ZIP.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href="blefaroplastia/"],a[href="../"]')) {
    link.href += 'index.html';
  }
}

// Pares completos, sem recortes. Só a posição na galeria é mantida.
document.querySelectorAll('.cases').forEach((section) => {
  const track = section.querySelector('.case-track');
  const photos = [...track.children];
  const dialog = section.querySelector('dialog');
  const screen = dialog.querySelector('.case-screen');
  const captions = section.querySelectorAll('[role=status]');
  let current = 0;
  function display(index) {
    current = (index + photos.length) % photos.length;
    captions.forEach((node) => {
      const text = 'Caso ' + (current + 1) + ' de ' + photos.length;
      if (node.textContent !== text) node.textContent = text;
    });
    if (dialog.open) {
      const image = photos[current].cloneNode();
      image.loading = 'eager';
      screen.replaceChildren(image);
    }
  }
  function align(behavior) {
    const left = photos[current].offsetLeft - photos[0].offsetLeft;
    track.scrollTo({ left, behavior });
  }
  function move(delta) {
    display(current + delta);
    if (!dialog.open) align('instant');
  }
  function expand() {
    dialog.showModal();
    display(current);
  }
  section.querySelector('.expand-case').addEventListener('click', expand);
  dialog.querySelector('.close-case').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    align('instant');
    screen.replaceChildren();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    }
  });
  section
    .querySelectorAll('.case-prev')
    .forEach((button) => button.addEventListener('click', () => move(-1)));
  section
    .querySelectorAll('.case-next')
    .forEach((button) => button.addEventListener('click', () => move(1)));
  track.addEventListener(
    'scroll',
    () => {
      const step = photos[1].offsetLeft - photos[0].offsetLeft;
      if (!dialog.open && step > 0)
        display(Math.max(0, Math.min(photos.length - 1, Math.round(track.scrollLeft / step))));
    },
    { passive: true },
  );
  track.addEventListener('click', (e) => {
    if (e.target.tagName === 'IMG') {
      display(photos.indexOf(e.target));
      expand();
    }
  });
  section.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  screen.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  screen.addEventListener(
    'touchend',
    (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY))
        move(dx < 0 ? 1 : -1);
      start = null;
    },
    { passive: true },
  );
});
