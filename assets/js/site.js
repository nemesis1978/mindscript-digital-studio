/* Mobile navigation remains a visible list when JavaScript is unavailable. */
const header = document.querySelector('.site-header');
const toggle = header?.querySelector('.nav-toggle');
const nav = header?.querySelector('.nav');
if (toggle && nav) {
  const language = document.documentElement.lang;
  const labels = language === 'en' ? ['Open menu', 'Close menu'] : ['Apri il menu', 'Chiudi il menu'];
  const mobile = matchMedia('(max-width: 960px)');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', labels[Number(open)]);
    nav.dataset.open = String(open);
  };
  header.classList.add('nav-enhanced');
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  nav.addEventListener('click', (event) => {
    if (!isOpen() || !event.target.closest('a')) return;
    if (event.target.closest('a').getAttribute('href')?.startsWith('#')) toggle.focus();
    setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    toggle.focus();
    setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });
  header.addEventListener('focusout', (event) => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  mobile.addEventListener('change', () => {
    if (mobile.matches && nav.contains(document.activeElement)) toggle.focus();
    setOpen(false);
  });
}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const reveals = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.06 });
  document.querySelectorAll('[data-reveal], .reveal-stagger').forEach((el) => reveals.observe(el));
}

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

const host = document.getElementById('signal-host');
if (host && 'IntersectionObserver' in window) {
  const capable = matchMedia('(min-width: 431px) and (any-pointer: fine)');
  let visible = false;
  let timer = 0;
  let active;
  let loading = false;
  let attempted = false;
  const allowed = () => capable.matches && !motion.matches && visible && !document.hidden;
  async function startSignal() {
    if (!allowed() || attempted || loading || active) return;
    clearTimeout(timer);
    timer = 0;
    loading = true;
    try {
      const { initSignalField } = await import('./signal-field.js');
      if (allowed()) {
        attempted = true;
        active = initSignalField(host);
      }
    } catch {
      attempted = true;
    } finally {
      loading = false;
    }
  }
  function scheduleSignal() {
    clearTimeout(timer);
    timer = 0;
    if (allowed() && !attempted && !loading && !active) timer = setTimeout(startSignal, 2500);
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scheduleSignal();
  }, { threshold: 0.1 });
  intersection.observe(host);
  host.closest('.hero').addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'touch') startSignal();
  }, { passive: true });
  const preferencesChanged = () => {
    if (active && (motion.matches || !capable.matches)) {
      active.dispose();
      active = undefined;
      attempted = false;
    }
    scheduleSignal();
  };
  capable.addEventListener('change', preferencesChanged);
  motion.addEventListener('change', preferencesChanged);
  document.addEventListener('visibilitychange', scheduleSignal);
}

// Il modulo non passa da un servizio di invio: compone una email nel programma di posta.
// Scelta deliberata: Netlify Forms non elabora i deploy caricati da terminale (sei invii di prova,
// zero registrati: il servizio risponde con la pagina statica invece di prendere in carico il POST).
// Un modulo che finge di inviare è peggio di nessun modulo.
const form = document.querySelector('[data-mailto-form]');
if (form) {
  const output = form.querySelector('[data-form-status]');
  const en = document.documentElement.lang === 'en';
  const destinatario = form.dataset.mailtoForm;
  const inCorso = en
    ? 'Opening your email program with the message ready to send. If nothing happens, write to '
    : 'Si sta aprendo il tuo programma di posta con il messaggio pronto. Se non succede nulla, scrivi a ';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const dati = new FormData(form);
    const leggi = (chiave) => (dati.get(chiave) || '').toString().trim();
    const tipo = leggi('project');
    const oggetto = en ? `Project enquiry — ${tipo || 'website'}` : `Richiesta di progetto — ${tipo || 'sito web'}`;
    const righe = [
      en ? 'Name' : 'Nome', leggi('name'),
      'Email', leggi('email'),
      en ? 'Company' : 'Azienda', leggi('company'),
      en ? 'Phone' : 'Telefono', leggi('phone'),
      en ? 'Project type' : 'Tipo di progetto', tipo,
      '', en ? 'Message' : 'Messaggio', leggi('message')
    ].filter((riga) => riga !== '');
    const link = `mailto:${destinatario}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(righe.join(String.fromCharCode(10)))}`;
    if (output) {
      output.innerHTML = `${inCorso}<a href="mailto:${destinatario}">${destinatario}</a>.`;
    }
    form.dataset.lastmailto = link;  // traccia verificabile: il collaudo la legge
    window.location.href = link;
  });
}
