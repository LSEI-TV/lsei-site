// Images de partage (réseaux sociaux) des grandes pages fixes du site : 1200x630, JPEG.
// Chaque image = le titre de la page en grand + un élément repris de la page.
// Rendu par un navigateur (Edge ou Chrome, sans fenêtre) pour avoir les vraies polices du site,
// puis conversion en JPEG par sharp.
//   node scripts/make-og-pages.mjs            → toutes les images
//   node scripts/make-og-pages.mjs direct     → une seule
// Sortie : public/og-<clé>.jpg ; la page s'y branche par  <Base image="/og-<clé>.jpg" …>.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const C = { basket: '#E06A24', billard: '#1E7BE0', palets: '#D2A521', foot: '#2E9E52', beach: '#0E9BB5', bowling: '#6E4AD1', subbuteo: '#C7305E' };
const play = (s, c = '#fff') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="${c}"/></svg>`;

// Carte du programme (vignette date + sport + lignes), comme sur /programme/.
const card = (c, dow, band, kick, w) => `<div class="card" style="--c:${c}"><div class="date"><span class="dow">${dow}</span><b>${play(40, '#12151C')}</b><span class="mon">${band}</span></div><div class="txt"><div class="k">${kick}</div><div class="l" style="width:${w}%"></div><div class="l s"></div></div></div>`;
const thumb = (c, d) => `<div class="th" style="background:linear-gradient(135deg,${c},#0C0E13 130%)">${play(44)}<span>${d}</span></div>`;

const PAGES = {
  programme: {
    title: 'Le programme', sub: 'Les prochains directs<br>et rendez-vous à suivre', url: 'lsei.tv/programme',
    art: `<div class="col">${card(C.billard, 'VEN', 'DIRECT', 'Billard', 92)}${card(C.basket, 'SAM', 'DIRECT', 'Basket', 78)}${card(C.foot, 'DIM', 'DIRECT', 'Football', 86)}</div>`,
  },
  actualites: {
    title: 'Actualités', sub: 'Comptes-rendus, portraits<br>et coulisses du sport', url: 'lsei.tv/actualites',
    art: `<div class="col">
      <div class="news"><div class="ph" style="background:linear-gradient(135deg,${C.billard},#0C0E13 120%)"><span class="pill">À la une</span></div><div class="nb"><div class="l" style="width:94%"></div><div class="l" style="width:70%"></div><div class="l s"></div></div></div>
      <div class="card" style="--c:${C.basket}"><div class="sq" style="background:linear-gradient(135deg,${C.basket},#0C0E13 140%)"></div><div class="txt"><div class="k">Portrait</div><div class="l" style="width:88%"></div><div class="l s"></div></div></div>
    </div>`,
  },
  direct: {
    title: 'Le direct', sub: 'Regardez LSEI en direct,<br>en temps réel', url: 'lsei.tv/direct',
    art: `<div class="col" style="top:128px">
      <div class="player"><span class="live"><i></i>EN DIRECT</span><div class="pbtn">${play(64, '#0C0E13')}</div><div class="bar"><i></i></div></div>
      <div class="under"><div class="l w" style="width:82%"></div><div class="l s" style="width:48%"></div></div>
    </div>`,
  },
  videotheque: {
    title: 'La vidéothèque', size: 82, sub: 'Tous nos directs et replays,<br>par sport et par saison', url: 'lsei.tv/videotheque',
    art: `<div class="grid">${thumb(C.billard, '1:42:10')}${thumb(C.basket, '1:58:33')}${thumb(C.palets, '12:04')}${thumb(C.foot, '1:51:20')}${thumb(C.beach, '48:15')}${thumb(C.bowling, '2:10:47')}</div>`,
  },
  disciplines: {
    title: 'Les disciplines', size: 82, sub: 'Sept sports filmés par LSEI,<br>en direct comme en replay', url: 'lsei.tv/disciplines',
    art: `<div class="tiles">${[['Billard', C.billard], ['Basket', C.basket], ['Palets', C.palets], ['Football', C.foot], ['Beach-volley', C.beach], ['Bowling', C.bowling], ['Subbuteo', C.subbuteo]].map(([n, c]) => `<div style="background:${c}">${n}</div>`).join('')}</div>`,
  },
  'week-end': {
    title: 'Les week-ends<br>sport', size: 80, top: 172, sub: 'Résultats, résumés<br>et matchs à revoir', url: 'lsei.tv/week-end',
    art: `<div class="col" style="top:110px">
      <div class="duo"><div class="big"><span>SAM</span><b>Résultats</b></div><div class="big"><span>DIM</span><b>Vidéos</b></div></div>
      <div class="card" style="--c:${C.billard}"><div class="txt"><div class="k">Billard</div><div class="l" style="width:90%"></div><div class="l s"></div></div><div class="score"><i></i><em>–</em><i></i></div></div>
      <div class="card" style="--c:${C.basket}"><div class="txt"><div class="k">Basket</div><div class="l" style="width:76%"></div><div class="l s"></div></div><div class="score"><i></i><em>–</em><i></i></div></div>
    </div>`,
  },
  'web-tv': {
    title: 'La web TV', sub: 'La passion du sport,<br>mise en image', url: 'lsei.tv/le-club',
    art: `<div class="since"><div class="bigbars"><i style="height:250px;background:#3AAA35"></i><i style="height:340px;background:#009FE3"></i><i style="height:300px;background:#E6007E"></i><i style="height:190px;background:#F39200"></i></div><div class="yr">Depuis 2005</div></div>`,
  },
  nova: {
    title: 'NOV<span class="lam">V</span>', sub: 'Le chrono billard gratuit,<br>sans compte et sans pub', url: 'lsei.tv/nova',
    art: `<div class="clock"><svg width="380" height="380" viewBox="0 0 380 380"><circle cx="190" cy="190" r="168" fill="none" stroke="#2A3040" stroke-width="22"/><circle cx="190" cy="190" r="168" fill="none" stroke="#3AAA35" stroke-width="22" stroke-linecap="round" stroke-dasharray="1056" stroke-dashoffset="264" transform="rotate(-90 190 190)"/></svg><div class="num">45<small>secondes</small></div></div>`,
  },
};

const F = pathToFileURL(resolve('public/fonts')).href;
const html = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Oswald;font-weight:200 700;src:url('${F}/oswald-latin.woff2') format('woff2')}
@font-face{font-family:Barlow;font-weight:500;src:url('${F}/barlow-latin-500-normal.woff2') format('woff2')}
@font-face{font-family:Barlow;font-weight:700;src:url('${F}/barlow-latin-700-normal.woff2') format('woff2')}
@font-face{font-family:Barlow;font-weight:800;src:url('${F}/barlow-latin-800-normal.woff2') format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:linear-gradient(135deg,#0C0E13,#1A1E28);color:#F1F3F7;font-family:Barlow,Arial,sans-serif;position:relative}
.brand{position:absolute;left:90px;top:70px;display:flex;align-items:center;gap:18px;font-family:Oswald;font-weight:700;font-size:30px;line-height:1.02;letter-spacing:.5px}
.bars{display:flex;align-items:center;gap:6px;height:62px}.bars i{width:12px;display:block}
.left{position:absolute;left:90px;top:${p.top ?? 230}px;width:630px}
h1{font-family:Oswald;font-weight:700;font-size:${p.size ?? 94}px;line-height:1.04;letter-spacing:1px;text-transform:uppercase;white-space:nowrap}
.lam{display:inline-block;transform:rotate(180deg) translateY(-0.02em)}
.rule{margin:22px 0 0 2px;width:560px;height:6px;border-radius:3px;background:linear-gradient(90deg,#3AAA35,#009FE3 34%,#E6007E 67%,#F39200)}
.sub{margin:30px 0 0 2px;font-size:38px;font-weight:500;line-height:1.2}
.url{position:absolute;left:92px;top:540px;font-family:Oswald;font-weight:700;font-size:36px;color:#7E93FF}
.col{position:absolute;right:70px;top:92px;width:400px;display:flex;flex-direction:column;gap:22px}
.card{background:#fff;border-radius:18px;padding:22px;display:flex;gap:22px;align-items:center;border-left:8px solid var(--c);box-shadow:0 18px 40px rgba(0,0,0,.45)}
.date{width:96px;border-radius:12px;overflow:hidden;border:2px solid #C9CFDB;text-align:center;line-height:1;flex:none;background:#fff}
.dow{display:block;font-weight:700;font-size:17px;letter-spacing:1.5px;color:#6B7385;padding:8px 0 2px}
.date b{display:block;padding:4px 0 4px;line-height:0}
.mon{display:block;background:#1F6FD6;color:#fff;font-weight:800;font-size:16px;letter-spacing:2px;padding:6px 0}
.txt{flex:1}
.k{font-weight:800;font-size:17px;letter-spacing:1.5px;color:var(--c);text-transform:uppercase;margin-bottom:10px}
.l{height:16px;border-radius:8px;background:#12151C;margin-bottom:10px}
.l.s{height:11px;background:#C9CFDB;width:62%;margin:0}
.l.w{background:#F1F3F7}
.news{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.ph{height:190px;position:relative}
.pill{position:absolute;left:18px;top:18px;background:#fff;color:#12151C;font-weight:800;font-size:16px;letter-spacing:1.5px;text-transform:uppercase;padding:7px 14px;border-radius:99px}
.nb{padding:20px 22px 22px}
.sq{width:96px;height:96px;border-radius:12px;flex:none}
.player{height:226px;border-radius:18px;background:linear-gradient(135deg,#1E2A44,#0C0E13);border:2px solid #343B4D;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.live{position:absolute;left:18px;top:18px;background:#E5352B;color:#fff;font-weight:800;font-size:17px;letter-spacing:1.5px;padding:7px 14px;border-radius:99px;display:flex;align-items:center;gap:8px}
.live i{width:10px;height:10px;border-radius:50%;background:#fff;display:block}
.pbtn{width:104px;height:104px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;padding-left:8px}
.bar{position:absolute;left:18px;right:18px;bottom:18px;height:6px;border-radius:3px;background:#343B4D}.bar i{display:block;width:100%;height:100%;border-radius:3px;background:#E5352B}
.under{padding:4px 4px 0}.under .l.s{background:#6B7385}
.grid{position:absolute;right:70px;top:110px;width:410px;display:grid;grid-template-columns:1fr 1fr;gap:18px}
.th{height:124px;border-radius:14px;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 30px rgba(0,0,0,.45)}
.th span{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.78);color:#fff;font-weight:700;font-size:15px;padding:3px 8px;border-radius:6px}
.tiles{position:absolute;right:70px;top:96px;width:410px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.tiles div{height:96px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-family:Oswald;font-weight:700;font-size:30px;letter-spacing:.5px;text-transform:uppercase;color:#fff;box-shadow:0 14px 30px rgba(0,0,0,.4)}
.tiles div:last-child{grid-column:1/-1}
.duo{display:flex;gap:22px}
.big{flex:1;background:#fff;border-radius:18px;overflow:hidden;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.45)}
.big span{display:block;font-family:Oswald;font-weight:700;font-size:64px;color:#12151C;line-height:1;padding:22px 0 16px}
.big b{display:block;background:#1F6FD6;color:#fff;font-weight:800;font-size:18px;letter-spacing:2px;text-transform:uppercase;padding:9px 0}
.score{font-family:Oswald;font-weight:700;font-size:40px;color:#12151C;white-space:nowrap;display:flex;align-items:center}.score em{font-style:normal;color:#9AA2B2;margin:0 8px}.score i{display:block;width:34px;height:44px;border-radius:8px;background:#12151C}
.since{position:absolute;right:110px;top:96px;width:330px;text-align:center}
.bigbars{display:flex;align-items:center;justify-content:center;gap:26px;height:340px}.bigbars i{width:54px;display:block}
.yr{margin-top:30px;font-family:Oswald;font-weight:700;font-size:44px;letter-spacing:2px;text-transform:uppercase}
.clock{position:absolute;right:100px;top:125px;width:380px;height:380px}
.num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Oswald;font-weight:700;font-size:150px;line-height:1}
.num small{font-family:Barlow;font-weight:700;font-size:22px;letter-spacing:3px;text-transform:uppercase;color:#A7AEBE;margin-top:6px}
</style></head><body>
<div class="brand"><div class="bars"><i style="height:46px;background:#3AAA35"></i><i style="height:62px;background:#009FE3"></i><i style="height:54px;background:#E6007E"></i><i style="height:34px;background:#F39200"></i></div><div>LE SPORT<br>EN IMAGE</div></div>
<div class="left"><h1>${p.title}</h1><div class="rule"></div><div class="sub">${p.sub}</div></div>
<div class="url">${p.url}</div>
${p.art}
</body></html>`;

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const exe = BROWSERS.find((b) => existsSync(b));
if (!exe) { console.error('Ni Edge ni Chrome trouvé : impossible de fabriquer les images.'); process.exit(1); }

const only = process.argv.slice(2);
const tmp = mkdtempSync(join(tmpdir(), 'og-pages-'));
for (const [key, p] of Object.entries(PAGES)) {
  if (only.length && !only.includes(key)) continue;
  const h = join(tmp, `${key}.html`), png = join(tmp, `${key}.png`);
  writeFileSync(h, html(p));
  execFileSync(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', `--screenshot=${png}`, pathToFileURL(h).href], { stdio: 'ignore' });
  await sharp(png).jpeg({ quality: 88 }).toFile(`public/og-${key}.jpg`);
  console.log(`public/og-${key}.jpg`);
}
rmSync(tmp, { recursive: true, force: true });
