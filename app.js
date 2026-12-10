/* Rauchfrei: Zigaretten zählen, Höchstgrenze einhalten, Suchtdruck aushalten.
   Alle Daten bleiben lokal auf dem Gerät (localStorage). */
(() => {
  'use strict';

  const KEY = 'rauchfrei.v1';
  const NEWS_ID = 'rauchfrei-v6';
  const NEWS_KEY = 'rauchfrei.news';
  const NEWS = [
    'Platz frei: „Erinnerungen aufs Handy“ schwebt nicht mehr über den Karten, sondern steht unten im Reiter „Heute“.',
    'Heute-Verlauf als Zeitleiste: Uhrzeit links, Auslöser als Etikett, ✕ zum Entfernen.',
    'Saubere Zeiten: „1 Std“ statt „1 Std 0 Min“, Zahlen stehen ruhig in gleicher Breite.',
  ];
  const AUSLOESER = ['Stress', 'Kaffee', 'Pause', 'Langeweile', 'Alkohol', 'Nach dem Essen', 'Gesellschaft', 'Gewohnheit'];
  const TIPPS = [
    'Trink ein großes Glas Wasser, langsam.',
    'Geh 5 Minuten raus, frische Luft, zügig.',
    '10 Liegestütze oder 20 Kniebeugen. Dein Körper dankt es dir.',
    'Zähne putzen. Danach schmeckt Rauch scheußlich.',
    'Kau Kaugummi oder iss etwas Knackiges, Apfel oder Möhre.',
    'Schreib auf, warum du aufhören willst. Dann lies deine Gründe.',
    'Ruf jemanden an oder schreib eine Nachricht.',
    'Wasch dir Hände und Gesicht mit kaltem Wasser.',
    'Der Drang dauert meist 3 bis 5 Minuten. Du bist schon mittendrin.',
  ];
  const MEILEN = [
    [20 / 60, '20 Minuten', 'Puls und Blutdruck beruhigen sich.'],
    [8, '8 Stunden', 'Kohlenmonoxid im Blut sinkt, mehr Sauerstoff kommt an.'],
    [24, '1 Tag', 'Das Risiko für einen Herzinfarkt beginnt zu sinken.'],
    [48, '2 Tage', 'Geruch und Geschmack werden besser.'],
    [72, '3 Tage', 'Atmen fällt leichter, die Bronchien entspannen sich.'],
    [24 * 14, '2 Wochen', 'Kreislauf und Lungenfunktion verbessern sich spürbar.'],
    [24 * 30, '1 Monat', 'Weniger Husten, mehr Ausdauer.'],
    [24 * 365, '1 Jahr', 'Das Risiko für Herzkrankheiten ist etwa halbiert.'],
  ];
  const MIN_PRO_ZIG = 11; // grobe Schätzung gewonnener Lebenszeit je nicht gerauchter Zigarette
  const RING_U = 2 * Math.PI * 52;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addTage = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const eur = (n) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
  const uhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const tageZwischen = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

  /* ---------- Daten ---------- */
  function neu() {
    return { v: 1, eingerichtet: false, start: dkey(), startZeit: Date.now(), vorher: 20, limit: 10, auto: false, schritt: 1, tage: 7,
      preis: 9, packung: 20, log: [], lust: 0, gruende: [] };
  }
  function laden() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.log)) return { ...neu(), ...d };
    } catch (e) { /* kaputte Daten: neu anfangen */ }
    return neu();
  }
  let db = laden();
  const speichern = () => localStorage.setItem(KEY, JSON.stringify(db));

  const anzahl = (k) => db.log.filter((e) => dkey(new Date(e.t)) === k).length;
  // Höchstgrenze eines Tages (mit Automatik sinkt sie ab dem Starttag)
  function grenze(k) {
    if (!db.auto) return db.limit;
    const stufen = Math.floor(Math.max(0, tageZwischen(db.start, k)) / Math.max(1, db.tage));
    return Math.max(0, db.limit - stufen * db.schritt);
  }
  // Wie viel vom Tag ist rum (Wachzeit 7 bis 23 Uhr), damit „gespart“ morgens nicht übertreibt
  function tagesanteil(k) {
    if (k !== dkey()) return 1;
    const n = new Date();
    return Math.min(1, Math.max(0, (n.getHours() + n.getMinutes() / 60 - 7) / 16));
  }
  const stueck = () => db.preis / Math.max(1, db.packung);
  function weniger() {
    let s = 0;
    const tage = Math.max(0, tageZwischen(db.start, dkey()));
    for (let i = 0; i <= tage; i++) {
      const k = dkey(addTage(new Date(db.start + 'T12:00'), i));
      s += db.vorher * tagesanteil(k) - anzahl(k);
    }
    return Math.max(0, Math.round(s));
  }
  // Tage in Folge, an denen die Grenze eingehalten wurde (heute zählt, solange die Grenze hält)
  function serie() {
    let n = 0;
    for (let i = 0; i < 3650; i++) {
      const k = dkey(addTage(new Date(), -i));
      if (k < db.start) break;
      const c = anzahl(k);
      if (c > grenze(k)) break;
      n++;
    }
    return n;
  }
  function seitLetzter() {
    const last = db.log.length ? Math.max(...db.log.map((e) => e.t)) : db.startZeit;
    return Date.now() - last;
  }
  function dauer(ms) {
    const min = Math.floor(ms / 60000);
    const h = Math.floor(min / 60);
    const tage = Math.floor(h / 24);
    if (tage >= 1) return `${tage} ${tage === 1 ? 'Tag' : 'Tage'}${h % 24 ? ` ${h % 24} Std` : ''}`;
    if (h >= 1) return `${h} Std${min % 60 ? ` ${min % 60} Min` : ''}`;
    return `${min} Min`;
  }

  /* ---------- Heute ---------- */
  function renderHeute() {
    const k = dkey();
    const c = anzahl(k);
    const g = grenze(k);
    $('datum').textContent = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    $('heute-zahl').textContent = c;
    $('heute-von').textContent = `von ${g} erlaubt`;
    const anteil = g === 0 ? (c === 0 ? 0 : 1) : Math.min(1, c / g);
    $('ring-fg').style.strokeDashoffset = String(RING_U * (1 - anteil));
    const hero = $('hero');
    hero.classList.toggle('over', c > g);
    hero.classList.toggle('warn', c <= g && g > 0 && c >= g * 0.7);
    const n = Math.max(g, c);
    $('zigs').innerHTML = Array.from({ length: Math.min(n, 60) }, (_, i) =>
      `<span class="zig ${i < c ? (i >= g ? 'ueber' : 'an') : ''}"></span>`).join('');
    const rest = g - c;
    $('hero-satz').textContent = c > g
      ? `${c - g} über der Grenze. Morgen neu, ein schlechter Tag ist kein Rückfall.`
      : c === 0 ? (g === 0 ? 'Heute rauchfrei. Genau so.' : `Noch keine heute. Bis zu ${g} wären erlaubt, weniger ist besser.`)
      : rest === 0 ? 'Grenze erreicht. Ab jetzt keine mehr.'
      : `Noch ${rest} erlaubt. Jede, die du auslässt, zählt.`;
    $('k-seit').textContent = dauer(seitLetzter());
    const gespartHeute = Math.max(0, db.vorher * tagesanteil(k) - c) * stueck();
    $('k-heute-geld').textContent = eur(gespartHeute);
    $('k-serie').textContent = serie();
    const heute = db.log.filter((e) => dkey(new Date(e.t)) === k).sort((a, b) => b.t - a.t);
    $('heute-log').innerHTML = heute.length
      ? heute.map((e) => `<div class="log-zeile"><span class="log-zeit">${uhr(e.t)} Uhr</span><span class="log-grund${e.g ? '' : ' leer'}">${esc(e.g || 'ohne Auslöser')}</span><button class="log-weg" data-t="${e.t}" aria-label="Diesen Eintrag entfernen">✕</button></div>`).join('')
      : '<p class="hint" style="margin-top:0">Noch nichts eingetragen.</p>';
    $('btn-minus').disabled = c === 0;
  }

  let wartetAufAusloeser = false;
  function eintragen(grund) {
    const eintrag = { t: Date.now(), g: grund || '' };
    db.log.push(eintrag);
    speichern();
    const c = anzahl(dkey());
    const g = grenze(dkey());
    if (navigator.vibrate) navigator.vibrate(12);
    toast(c === g ? 'Grenze erreicht. Ab jetzt keine mehr.' : c > g ? 'Über der Grenze. Morgen neu.' : `Nr. ${c} eingetragen`,
      () => { db.log = db.log.filter((x) => x !== eintrag); speichern(); render(); toast('Zurückgenommen'); });
    render();
    const neu = $('zigs').children[c - 1];
    if (neu) neu.classList.add('neu');
  }
  $('btn-zig').addEventListener('click', () => {
    $('chips').innerHTML = AUSLOESER.map((a) => `<button type="button" class="chip" data-a="${esc(a)}">${esc(a)}</button>`).join('');
    auf($('sheet-ausloeser'));
  });
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    zu($('sheet-ausloeser'));
    eintragen(b.dataset.a);
  });
  $('ausl-ohne').addEventListener('click', () => { zu($('sheet-ausloeser')); eintragen(''); });
  $('sheet-ausloeser').addEventListener('click', (e) => { if (e.target === $('sheet-ausloeser')) zu($('sheet-ausloeser')); });
  // Einzelnen Eintrag von heute entfernen (falls falsch angetippt)
  $('heute-log').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    const t = Number(b.dataset.t);
    const i = db.log.findIndex((x) => x.t === t);
    if (i < 0) return;
    const [weg] = db.log.splice(i, 1);
    speichern();
    toast('Eintrag entfernt', () => { db.log.push(weg); speichern(); render(); toast('Wiederhergestellt'); });
    render();
  });
  $('btn-minus').addEventListener('click', () => {
    const k = dkey();
    const heute = db.log.filter((e) => dkey(new Date(e.t)) === k);
    if (!heute.length) return;
    const letzte = heute.reduce((a, b) => (a.t > b.t ? a : b));
    db.log = db.log.filter((e) => e !== letzte);
    speichern();
    toast('Letzte entfernt', () => { db.log.push(letzte); speichern(); render(); toast('Wiederhergestellt'); });
    render();
  });

  /* ---------- Suchtdruck ---------- */
  let lustTimer = null;
  let lustEnde = 0;
  function lustStart() {
    lustEnde = Date.now() + 10 * 60 * 1000;
    auf($('sheet-lust'));
    let ein = false;
    const tick = () => {
      const rest = Math.max(0, lustEnde - Date.now());
      const s = Math.ceil(rest / 1000);
      $('lust-zeit').textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
      if (rest === 0) { clearInterval(lustTimer); $('tipp').textContent = 'Zeit um. Der Drang ist durch das Schlimmste durch. 💚'; }
    };
    const atmen = () => {
      ein = !ein;
      $('atem').classList.toggle('gross', ein);
      $('atem-text').textContent = ein ? 'Ein' : 'Aus';
    };
    const tipp = () => { $('tipp').textContent = TIPPS[Math.floor(Math.random() * TIPPS.length)]; };
    tipp(); tick();
    clearInterval(lustTimer);
    let n = 0;
    lustTimer = setInterval(() => { n++; tick(); if (n % 4 === 0) atmen(); if (n % 25 === 0) tipp(); }, 1000);
    setTimeout(atmen, 100);
  }
  function lustZu() { clearInterval(lustTimer); zu($('sheet-lust')); $('atem').classList.remove('gross'); }
  $('btn-lust').addEventListener('click', lustStart);
  $('lust-zu').addEventListener('click', lustZu);
  $('lust-ok').addEventListener('click', () => {
    db.lust++; speichern(); lustZu(); toast('Stark! Das war es wert. 💪'); render();
    // Erfolg sichtbar machen: Ring leuchtet kurz grün auf
    const h = $('hero'); h.classList.remove('stark'); void h.offsetWidth; h.classList.add('stark');
    if (navigator.vibrate) navigator.vibrate([12, 40, 18]);
  });
  $('lust-doch').addEventListener('click', () => { lustZu(); $('btn-zig').click(); });

  /* ---------- Fortschritt ---------- */
  function renderFortschritt() {
    const tage = Math.max(0, tageZwischen(db.start, dkey())) + 1;
    const w = weniger();
    $('f-tage').textContent = tage;
    $('f-weniger').textContent = w.toLocaleString('de-DE');
    $('f-geld').textContent = eur(w * stueck());
    const min = w * MIN_PRO_ZIG;
    $('f-zeit').textContent = min >= 1440 ? `${(min / 1440).toFixed(1).replace('.', ',')} Tage` : (min < 60 ? `${min} Min` : `${Math.floor(min / 60)} Std${min % 60 ? ` ${min % 60} Min` : ''}`);
    $('f-lust').textContent = db.lust;

    const n = new Date();
    const tageListe = Array.from({ length: 14 }, (_, i) => addTage(n, i - 13));
    const daten = tageListe.map((d) => ({ d, k: dkey(d), c: anzahl(dkey(d)), g: grenze(dkey(d)) }));
    const max = Math.max(4, db.limit, ...daten.map((x) => x.c));
    $('chart').innerHTML = daten.map((x) => {
      const aktiv = x.k >= db.start;
      const h = aktiv ? Math.max(3, (x.c / max) * 100) : 3;
      const cls = !aktiv ? 'leer' : x.c > x.g ? 'o' : '';
      return `<div class="s"><span>${aktiv ? x.c : ''}</span><i class="${cls}" style="height:${h}%"></i><span>${x.d.toLocaleDateString('de-DE', { weekday: 'short' }).slice(0, 2)}</span></div>`;
    }).join('');

    const h = seitLetzter() / 3600000;
    $('meilen').innerHTML = MEILEN.map(([std, name, text]) => `
      <div class="ms ${h >= std ? 'da' : ''}"><div class="pkt">${h >= std ? '✓' : ''}</div><div><b>${name}</b><span>${text}</span></div></div>`).join('');

    const gez = {};
    db.log.forEach((e) => { const a = e.g || 'ohne Angabe'; gez[a] = (gez[a] || 0) + 1; });
    const liste = Object.entries(gez).sort((a, b) => b[1] - a[1]);
    const gesamt = db.log.length || 1;
    $('ausloeser').innerHTML = liste.length
      ? liste.map(([a, z]) => `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between"><b>${esc(a)}</b><span>${z}×</span></div><div class="balken"><i style="width:${(z / gesamt) * 100}%"></i></div></div>`).join('')
      : '<span style="color:var(--muted)">Noch keine Einträge. Hier siehst du später, wann du am meisten rauchst.</span>';
  }

  /* ---------- Mein Weg ---------- */
  function renderWeg() {
    $('gruende').innerHTML = db.gruende.length
      ? db.gruende.map((g, i) => `<div class="grund"><span>${esc(g)}</span><button data-del="${i}" aria-label="Löschen">✕</button></div>`).join('')
      : '<p class="hint" style="margin-top:0">Schreib auf, warum du aufhören willst. Dieser Text hilft dir, wenn es schwer wird.</p>';
    const g = grenze(dkey());
    let t = `Früher: ${db.vorher} am Tag. Heute erlaubt: höchstens ${g}.`;
    let p = 0;
    if (db.auto) {
      const stufen = Math.ceil(db.limit / Math.max(1, db.schritt));
      const tageGesamt = stufen * db.tage;
      const tage = Math.max(0, tageZwischen(db.start, dkey()));
      p = Math.min(100, (tage / tageGesamt) * 100);
      const ziel = addTage(new Date(db.start + 'T12:00'), tageGesamt);
      t += ` Alle ${db.tage} Tage ${db.schritt} weniger. Rauchfrei ab ${ziel.toLocaleDateString('de-DE')}.`;
    } else {
      p = db.vorher ? Math.max(0, Math.min(100, (1 - g / db.vorher) * 100)) : 0;
      t += ' Automatik aus.';
    }
    $('plan-text').textContent = t;
    $('plan-balken').style.width = p + '%';
  }
  $('gruende').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    const i = Number(b.dataset.del);
    const [weg] = db.gruende.splice(i, 1);
    speichern(); render();
    toast('Grund entfernt', () => { db.gruende.splice(Math.min(i, db.gruende.length), 0, weg); speichern(); render(); toast('Wiederhergestellt'); });
  });
  $('form-grund').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = $('grund-text').value.trim();
    if (!t) { $('grund-text').focus(); return; }
    db.gruende.push(t.slice(0, 140)); speichern(); render();
    $('grund-text').value = '';
    toast('Grund gespeichert 💚');
  });

  function planOeffnen() {
    $('p-vorher').value = db.vorher;
    $('p-limit').value = db.limit;
    $('p-preis').value = String(db.preis).replace('.', ',');
    $('p-packung').value = db.packung;
    $('p-auto').checked = db.auto;
    $('p-schritt').value = db.schritt;
    $('p-tage').value = db.tage;
    auf($('sheet-plan'));
  }
  $('btn-plan').addEventListener('click', planOeffnen);
  $('p-abbruch').addEventListener('click', () => zu($('sheet-plan')));
  $('form-plan').addEventListener('submit', (e) => {
    e.preventDefault();
    const zahl = (id, min, max, std) => Math.max(min, Math.min(max, parseInt($(id).value, 10) || std));
    const neuLimit = zahl('p-limit', 0, 200, 10);
    const neuAuto = $('p-auto').checked;
    // Start der Automatik: ab heute von der gewählten Grenze aus
    if (neuAuto && (!db.auto || neuLimit !== db.limit)) db.start = dkey();
    db.vorher = zahl('p-vorher', 1, 200, 20);
    db.limit = neuLimit;
    db.auto = neuAuto;
    db.schritt = zahl('p-schritt', 1, 20, 1);
    db.tage = zahl('p-tage', 1, 60, 7);
    db.packung = zahl('p-packung', 1, 100, 20);
    db.preis = Math.max(0.1, parseFloat(String($('p-preis').value).replace(',', '.')) || 9);
    if (!db.eingerichtet) { db.eingerichtet = true; db.start = dkey(); db.startZeit = Date.now(); }
    speichern();
    zu($('sheet-plan'));
    toast('Gespeichert');
    render();
  });

  /* ---------- Sichern / Laden ---------- */
  $('btn-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rauchfrei-${dkey()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('btn-import').addEventListener('click', () => $('datei-import').click());
  $('datei-import').addEventListener('change', (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const d = JSON.parse(reader.result);
        if (!d || !Array.isArray(d.log)) throw new Error('falsch');
        if (!confirm('Die Daten auf diesem Gerät werden durch die Datei ersetzt. Weiter?')) return;
        db = { ...neu(), ...d, eingerichtet: true };
        speichern();
        toast('Geladen');
        render();
      } catch (err) { toast('Die Datei passt nicht'); }
    };
    reader.readAsText(f);
  });

  /* ---------- Navigation ---------- */
  const TITEL = { heute: 'Heute', fortschritt: 'Fortschritt', weg: 'Mein Weg' };
  function zeige(view) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + view));
    document.querySelectorAll('.nav').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $('titel').textContent = TITEL[view];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.nav').forEach((b) => b.addEventListener('click', () => zeige(b.dataset.view)));

  let toastTimer;
  function toast(text, rueckgaengig) {
    const t = $('toast');
    t.textContent = text;
    if (rueckgaengig) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Rückgängig';
      b.addEventListener('click', () => { t.hidden = true; rueckgaengig(); });
      t.append(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, rueckgaengig ? 5000 : 2200);
  }
  // Fenster weich schließen (bei reduzierter Bewegung sofort)
  function zu(el) {
    if (el.hidden) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.hidden = true; return; }
    el.classList.add('zu');
    clearTimeout(el._zu);
    el._zu = setTimeout(() => { el.hidden = true; el.classList.remove('zu'); }, 180);
  }
  function auf(el) { clearTimeout(el._zu); el.classList.remove('zu'); el.hidden = false; }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('sheet-lust').hidden) lustZu();
    else if (!$('sheet-ausloeser').hidden) zu($('sheet-ausloeser'));
    else if (!$('sheet-plan').hidden && db.eingerichtet) zu($('sheet-plan'));
    else if (!$('news').hidden) $('btn-news').click();
  });

  function render() { renderHeute(); renderFortschritt(); renderWeg(); }

  /* ---------- Neuigkeiten ---------- */
  function zeigeNeuigkeiten() {
    if (!db.eingerichtet || localStorage.getItem(NEWS_KEY) === NEWS_ID) return;
    $('news-liste').innerHTML = NEWS.map((t) => `<li>${esc(t)}</li>`).join('');
    $('news').hidden = false;
  }
  $('btn-news').addEventListener('click', () => { localStorage.setItem(NEWS_KEY, NEWS_ID); zu($('news')); });

  /* ---------- Start ---------- */
  render();
  if (!db.eingerichtet) { planOeffnen(); localStorage.setItem(NEWS_KEY, NEWS_ID); }
  else zeigeNeuigkeiten();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  let letzterTag = dkey();
  setInterval(() => {
    if (dkey() !== letzterTag) letzterTag = dkey();
    renderHeute();
  }, 30000);
})();
