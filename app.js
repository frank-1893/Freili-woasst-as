{
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const H = Object.fromEntries(HAPPEN.map(h => [h.id, h])), KEY = 'wissen-happen';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const farben = (t, ernst) => { const [, m, s] = ernst ? ERNST : THEMEN[t]; app.classList.toggle('ernst', !!ernst); app.classList.toggle('alltag', t === 'alltag' || t === 'essen'); app.style.setProperty('--m', m); app.style.setProperty('--s', s); dlg.style.setProperty('--m', m); dlg.style.setProperty('--s', s); };
const fv = t => `--m:${THEMEN[t][1]};--s:${THEMEN[t][2]}`;
// ---------- Speichern: im Browser und, wenn möglich, im Konto ----------
let S = { done: {}, gelesen: {}, fragen: {}, gr: 1 }, ref = null, bereit = false, laeuft = false, offen = false;
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const verschmelzen = (a, b) => { // je Eintrag gewinnt der neuere Stand
  const f = { ...a.fragen }; for (const k in b.fragen || {}) if (!f[k] || b.fragen[k].t > f[k].t) f[k] = b.fragen[k];
  return { done: { ...b.done, ...a.done }, gelesen: { ...b.gelesen, ...a.gelesen }, fragen: f, gr: a.gr || b.gr || 1 };
};
async function hoch() { if (!bereit) return; offen = true; if (laeuft) return; laeuft = true; while (offen) { offen = false; try { await ref.set(JSON.parse(JSON.stringify(S))); } catch {} } laeuft = false; }
function sichern() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} hoch(); }
(async () => {
  const c = window.claude; if (!c?.use) return;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = await user?.id(); if (!db || !id) return;
  ref = db.collection('data/users/' + id).doc('stand');
  let erst = true;
  ref.onSnapshot(sn => { if (sn.metadata?.fromCache) return; const vor = JSON.stringify(S); if (sn.exists) S = verschmelzen(S, sn.data()); if (erst) { erst = false; bereit = true; if (JSON.stringify(S) !== JSON.stringify(sn.exists ? sn.data() : null)) sichern(); } if (vor !== JSON.stringify(S) && V.art === 'heute') zeig(); }, () => {});
})().catch(() => {});
// ---------- Wiederholen in wachsenden Abständen ----------
const STUFEN = [1, 2, 7, 21, 60];
const tag = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const faellig = () => Object.keys(S.fragen).filter(k => S.fragen[k].d <= tag() && H[k.split(':')[0]]).sort((a, b) => S.fragen[a].d < S.fragen[b].d ? -1 : 1);
function gewertet(k, ok) { const st = ok ? Math.min((S.fragen[k]?.s ?? 0) + 1, 4) : 0; S.fragen[k] = { s: st, d: tag(STUFEN[st]), t: Date.now() }; sichern(); }
// Oben steht jedes Mal ein anderer Happen: zufällig aus den ungelesenen, ohne Wiederholung, bis alle einmal dran waren.
// Folgen einer Serie und die Überblicke zu Essen und Universum bleiben in ihrer Reihenfolge.
const GEZEIGT = 'freili-gezeigt';
const dran = i => { const h = H[i]; return h.serie ? !HAPPEN.some(x => x.serie?.[0] === h.serie[0] && x.serie[1] < h.serie[1] && !S.done[x.id]) : !h.bereich || (h.thema !== 'essen' || !!S.done.satt) && (h.thema !== 'all' || !!S.done.weltall || h.id === 'rund'); };
function wahl() {
  let g = []; try { g = JSON.parse(localStorage.getItem(GEZEIGT)) || []; } catch {} if (!Array.isArray(g)) g = [];
  const offen = REIHE.filter(i => !S.done[i] && dran(i)), topf = offen.length ? offen : REIHE, letzter = g[g.length - 1];
  let frei = topf.filter(i => !g.includes(i)); if (!frei.length) { g = []; frei = topf.filter(i => i !== letzter); } if (!frei.length) frei = topf;
  const id = frei[Math.floor(Math.random() * frei.length)]; try { localStorage.setItem(GEZEIGT, JSON.stringify([...g, id])); } catch {}
  return id;
}
// ---------- Bausteine ----------
const bildOk = k => BILDER[k] && !BILDER[k].fehlt;
const foto = k => `<div class="foto${k === 'mona' ? ' echt' : ''}"><img src="img/${k}.jpg" alt="${esc(BILDER[k][0])}" style="object-position:${BILDER[k][2]}"></div>`;
const nw = k => `<p class="nw">${BILDER[k][1]}</p>`;
const motiv = h => h.bild && bildOk(h.bild) ? foto(h.bild) : KARTEN[h.kunst] ? `<div class="foto karte">${KARTEN[h.kunst]}</div>` : KUNST[h.kunst] ? `<div class="foto">${KUNST[h.kunst]}</div>` : '';
const motivNw = h => h.bild && bildOk(h.bild) ? nw(h.bild) : '';
const de = n => String(n).replace('.', ',');
function graf(g) {
  if (!g) return ''; const [a, b, c] = g; let o = '';
  if (a === 'foto') o = foto(b) + nw(b);
  if (a === 'szene') o = `<div class="szene ${KARTEN[b] ? 'karte' : ''}">${SZENEN[b]()}</div>`;
  if (a === 'karte') o = `<div class="foto karte">${KARTEN[b]}</div>`;
  if (a === 'big') o = `<div class="gross ${b.length > 8 ? 'lang' : ''}"><b>${b}</b><span>${c}</span></div>`;
  if (a === 'weg') o = `<ol class="weg">${b.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>`;
  if (a === 'zeit') o = `<ol class="zeit">${b.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>`;
  if (a === 'stand') o = `<ol class="zeit stand">${b.map((x, i) => `<li class="${i < c ? 'vor' : i === c ? 'jetzt' : 'dann'}"${i === c ? ' aria-current="step"' : ''}><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>`;
  if (a === 'duell') o = `<div class="duell">${[b, c].map(x => `<div><b>${x[0]}</b><p>${x[1]}</p></div>`).join('')}</div>`;
  if (a === 'bars') { const m = Math.max(...c.map(x => x[1])); o = `<p class="kap">${b}</p><div class="bars">${c.map(x => `<div class="${x[1] === m ? 'top' : ''}"><b>${de(x[1])}</b><i style="height:calc((100% - 72px) * ${(x[1] / m).toFixed(4)})"></i><span lang="de">${x[0]}</span></div>`).join('')}</div>`; }
  return `<figure class="graf">${o}</figure>`;
}
const meta = h => h.serie ? `${h.serie[0]}, Folge ${h.serie[1]} von 5` : THEMEN[h.thema][0];
const minuten = h => Math.max(2, Math.round(h.lesen.join(' ').split(/\s+/).length / 190));
// Antworten jedes Mal mischen, damit man sich nicht die Position merkt
const mischen = f => { const o = f[1].map((t, i) => [t, i === f[2]]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
function frageHtml(f, st, kopf, ernst) {
  return `<p style="margin:0 0 10px">${kopf}</p><h2 tabindex="-1">${f[0]}</h2><div class="antw">${st.o.map(([t, ok], i) => { const w = st.wahl; return `<button data-antw="${i}" ${w != null ? 'disabled' : ''} class="${w == null ? '' : ok ? 'ja' : i === w ? 'nein' : 'aus'}"><span>${t}</span>${w != null && ok ? '<small>richtig</small>' : w === i ? '<small>deine Wahl</small>' : ''}</button>`; }).join('')}</div>${st.wahl != null ? `<p role="status"><b>${st.o[st.wahl][1] ? (ernst ? 'Richtig.' : 'Freili!') : ernst ? 'Nicht ganz.' : 'Macht nix. Jetzt woaßt as.'}</b> ${f[3]}</p>` : ''}`;
}
// ---------- Ansichten ----------
let V = { art: 'heute' };
const zeigen = { heute, happen, lesen, ueben };
function zeig(neu) { zeigen[V.art](); if (!neu) app.querySelector('.neu')?.classList.remove('neu'); if (neu) { scrollTo(0, 0); app.querySelector('h1,h2')?.focus({ preventScroll: true }); } }
const geh = v => {
  if (v.art !== 'heute' || !HIER) { V = v; return zeig(true); }
  // Aus der Themenliste gekommen: genau dorthin zurück, mit demselben Happen oben
  const z = HIER; HIER = null; V = { art: 'heute', id: z.id }; zeig(); const b = app.querySelector(`.fach [data-happen="${z.von}"]`);
  if (b) { scrollTo({ top: scrollY + b.getBoundingClientRect().top - z.top, behavior: 'instant' }); b.focus({ preventScroll: true }); }
};

function heute() {
  const heuteFertig = Object.values(S.done).some(t => new Date(t).toDateString() === new Date().toDateString());
  if (!V.id || S.done[V.id] && REIHE.some(i => !S.done[i])) V.id = wahl(); const h = H[V.id], n = faellig().length, z = Object.keys(S.done).filter(i => H[i]).length; farben(h.thema, h.ernst);
  app.innerHTML = `<div class="start"><header class="marke rand">${LOGO}<b>Freili woaßt as!</b><button data-anderer="${h.id}">Anderer Happen</button></header>${motiv(h).replace('class="foto"', `class="foto ${h.bild && bildOk(h.bild) ? 'kreis' : ''}"`)}<div class="rand">${motivNw(h)}
  <p class="meta">${heuteFertig ? 'Heute schon geschafft. Lust auf mehr? ' : ''}${meta(h)}</p><h1 tabindex="-1">${h.titel}</h1><p class="kurz">${h.kurz}</p>
  <div class="reihe"><button class="go" data-happen="${h.id}">${S.done[h.id] ? 'Noch einmal' : 'Happen starten'}</button><button class="go linie" data-lesen="${h.id}">Lesen, ${minuten(h)} Min.</button></div>
  ${n ? `<button class="ueben" data-ueben><span><b>Kurz auffrischen</b><span>Fragen aus früheren Happen</span></span><i>${Math.min(n, 5)}</i></button>` : ''}
  <div class="tk"><h2>Themen</h2><span>${z} von ${HAPPEN.length} geschafft</span></div></div><div class="themen">${themen()}</div></div>`;
}
// Themen: Jede Kachel behält ihren Platz, die Liste öffnet sich unter ihrer Reihe. Es ist immer nur ein Thema offen.
let OFFEN = null, HIER = null;
const name = t => KURZ[t] || THEMEN[t][0];
const kachel = t => { const l = HAPPEN.filter(h => h.thema === t), n = l.filter(h => S.done[h.id]).length; return `<h3 class="th${t === 'aktuell' || t === 'all' ? ' breit' : ''}"><button style="${fv(t)}" data-t="${t}" aria-expanded="${OFFEN === t}" aria-controls="fach-${t}">${ZEICHEN[t]}<b>${name(t)}</b><span>${n} von ${l.length}</span><i style="--w:${n / l.length * 100}%"></i></button></h3>`; };
const ueber = n => { const [, e, r] = n.match(/^(?:#(.*?)\|)?(.*)$/); return (e ? `<h4 class="epo">${e}</h4>` : '') + (r ? (e ? `<h5 class="ber">${r}</h5>` : `<h${n && BEREICHE.geschichte.includes(n) ? 5 : 4} class="ber">${r}</h${BEREICHE.geschichte.includes(n) ? 5 : 4}>`) : ''); };
const fach = t => { const l = HAPPEN.filter(h => h.thema === t); return `<div class="fach" id="fach-${t}" style="${fv(t)}" ${OFFEN === t ? '' : 'hidden'}>${(BEREICHE[t] ? BEREICHE[t].map((n, i) => [n, l.filter(h => h.bereich === i)]) : [['', l]]).filter(x => x[1].length).map(([n, hs]) => `${ueber(n)}<ul class="hl">${hs.map(h => `<li><button data-happen="${h.id}"><span><b>${h.titel}</b><small>${h.serie ? `${h.serie[0]}, Folge ${h.serie[1]}` : h.kurz}</small></span><span class="ok">${S.done[h.id] ? 'geschafft' : ''}</span></button></li>`).join('')}</ul>`).join('')}<button class="zuklappen" data-t="${t}">${name(t)} schließen</button></div>`; };
const themen = () => { const [neu, ...a] = Object.keys(THEMEN), o = [kachel(neu), fach(neu)]; for (let i = 0; i < a.length; i += 2) { const p = a.slice(i, i + 2); o.push(...p.map(kachel), ...p.map(fach)); } return o.join(''); };
function klappen(t) {
  const k = app.querySelector(`.th [data-t="${t}"]`), vorher = k.getBoundingClientRect().top; OFFEN = OFFEN === t ? null : t;
  app.querySelectorAll('.th button').forEach(b => { const an = b.dataset.t === OFFEN; b.setAttribute('aria-expanded', an); document.getElementById('fach-' + b.dataset.t).hidden = !an; });
  // Schließt sich darüber ein anderes Thema, bleibt die angetippte Kachel trotzdem unter dem Finger
  scrollBy({ top: k.getBoundingClientRect().top - vorher, behavior: 'instant' }); const q = k.getBoundingClientRect();
  const sanft = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth';
  if (OFFEN) { const fehlt = Math.min(q.top - 12, 330 - (innerHeight - q.bottom)); if (fehlt > 0) scrollBy({ top: fehlt, behavior: sanft }); }
  else if (q.top < 0) { scrollBy({ top: q.top - 12, behavior: 'instant' }); k.focus({ preventScroll: true }); }
}
const fragenVon = h => h.fragen.map((f, i) => ({ f, k: `${h.id}:${i}` }));
function happen() {
  const h = H[V.id], N = h.seiten.length, F = fragenVon(h), alle = N + F.length + 1, i = V.i; farben(h.thema, h.ernst);
  let innen, rechts = 'Weiter', aus = false, solo = false, mehr = false;
  if (i < N) { const s = h.seiten[i], ohne = !s.g || s.g[0] === 'foto' && !bildOk(s.g[1]), gr = !ohne ? graf(s.g) : i === 0 && !s.w || s.g && h.kunst ? `<figure class="graf">${motiv(h)}${motivNw(h)}</figure>` : ''; innen = `${s.vorab ? `<p class="vorab">Kurz zur Einordnung${h.thema === 'aktuell' ? `<br><span>${h.stand}</span>` : ''}</p>` : ''}<h2 tabindex="-1">${s.t}</h2>${[s.p || []].flat().map(p => `<p>${text(p)}</p>`).join('')}${gr}${s.w ? `<p class="satz">${text(s.w)}</p>` : ''}`; solo = !gr && !s.w; mehr = !!s.w; }
  else if (i < alle - 1) { const x = F[i - N]; V.st ??= {}; const st = V.st[i] ??= { o: mischen(x.f), wahl: null }; innen = frageHtml(x.f, st, `${h.ernst ? '' : 'Woaßt as? '}Frage ${i - N + 1} von ${F.length}`, h.ernst); aus = st.wahl == null; }
  else { if (!S.done[h.id]) { S.done[h.id] = Date.now(); sichern(); } rechts = 'Fertig';
    innen = `<h2 tabindex="-1">Das nimmst du mit</h2>${F.every((_, j) => { const s = V.st?.[N + j]; return s?.wahl != null && s.o[s.wahl][1]; }) ? `<p>${h.ernst ? '' : '<b>Freili woaßt as!</b> '}Alle ${F.length} Fragen richtig.</p>` : ''}<ul class="merk">${h.merk.map(m => `<li>${m}</li>`).join('')}</ul>${h.lock ? `<button class="lock" data-lesen="${h.id}"><b>${h.ernst ? 'Mehr darüber lesen' : 'Die Geschichten dahinter'}</b><span>${h.lock}</span><em>Lesen, ${minuten(h)} Min.</em></button>` : ''}<div class="auch"><h3>Hängt zusammen mit</h3>${h.netz.map(([n, w]) => `<button data-happen="${n}"><b>${H[n].titel}</b><span>${w}</span></button>`).join('')}</div>`; }
  app.innerHTML = `<div class="hap"><header class="rand" style="flex:none"><div class="seg" aria-hidden="true">${Array.from({ length: alle }, (_, j) => `<i class="${j <= i ? 'v' : ''}"></i>`).join('')}</div><div class="kopf"><span>${meta(h)}</span><button data-geh="heute">Schließen</button></div>${WEGE[h.thema] ? (o => `<ol class="wegl" aria-label="Wo wir gerade sind">${WEGE[h.thema].map((n, j) => `<li ${j === o ? 'class="da" aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`)(h.seiten[i]?.o ?? h.ort) : ''}</header>
  <main class="rand neu ${solo ? 'solo' : ''} ${mehr ? 'mehr' : ''}">${innen}</main><footer><div class="rand">${i ? '<button class="go leise rund" data-schritt="-1" aria-label="Zurück">'+IC.zurueck+'</button>' : ''}<button class="go leise" data-lesen="${h.id}">Mehr lesen</button><button class="go hell vor" data-schritt="1" ${aus ? 'disabled' : ''}>${rechts}${rechts === 'Fertig' ? IC.ok : IC.weiter}</button></div></footer></div>`;
}
const icon = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { zurueck: icon('M19 12H5M11 6l-6 6 6 6'), weiter: icon('M5 12h14M13 6l6 6-6 6'), ok: icon('M5 12.5l5 5L19 7') };
const text = l => l.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, b, a) => `<button class="wort" data-wort="${esc(b)}">${a || b}</button>`);
function lesen() {
  const h = H[V.id]; farben(h.thema, h.ernst); document.documentElement.style.setProperty('--gr', S.gr || 1);
  app.innerHTML = `<article class="lesen"><div class="lkopf"><div class="rand"><button data-zu>Schließen</button><button data-gr aria-label="Schriftgröße ändern">Aa</button></div><div class="balken"><i></i></div></div>
  <div class="rand"><h1 tabindex="-1">${h.titel}</h1><p class="kurz">${h.lock || h.kurz}</p></div>${motiv(h)}<div class="rand">${motivNw(h) || '<p class="nw"></p>'}
  <div class="text">${h.vorab ? `<h2>Kurz zur Einordnung</h2><p>${h.vorab[1]}</p><p>${h.vorab[2]}</p>${graf(['stand', h.vorab[3], h.vorab[4]])}` : ''}${h.lesen.map(l => l.startsWith('## ') ? `<h2>${l.slice(3)}</h2>` : l.startsWith('> ') ? (([a, b]) => `<div class="kasten"><b>${a}</b><span>${b}</span></div>`)(l.slice(2).split('|')) : `<p>${text(l)}</p>`).join('')}</div>
  <div class="quellen"><h3>Quellen und mehr dazu</h3>${h.quellen.map(q => `<a href="${q[1]}" target="_blank" rel="noopener">${q[0]}</a>`).join('')}<p>${h.stand ? h.stand + '. ' : ''}Text mit KI-Hilfe geschrieben, Fehler sind möglich.</p></div></div>
  <div class="fuss"><div class="rand"><span id="rest"></span><button class="go" data-zu>${V.von?.art === 'happen' ? 'Zurück zum Happen' : 'Zum Happen'}</button></div></div></article>`;
  fortschritt();
}
function fortschritt() {
  if (V.art !== 'lesen') return; const t = $('.text'); if (!t) return; const r = t.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - r.top) / r.height)), m = Math.ceil(minuten(H[V.id]) * (1 - p));
  $('.balken i').style.width = p * 100 + '%'; $('#rest').textContent = p > .98 ? 'Geschafft' : `Noch ${m} Min.`;
  if (p > .98 && !S.gelesen[V.id]) { S.gelesen[V.id] = Date.now(); sichern(); }
}
addEventListener('scroll', fortschritt, { passive: true });
function ueben() {
  if (V.i >= V.liste.length) { app.innerHTML = `<div class="hap"><main class="rand"><h2 tabindex="-1">${V.gut === V.liste.length ? 'Freili woaßt as!' : `${V.gut} von ${V.liste.length} gewusst`}</h2><p>${V.gut === V.liste.length ? 'Alles richtig. Diese Fragen kommen erst nach einer längeren Pause wieder.' : V.gut ? 'Was noch wackelt, kommt morgen wieder. Der Rest hat länger Pause.' : 'Kein Problem. Die Fragen kommen morgen noch einmal.'}</p></main><footer><div class="rand"><button class="go hell vor" data-geh="heute">Fertig${IC.ok}</button></div></footer></div>`; return; }
  const [id, n] = V.liste[V.i].split(':'), h = H[id], f = h.fragen[n]; farben(h.thema, h.ernst); V.st ??= { o: mischen(f), wahl: null };
  app.innerHTML = `<div class="hap"><header class="rand" style="flex:none"><div class="seg" aria-hidden="true">${V.liste.map((_, j) => `<i class="${j <= V.i ? 'v' : ''}"></i>`).join('')}</div><div class="kopf"><span>Auffrischen</span><button data-geh="heute">Schließen</button></div></header><main class="rand neu">${frageHtml(f, V.st, h.titel, h.ernst)}</main><footer><div class="rand"><button class="go leise" data-lesen="${id}">Nachlesen</button><button class="go hell vor" data-weiter ${V.st.wahl == null ? 'disabled' : ''}>Weiter${IC.weiter}</button></div></footer></div>`;
}
function wort(w) {
  const h = HAPPEN.find(x => x.lesen.some(l => l.includes('[[' + w)));
  dlg.innerHTML = `<h2 id="dt" tabindex="-1">${esc(w[0].toUpperCase() + w.slice(1))}</h2><p>${LEXIKON[w]}</p><div class="reihe">${h && V.id !== h.id ? `<button class="go" data-happen="${h.id}">Zum Happen</button>` : ''}<button class="go dunkel" data-dzu>Schließen</button></div>`; dlg.showModal();
}
// ---------- Bedienung ----------
function schritt(d) {
  if (V.art !== 'happen') return; const h = H[V.id], N = h.seiten.length, alle = N + h.fragen.length + 1;
  if (d > 0 && V.i >= N && V.i < alle - 1 && V.st?.[V.i]?.wahl == null) return;
  if (V.i + d >= alle) return geh({ art: 'heute' }); if (V.i + d < 0) return; V.i += d; zeig(true);
}
document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close(); const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if ('dzu' in d) return dlg.close(); if (d.wort) return wort(d.wort); if (dlg.open) dlg.close();
  if (d.t) return klappen(d.t); if (V.art === 'heute') HIER = b.closest('.fach') ? { id: V.id, von: d.happen, top: b.getBoundingClientRect().top } : null;
  if (d.geh) return geh({ art: d.geh }); if (d.happen) return geh({ art: 'happen', id: d.happen, i: 0 });
  if (d.lesen) return geh({ art: 'lesen', id: d.lesen, von: V }); if (d.schritt) return schritt(+d.schritt);
  if ('zu' in d) return b.closest('.fuss') && V.von?.art !== 'happen' && V.von?.art !== 'ueben' ? geh({ art: 'happen', id: V.id, i: 0 }) : geh(V.von || { art: 'heute' });
  if ('gr' in d) { S.gr = { 1: 1.15, 1.15: 1.3 }[S.gr] || 1; document.documentElement.style.setProperty('--gr', S.gr); fortschritt(); return sichern(); }
  if (d.anderer) return geh({ art: 'heute' });
  if ('ueben' in d) return geh({ art: 'ueben', liste: faellig().slice(0, 5), i: 0, gut: 0 });
  if ('weiter' in d) { V.i++; V.st = null; return zeig(true); }
  if (d.antw) { const i = +d.antw; if (V.art === 'ueben') { V.st.wahl = i; const ok = V.st.o[i][1]; V.gut += ok; gewertet(V.liste[V.i], ok); } else { const st = V.st[V.i], k = `${V.id}:${V.i - H[V.id].seiten.length}`; st.wahl = i; gewertet(k, st.o[i][1]); } zeig(); app.querySelector('[role=status]')?.scrollIntoView({ block: 'nearest' }); }
});
addEventListener('keydown', e => { if (dlg.open) return; if (e.key === 'ArrowRight') schritt(1); if (e.key === 'ArrowLeft') schritt(-1); if (e.key === 'Escape' && V.art === 'lesen') geh(V.von || { art: 'heute' }); });
// Wer die App nach einer Pause wieder öffnet, ohne dass sie neu lädt, sieht auch einen neuen Happen
let weg = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) weg = Date.now(); else if (weg && Date.now() - weg > 6e5 && V.art === 'heute' && !dlg.open) geh({ art: 'heute' }); });
let tx = 0, ty = 0; addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - tx, y = e.changedTouches[0].clientY - ty; if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y) && tx > 24) schritt(x < 0 ? 1 : -1); }, { passive: true });
// Nach einer neuen Version dort weitermachen, wo man war
const start = d => { if (d?.V && zeigen[d.V.art] && (!d.V.id || H[d.V.id])) V = d.V; zeig(); if (V.art === 'heute' && !d?.V && !H[V.id].ernst) vorspann(H[V.id].thema); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ V }));
hot?.ready ? hot.ready(start) : start(hot?.data);
}
