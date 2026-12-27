'use strict';
// ===================== LE QG : lancer les douze Empire, voir la famille, déplacer ses parties =====================
const GH = /github\.io$/.test(location.hostname);   // sur GitHub, chaque jeu a son dépôt ; dans Claude, tout est dans la même page
const JEUX = [
  {k: 'ban', n: 'Bancaire', d: 'Du guichet au conseil d’administration… ou à la case prison.', gh: 'Empire-Bancaire', a: '#0f2a20', b: '#d8b45a', i: '#ffffff'},
  {k: 'ff', n: 'Fast-Food', d: 'Du tablier au trône du burger.', gh: 'Empire-Fast-Food', a: '#a81f18', b: '#ffbe2e', i: '#ffffff'},
  {k: 'cla', n: 'Clandestin', d: 'Une chaise pliante, un quartier, et beaucoup de monde qui regarde.', gh: 'Empire-Clandestin', a: '#3d1945', b: '#ffb45c', i: '#ffffff'},
  {k: 'pla', n: 'Platine', d: 'De la chambre au disque de platine.', gh: 'Empire-Platine', a: '#1a24a0', b: '#dfe6f5', i: '#ffffff'},
  {k: 'mma', n: 'MMA', d: 'Une cage, une bande, et quelqu’un en face.', gh: 'Empire-MMA', a: '#9c3c05', b: '#ffc069', i: '#ffffff'},
  {k: 'sap', n: 'Sape', d: 'Du cintre à la grande enseigne.', gh: 'Empire-Sape', a: '#9c1249', b: '#ffcf3f', i: '#ffffff'},
  {k: 'mec', n: 'Mécanique', d: 'Un box, une ampoule, et tout le quartier au téléphone.', gh: 'Empire-M-canique', a: '#07525b', b: '#ffcb2e', i: '#ffffff'},
  {k: 'noc', n: 'Nocturne', d: 'Commence devant douze personnes, finis face à la mer avec cinq mille autres.', gh: 'Empire-Nocturne', a: '#2c1f8a', b: '#d6f02f', i: '#ffffff'},
  {k: 'agr', n: 'Agricole', d: 'De la terre sous les ongles, un voisin sur le dos, et des hectares jusqu’à l’horizon.', gh: 'Empire-Agricole', a: '#1f4d28', b: '#ffc928', i: '#ffffff'},
  {k: 'piz', n: 'Pizza', d: 'Une boule de pâte, un four, une ville affamée. Au bout, il y a Naples.', gh: 'Empire-Pizza', a: '#075a8c', b: '#ffd05a', i: '#ffffff'},
  {k: 'imm', n: 'Immo', d: 'Une clé, six rues, et un requin qui les veut toutes.', gh: 'Empire-Immo', a: '#3c4a63', b: '#ffcb3d', i: '#ffffff'},
  {k: 'mil', n: 'Militaire', d: 'Un sac, une tondeuse, un lit trop court. Et tout en haut, une étoile.', gh: 'Empire-Militaire', a: '#2f3a1c', b: '#ff8a1f', i: '#ffffff'}
];
// le grand jeu, en tête de rayon : une seule vie, les douze mondes dedans
const MEG = {k: 'meg', n: 'Empire', d: 'Un seul jeu, une seule vie, dès seize ans : le grill, la rue, le micro, la nuit, la banque, la cage, le garage, la sape, la terre, le four, les murs et l’armée, mélangés mois après mois. Patron, ou salarié jusqu’au dernier étage.', a: '#a35c00', b: '#ffd23e', i: '#ffffff'}, RAIL = [MEG].concat(JEUX), nomJ = j => j.k === 'meg' ? 'Empire' : 'Empire ' + j.n;
const J = k => RAIL.find(x => x.k === k), $ = q => document.querySelector(q), F8 = FAM8, es = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const url = j => j.k === 'meg' ? GH ? 'mega/' : 'jeux/mega.html' : GH ? '../' + j.gh + '/' : 'jeux/' + j.k + '.html';
let SEL = 0, VUE = 'jeux', EN = null, CARDS = {}, NET = {db: null, id: null, st: 'off'};
try { SEL = Math.max(0, RAIL.findIndex(j => j.k === localStorage.getItem('empire-qg-dernier'))); if (!localStorage.getItem('empire-qg-mega')) { SEL = 0; localStorage.setItem('empire-qg-mega', '1'); } SEL = Math.max(0, SEL); } catch (e) {}
const toast = t => { const b = $('#toast'); b.textContent = t; b.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => { b.className = ''; }, 4200); };
const load = () => { for (const j of JEUX) CARDS[j.k] = F8.card(j.k); CARDS.meg = null; try { const c = JSON.parse(localStorage.getItem('empire-mega-carte') || 'null'); if (c && typeof c.nm === 'string' && isFinite(c.w)) CARDS.meg = {nm: c.nm.slice(0, 40), age: +c.age || 0, w: +c.w, at: +c.at || 0, sc: +c.sc || 0, sn: +c.sn || 0, st: String(c.st).slice(0, 50) + ', ' + (+c.n || 0) + (c.n > 1 ? ' boîtes' : ' boîte'), svg: c.svg}; } catch (e) {} };
const pic = (c, z) => c === CARDS.meg ? `<img width="${z}" height="${z}" alt="" style="border-radius:16px" src="data:image/svg+xml,${encodeURIComponent(String(c.svg).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/'/g, '%27')}">` : F8.pic(c, z);
const quand = t => { if (!t) return ''; const m = (Date.now() - t) / 6e4; return m < 2 ? 'à l’instant' : m < 60 ? 'il y a ' + Math.round(m) + ' min' : m < 1440 ? 'il y a ' + Math.round(m / 60) + ' h' : m < 2880 ? 'hier' : 'il y a ' + Math.round(m / 1440) + ' jours'; };

