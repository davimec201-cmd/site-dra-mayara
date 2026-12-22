// Aviso de cookies. Tag Manager e Clarity só carregam depois do "Aceitar".
(() => {
  const KEY = 'mtc_cookies';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000; // pergunta de novo após 6 meses
  let memory = null;
  let loaded = false;
  let banner = null;

  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Date.now() - saved.date < MAX_AGE) return saved.choice;
    } catch {}
    return memory;
  };
  const save = (choice) => {
    memory = choice;
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice, date: Date.now() }));
    } catch {}
  };

  const addScript = (src) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  };
  const loadTags = () => {
    if (loaded) return;
    loaded = true;
    window.clarity =
      window.clarity ||
      function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    addScript('https://www.clarity.ms/tag/yuo80uyy0q');
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    addScript('https://www.googletagmanager.com/gtm.js?id=GTM-WDVNNV6K');
  };

  const clearCookies = () => {
    const host = location.hostname.replace(/^www\./, '');
    for (const item of document.cookie.split(';')) {
      const name = item.split('=')[0].trim();
      if (!/^(_ga|_gid|_gcl|_gac|_cl|mtc_gclid)/.test(name)) continue;
      for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${host}`]) {
        document.cookie = `${name}=; max-age=0; path=/${domain}`;
      }
    }
    try {
      for (const store of [localStorage, sessionStorage]) {
        for (const name of Object.keys(store)) {
          if (/^(_gcl|_cl)/.test(name)) store.removeItem(name);
        }
      }
    } catch {}
  };

  const close = () => {
    if (banner) banner.remove();
    banner = null;
  };
  const choose = (choice) => {
    save(choice);
    close();
    if (choice === 'aceito') return loadTags();
    clearCookies();
    // Um script já carregado só para de medir com a página recarregada.
    if (loaded) location.reload();
  };

  const open = () => {
    if (banner) return;
    banner = document.createElement('section');
    banner.className = 'cookie-notice';
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML =
      '<p>Usamos cookies do Google e da Microsoft para medir o uso do site e os anúncios. Se recusar, o site funciona igual.</p>' +
      '<div><button type="button" data-choice="recusado">Recusar</button>' +
      '<button type="button" data-choice="aceito">Aceitar</button></div>';
    banner.addEventListener('click', (event) => {
      const button = event.target.closest('[data-choice]');
      if (button) choose(button.dataset.choice);
    });
    document.body.appendChild(banner);
  };

  const style = document.createElement('style');
  style.textContent = `
.cookie-notice{position:fixed;z-index:90;left:16px;right:16px;bottom:max(16px,env(safe-area-inset-bottom));max-width:760px;margin:0 auto;padding:18px 20px;display:flex;align-items:center;gap:20px;background:#fbf9f5;color:#33424e;border:1px solid #d6cec2;border-radius:12px;box-shadow:0 14px 40px rgba(23,39,53,.24);font-size:15px;line-height:1.5}
.cookie-notice p{margin:0;flex:1}
.cookie-notice div{display:flex;gap:10px}
.cookie-notice button{min-width:108px;min-height:44px;padding:10px 18px;border:1px solid #172735;border-radius:6px;background:#172735;color:#fff;font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer}
.cookie-notice button:hover{background:#2b4254}
.cookie-prefs{background:none;border:0;padding:8px 0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
@media(max-width:640px){.cookie-notice{flex-direction:column;align-items:stretch;gap:14px;padding:16px}.cookie-notice button{flex:1}}`;
  document.head.appendChild(style);

  document.querySelectorAll('.cookie-prefs').forEach((button) => button.addEventListener('click', open));

  const choice = read();
  if (choice === 'aceito') loadTags();
  else if (choice !== 'recusado') open();
})();
