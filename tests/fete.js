// Tests Lot 4 (Playwright) : thèmes saisonniers, fêtes, calendrier musulman hors ligne, sélecteur manuel, migration '0', FR/EN/AR, RTL, responsive, zéro réseau.
const { chromium } = require('playwright');
const BASE = process.env.BASE_LOCAL;
let ok = 0, ko = 0;
const T = (n, c) => { console.log(c ? 'OK  ' : 'FAIL', n); c ? ok++ : ko++; };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  const errs = [];
  const extReqs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('request', req => {
    const u = req.url();
    if (/^https?:/.test(u) && !u.startsWith(BASE)) extReqs.push(u);
  });

  const at = s => p.clock.setFixedTime(new Date(s));
  const etat = () => p.evaluate(() => {
    viewApp();
    return {
      k: document.documentElement.dataset.fete || null,
      s: !!document.querySelector('.entete.deco'),
      v: (document.querySelector('.fetev') || {}).textContent || '',
      ca: document.querySelector('.hero .big').textContent,
      qe: !!document.querySelector('main>#qe')
    };
  });

  await at('2026-12-20T10:00:00');
  await p.goto(BASE + 'index.html');
  // Désactive le rappel mot de passe (testé séparément dans tests/mdp-rappel.js) pour que les sauts d'horloge (2026→2033) ne rouvrent pas #pwnov et ne rendent pas #app inert.
  await p.evaluate(() => localStorage.setItem('amk.pwn', JSON.stringify({ n: 1, u: 0, off: 1 })));
  await p.waitForSelector('#nopw');
  await p.click('#nopw');
  await p.waitForSelector('#rk');
  await p.check('#ok');
  await p.click('#next');
  await p.waitForSelector('nav');
  await p.evaluate(() => { db.encaissements.push({ id: 'e1', date: '2026-06-10', montant: 8370000, annule: null, cat: 'services' }); });

  let ca = null;
  for (const [d, k] of [
    ['2026-12-16T23:59:59', 'hiver'],
    ['2026-12-17T00:00:01', 'mille_etoiles'],
    ['2026-12-24T23:59:59', 'mille_etoiles'],
    ['2026-12-25T00:00:01', 'mille_etoiles'],
    ['2026-12-31T23:59:59', 'mille_etoiles'],
    ['2027-01-01T00:00:01', 'mille_etoiles'],
    ['2027-01-02T00:00:01', 'mille_etoiles'],
    ['2027-01-10T23:59:59', 'mille_etoiles'],
    ['2027-01-11T00:00:01', 'maroc'],
    ['2027-01-12T00:00:01', 'hiver'],
    ['2027-01-14T00:00:01', 'yennayer'],
    ['2027-05-01T10:00:00', 'printemps'],
    ['2027-07-15T10:00:00', 'ete'],
    ['2027-10-31T10:00:00', 'maroc'],
    ['2031-01-01T10:00:00', 'mille_etoiles'],
    ['2031-01-02T10:00:00', 'ramadan'],
    ['2031-01-14T10:00:00', 'yennayer'],
    ['2033-01-03T10:00:00', 'aid_fitr']
  ]) {
    await at(d);
    const e = await etat();
    T(d.replace('T', ' ') + ' : ' + k, e.k === k && e.s && e.v.length > 0 && e.qe);
    if (d.startsWith('2026')) {
      ca = ca || e.ca;
      if (e.ca !== ca) T('montant du plafond inchangé', false);
    }
  }
  T('montant affiché : 83 700 DH', ca.replace(/\D/g, '') === '83700');

  // Sélecteur manuel + persistance au rechargement + désactivation
  await at('2026-12-20T10:00:00');
  await p.evaluate(() => nav('more', 'aff'));
  await p.waitForSelector('#fete-mode');
  T('aucun rappel bloquant avant sélection du thème (#pwnov absent, #app actif)', await p.evaluate(() => !document.querySelector('#pwnov') && !document.querySelector('#app').inert));
  await p.selectOption('#fete-mode', 'off');
  await p.evaluate(() => nav('home'));
  let e = await etat();
  T('sélecteur « Désactivé » : décor retiré', e.k === null && !e.s);

  await p.evaluate(() => nav('more', 'aff'));
  await p.selectOption('#fete-mode', 'ramadan');
  await p.reload();
  await p.waitForSelector('nav');
  e = await etat();
  T('choix manuel « Ramadan » persisté après rechargement', e.k === 'ramadan' && e.s);

  // Migration amk.fete='0' -> reste désactivé après rechargement
  await p.evaluate(() => localStorage.setItem('amk.fete', '0'));
  await p.reload();
  await p.waitForSelector('nav');
  e = await etat();
  T('migration héritée amk.fete=0 reste désactivée', e.k === null && !e.s);

  // Retour à Automatique + ajustement lunaire +1
  await p.evaluate(() => nav('more', 'aff'));
  await p.selectOption('#fete-mode', 'auto');
  await at('2030-12-26T10:00:00');
  await p.evaluate(() => nav('more', 'aff'));
  await p.click('[data-foff="1"]');
  await p.evaluate(() => nav('home'));
  e = await etat();
  T('ajustement lunaire +1 : 2030-12-26 reste mille_etoiles', e.k === 'mille_etoiles');
  await p.evaluate(() => nav('more', 'aff'));
  await p.click('[data-foff="0"]');
  await p.evaluate(() => nav('home'));
  e = await etat();
  T('ajustement lunaire 0 : 2030-12-26 repasse ramadan', e.k === 'ramadan');

  // Retour au premier plan après minuit sans rechargement
  await at('2027-01-14T08:00:00');
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  T('visibilitychange : décor suit la nouvelle date', await p.evaluate(() => document.documentElement.dataset.fete === 'yennayer' && !!document.querySelector('.entete.deco')));

  // Saisie sans décor & conservation au changement de date
  await p.evaluate(() => nav('inv', 'form'));
  T('écrans de saisie sans décor', await p.evaluate(() => !document.querySelector('.deco') && !!document.querySelector('.entete')));
  await at('2027-01-11T08:00:00');
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  T('saisie conservée au changement de date', await p.evaluate(() => !!route.sub && document.documentElement.dataset.fete === 'maroc'));


  // Vœu feux sans année figée (2028)
  await at('2028-01-05T10:00:00');
  await p.evaluate(() => nav('more', 'aff'));
  await p.selectOption('#fete-mode', 'feux');
  await p.evaluate(() => nav('home'));
  e = await etat();
  T('vœu feux sans année figée (pas de « 2027 »)', e.k === 'feux' && !/2027/.test(e.v));

  // Contraste WCAG ≥ 3.0 en mode sombre ET clair, FR et AR, pour les 4 saisons (titre .fetev + sous-titre .entete small)
  const lum = (r, g, b) => {
    const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (c1, c2) => {
    const l1 = lum(...c1), l2 = lum(...c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const parseRgb = s => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
  let minC = 99, minLabel = '';
  for (const th of ['light', 'dark']) {
    for (const l of ['fr', 'ar']) {
      for (const s of ['printemps', 'ete', 'automne', 'hiver']) {
        const res = await p.evaluate(({ th, l, s }) => {
          localStorage.setItem('amk.theme', th);
          document.documentElement.dataset.theme = th;
          localStorage.setItem('amk.fete', s);
          setLang(l);
          nav('home');
          const el = document.querySelector('.entete.deco');
          const cs = getComputedStyle(el);
          const bg1 = getComputedStyle(document.documentElement).getPropertyValue('--fbg').trim();
          const bg2 = getComputedStyle(document.documentElement).getPropertyValue('--fbg2').trim() || bg1;
          const vCol = getComputedStyle(document.querySelector('.fetev')).color;
          const bCol = getComputedStyle(document.querySelector('.entete .brand')).color;
          const tmp = document.createElement('span');
          const resolveColor = c => { tmp.style.color = c; document.body.appendChild(tmp); const out = getComputedStyle(tmp).color; tmp.remove(); return out; };
          return { bg1: resolveColor(bg1), bg2: resolveColor(bg2), vCol, bCol, hasBg2: cs.backgroundImage.includes('linear-gradient') };
        }, { th, l, s });
        for (const [fn, fc] of [['titre', parseRgb(res.vCol)], ['brand', parseRgb(res.bCol)]]) {
          for (const [bn, bc] of [['bg1', parseRgb(res.bg1)], ['bg2', parseRgb(res.bg2)]]) {
            const cr = ratio(fc, bc);
            if (cr < minC) { minC = cr; minLabel = `${th} ${l} ${s} ${fn}/${bn}=${cr.toFixed(2)}`; }
            if (cr < 3.0) T(`contraste faible: ${th} ${l} ${s} ${fn}/${bn}=${cr.toFixed(2)}`, false);
          }
        }
      }
    }
  }
  T(`contraste WCAG 4 saisons light/dark FR/AR (min ${minC.toFixed(2)} >= 3.0 : ${minLabel})`, minC >= 3.0);
  await p.evaluate(() => { localStorage.setItem('amk.theme', 'light'); document.documentElement.dataset.theme = 'light'; localStorage.setItem('amk.fete', 'auto'); setLang('fr'); });

  // FR / EN / AR (RTL) × 320 / 390 / 1280 sans débordement
  for (const l of ['fr', 'en', 'ar']) {
    for (const w of [320, 390, 1280]) {
      await p.setViewportSize({ width: w, height: 844 });
      await at('2031-01-14T10:00:00');
      const okLayout = await p.evaluate(lang => {
        setLang(lang);
        nav('home');
        const q = s => document.querySelector(s).getBoundingClientRect();
        const f = q('.entete.deco'), v = q('.fetev'), h = q('.hero'), B = q('.hero .big');
        return document.documentElement.scrollWidth <= innerWidth && v.bottom <= f.bottom && f.bottom <= h.top && B.left >= 0 && B.right <= innerWidth;
      }, l);
      if (!okLayout) T(l + ' ' + w + ' px : sans débordement', false);
    }
  }
  T('FR/EN/AR × 320/390/1280 px : sans débordement', true);
  T('zéro requête réseau externe liée au moteur', extReqs.length === 0);
  if (extReqs.length) console.log('EXT:', extReqs);
  T('aucune erreur JS/CSP', errs.length === 0);
  if (errs.length) console.log(errs);
  console.log(ok + ' OK, ' + ko + ' échecs');
  await b.close();
  process.exit(ko ? 1 : 0);
})();