// ---------- Compression (les grosses parties prennent quatre fois moins de place) ----------
const zok = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
async function zip(t) { const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let x = ''; for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(x); }
async function unzip(z) { const x = atob(z), b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }

// ---------- La sauvegarde en ligne, prêtée à chaque jeu dans son propre tiroir ----------
const DEC = async s => { if (!s.exists) return {exists: false, data: () => undefined, metadata: s.metadata || {}}; let d = s.data(); if (d && d.zq) d = Object.assign({}, d, {json: await unzip(d.zq), zq: undefined}); return {exists: true, data: () => d, metadata: s.metadata || {}}; };
function tiroir(db, k) {
  const P = p => p.replace(/^(data\/users\/[^/]+\/)(.+)$/, (_, a, b) => a + k + '-' + b);
  return {doc: p => { const D = db.doc(P(p)); return {
    get: async o => DEC(await D.get(o)),
    set: async v => D.set(v && typeof v.json === 'string' && v.json.length > 50000 && zok ? Object.assign({t: v.t || Date.now()}, {zq: await zip(v.json)}) : v),
    delete: () => D.delete(), update: v => D.update(v),
    onSnapshot: (f, e) => { let n = 0; return D.onSnapshot(s => { const m = ++n; DEC(s).then(x => { if (m === n) f(x); }, e || (() => {})); }, e); }
  }; }};
}
const REAL = window.claude;
window.QG8 = {
  prete(w, k) { if (GH) return; const c = {use: async n => { if (!REAL || !REAL.use) return null; const v = await REAL.use(n); return n === 'db' ? v && tiroir(v, k) : v; }}; try { Object.defineProperty(w, 'claude', {value: c, configurable: true, writable: true}); } catch (e) { try { w.claude = c; } catch (x) {} } },
  sortir: () => quitter()
};
async function online() {
  if (!REAL || !REAL.use) return; try {
    const [db, u] = await Promise.all([REAL.use('db'), REAL.use('user')]), id = db && u ? await u.id() : null; if (!db || !id) return; NET.db = db; NET.id = id;
    const s = await db.doc('data/users/' + id + '/famille').get(); if (s.exists) { const c = JSON.parse((await DEC(s)).data().json); for (const j of JEUX) { const o = F8.cleanCard(c[j.k], j.k), l = F8.card(j.k); if (o && (!l || o.at > l.at)) localStorage.setItem(F8.CK(j.k), JSON.stringify(o)); } }
    for (const j of JEUX) if (!F8.card(j.k)) {   // une partie en ligne, jamais ouverte sur cet appareil : on la reconnaît quand même
      let b = null; await Promise.all(F8.SLOTS[j.k].map(async (_, i) => { try { const s = await tiroir(db, j.k).doc('data/users/' + id + '/' + nomDoc(j.k, i)).get(); if (!s.exists) return; const d = s.data(), o = JSON.parse(d.json || await unzip(d.z)), r = F8.readSave(j.k, o); if (r && (!b || r.at > b.at)) b = r; } catch (e) {} })); if (b && EN !== j.k && !F8.card(j.k)) localStorage.setItem(F8.CK(j.k), JSON.stringify(b));
    }
    NET.st = 'on'; load(); if (!EN) draw(); pushFam(); copies();
  } catch (e) { NET.st = 'err'; }
}
// chaque partie rangée sur ce téléphone part aussi en ligne, même si son jeu n'a pas encore été rouvert
const nomDoc = (k, i) => k === 'ban' ? 'partie' + (i ? i + 1 : '') : 'slot' + (i + 1);
async function copies() {
  if (NET.st !== 'on' || copies.on) return; copies.on = 1;
  for (const j of JEUX) { const db = tiroir(NET.db, j.k); for (let i = 0; i < F8.SLOTS[j.k].length; i++) { if (EN === j.k) break; try {
    const t = localStorage.getItem(F8.SLOTS[j.k][i]); if (!t) continue; const o = JSON.parse(t), D = db.doc('data/users/' + NET.id + '/' + nomDoc(j.k, i)), s = await D.get(); if (s.exists && !(s.metadata && s.metadata.fromCache === false && j.k === 'ban' && (s.data().t || 0) < (o.savedAt || 0))) continue; if (EN === j.k) break; await D.set({json: t, t: o.savedAt || Date.now()});
  } catch (e) {} } }
  copies.on = 0;
}
let lastFam = ''; async function pushFam() { if (NET.st !== 'on') return; const o = {}; for (const j of JEUX) { const c = F8.card(j.k); if (c) o[j.k] = c; } const t = JSON.stringify(o); if (t === lastFam || t === '{}') return; lastFam = t; try { await NET.db.doc('data/users/' + NET.id + '/famille').set({t: Date.now(), zq: zok ? await zip(t) : undefined, json: zok ? undefined : t}); } catch (e) { lastFam = ''; } }

