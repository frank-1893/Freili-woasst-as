// Vorspann: Das Zeichen des Themas liegt erst schief auf seiner Lücke und rastet dann ein.
// Läuft einmal am Tag beim ersten Öffnen, knapp drei Sekunden, ein Tipp oder eine Taste überspringt ihn.
function vorspann(thema) {
  const KEY = 'freili-vorspann', heute = new Date().toDateString();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !ZEICHEN[thema]) return;
  try { if (localStorage.getItem(KEY) === heute) return; localStorage.setItem(KEY, heute); } catch { return; }
  const form = ZEICHEN[thema].replace(/^<svg[^>]*>|<\/svg>$/g, ''), svg = z => `<svg viewBox="0 0 100 100" style="${z}">${form}</svg>`;
  const v = document.createElement('div'); v.id = 'vorspann'; v.setAttribute('aria-hidden', 'true');
  v.style.cssText = `--m:${THEMEN[thema][1]};--s:${THEMEN[thema][2]}`;
  v.innerHTML = `<div class="v-form">${svg('--s:#000;opacity:.35')}<i></i>${svg('')}</div><p><b>Zefix!</b><span>I woaß ned.</span></p><p><b>Freili</b><span>woaßt as!</span></p>`;
  document.body.append(v);
  let weg = false; const ende = () => { if (weg) return; weg = true; v.remove(); removeEventListener('keydown', ende); };
  v.addEventListener('click', ende); addEventListener('keydown', ende);
  const los = () => {
    if (weg) return;
    const a = (e, k, t, d, easing = 'cubic-bezier(.2,.9,.25,1)', fill = 'both') => e.animate(k, { delay: t * 1000, duration: d * 1000, easing, fill });
    const [, ring, stein] = v.firstChild.children, [, s1, s2] = v.children, z = 'translate(5%,-9%) rotate(-34deg)';
    const rein = (e, t) => a(e, [{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'none' }], t, .24);
    a(stein, [{ opacity: 1, transform: 'translate(20%,-260%) rotate(-95deg)' }, { opacity: 1, transform: z }], 0, .3, 'cubic-bezier(.5,0,.9,.6)');
    a(stein, [{ transform: z }, { transform: 'translate(9%,-19%) rotate(-25deg)', offset: .35 }, { transform: z, offset: .7 }, { transform: 'translate(4%,-10%) rotate(-37deg)', offset: .85 }, { transform: z }], .3, .34, 'ease-in-out', 'forwards');
    rein(s1.children[0], .28); rein(s1.children[1], .55);
    a(stein, [{ transform: z }, { transform: 'translate(0,-15%) rotate(8deg) scale(1.08)', offset: .6, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'none' }], 1.2, .34, 'ease-out', 'forwards');
    a(s1, [{ opacity: 1 }, { opacity: 0 }], 1.36, .1, 'linear');
    a(ring, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(.75)', offset: .05 }, { opacity: 0, transform: 'scale(2.1)' }], 1.53, .5, 'ease-out');
    v.firstChild.animate([0, 4, -2, 0].map(y => ({ transform: `translateY(${y}%)` })), { delay: 1530, duration: 200 });
    rein(s2.children[0], 1.5); rein(s2.children[1], 1.62);
    a(v, [{ transform: 'none' }, { transform: 'translateY(-101%)' }], 2.4, .42, 'cubic-bezier(.7,0,.2,1)').onfinish = ende;
    setTimeout(ende, 3500);
  };
  // kurz auf die Schrift warten, aber nie lange
  Promise.race([document.fonts.load('700 40px "Familjen Grotesk"', 'Zß'), new Promise(r => setTimeout(r, 600))]).then(los, los);
}