// ---------- Jouer ----------
function jouer(k) {
  const j = J(k); EN = k; try { localStorage.setItem('empire-qg-dernier', k); } catch (e) {} document.documentElement.style.setProperty('--sh', j.a); $('#qg').hidden = true; const b = $('#jeu'); b.hidden = false; b.style.background = j.a;
  $('#jn').textContent = nomJ(j); const f = document.createElement('iframe'); f.id = 'fr'; f.title = nomJ(j); f.allow = 'autoplay; clipboard-write; fullscreen'; f.src = url(j); $('#cadre').replaceChildren(f);
}
async function quitter() {
  if (!EN || quitter.on) return; quitter.on = 1; const f = $('#fr'), w = f && f.contentWindow; $('#att').hidden = false;
  try { if (w && typeof w.save === 'function') w.save(); } catch (e) {}
  await new Promise(r => setTimeout(r, NET.st === 'on' ? 1900 : 250));   // le temps que la partie parte en ligne
  $('#cadre').replaceChildren(); $('#att').hidden = true; $('#jeu').hidden = true; $('#qg').hidden = false; EN = null; quitter.on = 0; load(); draw(); pushFam(); copies();
}

// ---------- L'écran ----------
function draw() {
  const L = JEUX.map(j => CARDS[j.k]).filter(Boolean).concat(CARDS.meg || []), tot = L.reduce((s, c) => s + c.w, 0), sc = L.reduce((s, c) => s + c.sc, 0), sn = L.reduce((s, c) => s + c.sn, 0);
  $('#tot').innerHTML = L.length ? `<b>${F8.euro(tot)}</b><span>dans toutes tes parties</span>` : '<b>Aucune partie</b><span>choisis un jeu et lance-toi</span>';
  $('#suc').innerHTML = sn ? `<b>${sc}</b><span>succès sur ${sn}</span>` : '';
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === VUE)); for (const v of ['jeux', 'famille', 'parties']) $('#v-' + v).hidden = v !== VUE;
  if (VUE === 'jeux') { const r = $('#rail'); if (!r.children.length) { r.innerHTML = RAIL.map((j, i) => `<button class="pc" data-i="${i}" aria-label="${es(nomJ(j))}"><img src="covers/${j.k}.jpg" alt="" width="512" height="512"></button>`).join(''); } r.querySelectorAll('.pc').forEach((b, i) => { b.classList.toggle('on', i === SEL); let v = b.querySelector('.vv'); const c = CARDS[RAIL[i].k]; if (c && !v) b.insertAdjacentHTML('beforeend', '<span class="vv">En cours</span>'); if (!c && v) v.remove(); }); fiche(); } else if (VUE === 'famille') famille();
}
function fiche() {
  const j = RAIL[SEL], c = CARDS[j.k], q = $('#qg'); q.style.setProperty('--a', j.a); q.style.setProperty('--b', j.b); document.documentElement.style.setProperty('--sh', j.a); $('meta[name=theme-color]').content = j.a;
  $('#fi').innerHTML = `<h2>${es(nomJ(j))}</h2>${c ? `<div class="po">${pic(c, 58)}<div><b>${es(c.nm)}, ${c.age} ans</b><span>${es(c.st || c.org || 'Partie en cours')}</span></div></div><dl><div><dt>Fortune</dt><dd>${F8.euro(c.w)}</dd></div>${c.sn ? `<div><dt>${j.k === 'meg' ? 'Caps' : 'Succès'}</dt><dd>${c.sc} sur ${c.sn}</dd></div>` : ''}<div><dt>Dernière partie</dt><dd>${quand(c.at) || 'il y a un moment'}</dd></div></dl>` : `<p>${es(j.d)}</p>`}<button class="go" id="go">${c ? 'Continuer' : 'Commencer'}</button>`;
  $('#go').onclick = () => jouer(j.k);
}
function choisir(i, sc) { SEL = Math.max(0, Math.min(RAIL.length - 1, i)); draw(); if (sc !== false) { const b = $('#rail').children[SEL]; $('#rail').scrollTo({left: b.offsetLeft - ($('#rail').clientWidth - b.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); } }
function famille() {
  const G = [['ban', 'ff', 'cla', 'mma'], ['pla', 'sap', 'mec', 'noc', 'agr', 'piz', 'imm', 'mil']], tile = k => { const c = CARDS[k], j = J(k); return c ? `<button class="me" data-k="${k}" style="--a:${j.a};--b:${j.b}">${F8.pic(c, 64)}<b>${es(c.nm)}</b><span>${es(c.org || c.st || j.n)}</span></button>` : `<button class="me vide" data-k="${k}"><span class="ro"></span><b>À naître</b><span>dans ${es(j.n)}</span></button>`; };
  const N = []; for (const j of JEUX) { const c = CARDS[j.k]; if (c) for (const n of c.news) { const x = FTX8.news[n.q]; N.push({at: n.at, c, x: (typeof x === 'object' ? x[j.k] : x).replace(/\{R\} \{n\}/g, c.nm).replace(/\{r\} \{n\}/g, c.nm).replace(/\{n\}/g, c.nm.split(' ')[0]).replace(/\{o\}/g, c.org || FTX8.jeux[j.k].m).replace(/\[([^\[\]\/]*)\/([^\[\]]*)\]/g, (_, p, q) => c.g === 'f' ? q : p)}); } } N.sort((a, b) => b.at - a.at);
  $('#v-famille').innerHTML = `<h2>La famille</h2><p>Chaque partie est quelqu’un. Ils se croisent d’un jeu à l’autre, et ce qui arrive à l’un se sait chez les autres.</p><h3>Frères et sœurs</h3><div class="fg">${G[0].map(tile).join('')}</div><h3>Les cousins</h3><div class="fg">${G[1].map(tile).join('')}</div><h3>Les nouvelles</h3>${N.length ? `<ul class="nw">${N.slice(0, 12).map(n => `<li>${F8.pic(n.c, 40)}<div>${es(n.x)}<small>${quand(n.at)}</small></div></li>`).join('')}</ul>` : '<p>Rien à raconter pour l’instant. Joue quelques mois, ça va vite se savoir.</p>'}`;
  $('#v-famille').querySelectorAll('.me').forEach(b => { b.onclick = () => { VUE = 'jeux'; choisir(RAIL.findIndex(j => j.k === b.dataset.k)); }; });
}

// ---------- Déplacer toutes ses parties d'un coup (GitHub ⇄ Claude) ----------
const MINE = /^empire-(bancaire|fastfood|bitume|platine|mma|sape|mecanique|nocturne|agricole|pizza|immo)-/;
const toutes = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (MINE.test(k)) o[k] = localStorage.getItem(k); } return o; };
async function copier() {
  const o = toutes(), n = JEUX.reduce((s, j) => s + F8.SLOTS[j.k].filter(k => o[k]).length, 0); if (!n) return toast('Aucune partie ici pour l’instant.'); const c = 'EMPIRE1:' + (zok ? 'z' + await zip(JSON.stringify(o)) : 'j' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))));
  $('#code').value = c; try { await navigator.clipboard.writeText(c); toast(n + (n > 1 ? ' parties copiées.' : ' partie copiée.') + ' Colle le code dans l’autre QG.'); } catch (e) { $('#code').select(); toast('Le code est prêt : copie-le à la main.'); }
}
// un code collé peut venir d'ailleurs : aucune balise ne passe
const propre = o => typeof o === 'string' ? o.replace(/<\/?[a-z][^>]*>/gi, '').replace(/[<>"`]/g, '') : Array.isArray(o) ? o.map(propre) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [propre(k), propre(v)])) : o;
async function coller() {
  const v = $('#code').value.replace(/\s+/g, ''); if (!v) return toast('Colle d’abord un code dans la case.'); let P = null;
  try { if (/^EMPIRE1:/.test(v)) { const t = v.slice(9); P = JSON.parse(v[8] === 'z' ? await unzip(t) : decodeURIComponent(escape(atob(t)))); } else { const o = JSON.parse(decodeURIComponent(escape(atob(v)))), k = quelJeu(o); if (k) P = {[F8.SLOTS[k][0]]: JSON.stringify(o)}; } } catch (e) {}
  if (!P) return toast('Ce code ne ressemble pas à une partie d’Empire.'); let n = 0, full = 0; const ALL = Object.assign({}, ...JEUX.map(j => ({[j.k]: F8.SLOTS[j.k]})));
  for (const [q, t] of Object.entries(P)) {
    if (!MINE.test(q) || typeof t !== 'string') continue; const k = Object.keys(ALL).find(x => ALL[x].includes(q));
    if (!k) { if (q !== 'empire-bancaire-slots' && !/-slot$/.test(q) && localStorage.getItem(q) == null) try { localStorage.setItem(q, /^[[{]/.test(t) ? JSON.stringify(propre(JSON.parse(t))) : t.slice(0, 200).replace(/[<>"`]/g, '')); } catch (e) {} continue; }
    let o; try { o = propre(JSON.parse(t)); } catch (e) { continue; } if (!o || !o.name) continue; const same = x => x && (o.gid && x.gid ? x.gid === o.gid : x.name === o.name && (x.sur || (x.family || {}).sur) === (o.sur || (o.family || {}).sur)), lire = s => { try { return JSON.parse(localStorage.getItem(s) || 'null'); } catch (e) { return null; } };
    // jamais par-dessus une autre partie : même partie, on garde la plus récente ; sinon, première place libre
    const twin = ALL[k].find(s => same(lire(s))); if (twin) { if ((lire(twin).savedAt || 0) >= (o.savedAt || 0)) { n++; continue; } } const s = twin || (lire(q) ? ALL[k].find(s => !lire(s)) : q); if (!s) { full++; continue; }
    try { localStorage.setItem(s, JSON.stringify(o)); n++; } catch (e) { full++; }
  }
  load(); copies(); $('#code').value = ''; VUE = 'jeux'; draw(); toast(n + (n > 1 ? ' parties récupérées.' : ' partie récupérée.') + (full ? ' ' + full + ' sans place libre : supprime une partie et recolle.' : ''));
}
const quelJeu = o => !o || !o.name ? null : o.arm && o.unit && o.war && Array.isArray(o.morts) ? 'mil' : Array.isArray(o.menu) && Array.isArray(o.zones) && o.voie ? 'piz' : Array.isArray(o.par) && o.bet && o.sk && 'terre' in o.sk ? 'agr' : Array.isArray(o.biens) && Array.isArray(o.rue) ? 'imm' : Array.isArray(o.clubs) && Array.isArray(o.trk) ? 'noc' : Array.isArray(o.parc) ? 'mec' : Array.isArray(o.lots) && Array.isArray(o.shops) ? 'sap' : o.trend && Array.isArray(o.art) && 'label' in o ? 'pla' : o.wld && Array.isArray(o.crew) && 'gymN' in o ? 'mma' : o.market ? 'ban' : o.gangs && o.law ? 'cla' : o.rivals && o.crime ? 'ff' : null;

// ---------- Départ ----------
$('#bk').onclick = quitter; document.querySelectorAll('nav button').forEach(b => { b.onclick = () => { VUE = b.dataset.v; load(); draw(); $('#qg').scrollTo(0, 0); if (VUE === 'jeux') choisir(SEL); }; });
$('#rail').addEventListener('click', e => { const b = e.target.closest('.pc'); if (!b) return; const i = +b.dataset.i; if (i === SEL) jouer(RAIL[i].k); else choisir(i); });
let sT; $('#rail').addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => { const r = $('#rail'), m = r.scrollLeft + r.clientWidth / 2; let b = 0, d = 1e9; [...r.children].forEach((c, i) => { const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (x < d) { d = x; b = i; } }); if (b !== SEL) choisir(b, false); }, 90); }, {passive: true});
document.addEventListener('keydown', e => { if (EN || VUE !== 'jeux' || /TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') choisir(SEL + 1); if (e.key === 'ArrowLeft') choisir(SEL - 1); });
$('#cop').onclick = copier; $('#col').onclick = coller; load(); draw(); requestAnimationFrame(() => choisir(SEL)); online(); setInterval(() => { if (EN) pushFam(); }, 30000);
