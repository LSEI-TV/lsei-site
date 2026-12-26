// Génère la carte de partage social (1200×630, JPEG) d'un joueur :
// fond navy LSEI + photo fondue à droite + nom / sous-titre / marque à gauche.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const W = 1200, H = 630;
const esc = (s: string) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Taille de police qui garantit que `text` tient dans `maxWidth` (estimation largeur de glyphe
// = factor × taille ; factor plus élevé si lettres espacées). Évite tout débordement/coupe.
const fitSize = (text: string, maxWidth: number, maxSize: number, factor = 0.62) =>
  Math.max(18, Math.min(maxSize, Math.floor(maxWidth / Math.max(1, (text || '').length * factor))));

export async function renderPlayerCard(name: string, photo: string | null, subtitle: string = 'Blackball Master · Fiche carrière'): Promise<Buffer> {
  const upper = (name || '').toUpperCase();
  // Taille auto pour que les noms longs tiennent (le nom peut recouvrir la photo atténuée).
  const size = fitSize(upper, 760, 82);

  let photoTag = '';
  if (photo) {
    try {
      const buf = readFileSync(join('public', photo.replace(/^\//, '')));
      const png = await sharp(buf).resize(720, 720, { fit: 'cover' }).png().toBuffer();
      photoTag = `<image x="560" y="-45" width="720" height="720" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
    } catch { /* pas de photo -> carte texte seule */ }
  }

  // Logo de la Fédération Française de Billard, en haut à gauche (sur pastille blanche pour la lisibilité).
  let ffbTag = '';
  try {
    const ffb = readFileSync(join('public', 'partenaires', 'ffbillard.webp'));
    const png = await sharp(ffb).resize(100, 100, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
    ffbTag = `<rect x="72" y="40" width="120" height="120" rx="24" fill="#ffffff"/><image x="82" y="50" width="100" height="100" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
  } catch { /* logo indisponible -> ignoré */ }

  // Logo officiel LSEI (version blanche), juste avant le wordmark « LSEI.TV » en bas à gauche.
  let lseiBars = '';
  try {
    const lsei = readFileSync(join('public', 'LOGO LSEI', 'LOGO LSEI EN 300 DPI - EN VERTICAL - LE SPORT EN IMAGE  EN BLANC.png'));
    const png = await sharp(lsei).resize(110, 110, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
    lseiBars = `<image x="68" y="458" width="110" height="110" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
  } catch { /* logo indisponible -> ignoré */ }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  ${photoTag}
  <rect width="${W}" height="${H}" fill="url(#scrim)"/>
  <defs><linearGradient id="scrim" x1="0" x2="1">
    <stop offset="0.40" stop-color="#0A0E1A"/>
    <stop offset="0.74" stop-color="#0A0E1A" stop-opacity="0"/>
  </linearGradient></defs>
  ${ffbTag}
  <rect x="72" y="250" width="56" height="6" rx="3" fill="#1E7BE0"/>
  <text x="72" y="358" font-family="Arial, sans-serif" font-size="${size}" font-weight="800" letter-spacing="-1" fill="#ffffff">${esc(upper)}</text>
  <text x="72" y="408" font-family="Arial, sans-serif" font-size="27" font-weight="700" fill="#7E93FF">${esc(subtitle)}</text>
  ${lseiBars}
</svg>`;

  return await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toBuffer();
}

// Carte de partage « marque » LSEI (home) : fond navy + barres de marque, logo-mot LSEI.TV.
export async function renderSiteCard(title: string, sub: string): Promise<Buffer> {
  const upper = (title || 'LSEI').toUpperCase();
  const size = fitSize(upper, 760, 150);
  const subSize = fitSize(sub || '', 760, 34, 0.5);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  <rect width="${W}" height="${H}" fill="url(#bg)" opacity="0.6"/>
  <defs><radialGradient id="bg" cx="0.8" cy="0.2" r="0.9">
    <stop offset="0" stop-color="#17407a"/><stop offset="1" stop-color="#0A0E1A"/>
  </radialGradient></defs>
  <g opacity="0.9" transform="translate(900,150)">
    <rect x="0"   y="70"  width="48" height="330" fill="#3AAA35"/>
    <rect x="66"  y="0"   width="48" height="450" fill="#009FE3"/>
    <rect x="132" y="26"  width="48" height="400" fill="#E6007E"/>
    <rect x="198" y="100" width="48" height="270" fill="#F39200"/>
  </g>
  <rect width="${W}" height="8" fill="url(#bar)"/>
  <defs><linearGradient id="bar" x1="0" x2="1">
    <stop offset="0" stop-color="#3AAA35"/><stop offset="0.34" stop-color="#009FE3"/>
    <stop offset="0.67" stop-color="#E6007E"/><stop offset="1" stop-color="#F39200"/>
  </linearGradient></defs>
  <text x="72" y="250" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="3" fill="#7fb2ff">LA WEB TV DU SPORT EN IMAGE</text>
  <text x="72" y="392" font-family="Arial, sans-serif" font-size="${size}" font-weight="800" letter-spacing="-3" fill="#ffffff">${esc(upper)}<tspan fill="#009FE3">.TV</tspan></text>
  <text x="72" y="452" font-family="Arial, sans-serif" font-size="${subSize}" font-weight="600" fill="#ffffff" opacity="0.82">${esc(sub || '')}</text>
</svg>`;
  return await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

// Carte de partage d'une DISCIPLINE (sport) : fond navy teinté de la couleur du sport,
// motif des barres de marque LSEI, nom + sous-titre à gauche. Sert pour tous les sports filmés.
export async function renderDisciplineCard(name: string, sub: string, color: string = '#1E7BE0'): Promise<Buffer> {
  const upper = (name || '').toUpperCase();
  const size = fitSize(upper, 720, 104);
  const subSize = fitSize(sub || '', 700, 34, 0.5);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0A0E1A"/>
    <stop offset="0.5" stop-color="#0A0E1A"/>
    <stop offset="1" stop-color="${esc(color)}"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  <rect width="${W}" height="${H}" fill="url(#bg)" opacity="0.85"/>
  <circle cx="1040" cy="150" r="260" fill="${esc(color)}" opacity="0.28"/>
  <g opacity="0.14" transform="translate(905,150)">
    <rect x="0"   y="70"  width="42" height="300" fill="#3AAA35"/>
    <rect x="60"  y="0"   width="42" height="410" fill="#009FE3"/>
    <rect x="120" y="26"  width="42" height="356" fill="#E6007E"/>
    <rect x="180" y="100" width="42" height="228" fill="#F39200"/>
  </g>
  <rect width="${W}" height="8" fill="${esc(color)}"/>
  <text x="72" y="250" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="3" fill="${esc(color)}">LSEI · LE SPORT EN IMAGE</text>
  <text x="72" y="368" font-family="Arial, sans-serif" font-size="${size}" font-weight="800" letter-spacing="-2" fill="#ffffff">${esc(upper)}</text>
  <text x="72" y="430" font-family="Arial, sans-serif" font-size="${subSize}" font-weight="600" fill="#ffffff" opacity="0.82">${esc(sub || '')}</text>
  <text x="72" y="560" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2" fill="#ffffff">LSEI<tspan fill="${esc(color)}">.TV</tspan></text>
</svg>`;
  return await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toBuffer();
}

// Carte de partage d'un CLUB de basket : fond navy teinté de la couleur du club,
// logo sur une pastille blanche à droite, nom + ville + kicker à gauche, marque LSEI.
export async function renderClubCard(name: string, subtitle: string, city: string, logo: string | null, color: string = '#1E7BE0'): Promise<Buffer> {
  const upper = (name || '').toUpperCase();
  const subUpper = (subtitle || '').toUpperCase();
  // Tailles auto : tout tient dans la colonne de gauche (avant la pastille du logo à x=675).
  const size = fitSize(upper, 560, 88);
  const subSize = fitSize(subUpper, 560, 25, 0.78);
  const citySize = fitSize(city, 560, 27);

  let logoTag = '';
  if (logo) {
    try {
      const buf = readFileSync(join('public', logo.replace(/^\//, '')));
      const png = await sharp(buf).resize(360, 360, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
      logoTag = `<image x="740" y="135" width="360" height="360" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
    } catch { /* pas de logo -> carte texte seule */ }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${esc(color)}"/>
    <stop offset="0.55" stop-color="#0A0E1A"/>
    <stop offset="1" stop-color="#0A0E1A"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  <rect width="${W}" height="${H}" fill="url(#bg)" opacity="0.9"/>
  <rect width="${W}" height="8" fill="${esc(color)}"/>
  <circle cx="855" cy="315" r="300" fill="#ffffff" opacity="0.06"/>
  <rect x="675" y="135" width="360" height="360" rx="40" fill="#ffffff"/>
  ${logoTag}
  <rect x="72" y="238" width="56" height="6" rx="3" fill="#ffffff"/>
  <text x="72" y="300" font-family="Arial, sans-serif" font-size="${subSize}" font-weight="800" letter-spacing="1" fill="#ffffff" opacity="0.85">${esc(subUpper)}</text>
  <text x="72" y="372" font-family="Arial, sans-serif" font-size="${size}" font-weight="800" letter-spacing="-1" fill="#ffffff">${esc(upper)}</text>
  <text x="72" y="420" font-family="Arial, sans-serif" font-size="${citySize}" font-weight="700" fill="#ffffff" opacity="0.8">${esc(city)}</text>
  <text x="72" y="560" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2" fill="#ffffff">LSEI<tspan opacity="0.7">.TV</tspan></text>
</svg>`;

  return await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toBuffer();
}

// Carte de partage « AFFICHE DU PROCHAIN DIRECT » (accueil, maquette 1A validée par Marc le 01/12/2026) :
// pastille « Bientôt en direct » (ou « En direct »), intitulé de la compétition, les 2 logos de clubs
// (basket) ou les 2 photos détourées (billard) face à face avec « VS », date/heure en bas à droite.
// Sans affiche reconnue (autre sport), le titre du direct s'affiche en grand à la place des logos.
export async function renderAfficheCard(d: {
  live: boolean; kicker: string; when: string; headline?: string;
  sides: { name: string; img: string | null; cut: boolean }[];
}): Promise<Buffer> {
  const load = async (src: string | null, w: number, h: number) => {
    if (!src) return null;
    try {
      const file = join('public', decodeURI(src.split('?')[0]).replace(/^\//, ''));
      const img = sharp(readFileSync(file)).resize(w, h, { fit: 'contain', position: 'bottom', background: { r: 0, g: 0, b: 0, alpha: 0 } });
      return (await img.png().toBuffer()).toString('base64');
    } catch { return null; }
  };
  const two = d.sides.length === 2 && !d.headline;
  if (two) {
    // Maquette A choisie par Marc le 26/12/2026 : deux moitiés de couleur, photos en grand,
    // noms très gros sur un bandeau, lisibles dans un fil Facebook sur téléphone.
    const cut = d.sides.every((s) => s.cut);
    const imgs = await Promise.all(d.sides.map((s) => load(s.img, cut ? 520 : 330, cut ? 520 : 330)));
    let photos = '', names = '';
    for (let i = 0; i < 2; i++) {
      const s = d.sides[i];
      const cx = i ? 900 : 300;
      // Billard (photos détourées) : nom de famille seul. Clubs : nom complet.
      const full = (s.name || '').trim();
      const name = (cut && full.includes(' ') ? full.slice(full.indexOf(' ') + 1) : full).toUpperCase();
      if (imgs[i]) {
        const box = cut ? 520 : 330;
        photos += `<image x="${(i ? 910 : 290) - box / 2}" y="${cut ? 20 : 112}" width="${box}" height="${box}" xlink:href="data:image/png;base64,${imgs[i]}"/>`;
      }
      else {
        // Pas de photo : silhouette, pour ne pas laisser une moitié vide.
        photos += `<g fill="#ffffff" opacity="0.22"><circle cx="${i ? 910 : 290}" cy="210" r="86"/><path d="M${(i ? 910 : 290) - 170} 470 a170 150 0 0 1 340 0 Z"/></g>`;
      }
      names += `<text x="${cx}" y="543" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fitSize(name, 500, 70, 0.68)}" font-weight="800" fill="#ffffff">${esc(name)}</text>`;
    }
    const pill = d.live ? '● EN DIRECT' : '● BIENTÔT EN DIRECT';
    const pillW = d.live ? 304 : 460;
    const line = [d.kicker, d.when, 'lsei.tv'].filter(Boolean).join(' · ').toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <defs>
    <linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E63C8"/><stop offset="1" stop-color="#0B1A3F"/></linearGradient>
    <linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B81D46"/><stop offset="1" stop-color="#2A0A1C"/></linearGradient>
  </defs>
  <path d="M0 0H650L550 630H0Z" fill="url(#l)"/><path d="M650 0H1200V630H550Z" fill="url(#r)"/>
  ${photos}
  <rect x="0" y="468" width="1200" height="162" fill="#0A0E1A"/>
  <rect x="0" y="462" width="300" height="8" fill="#2FA84F"/><rect x="300" y="462" width="300" height="8" fill="#1E9BE0"/>
  <rect x="600" y="462" width="300" height="8" fill="#E0218A"/><rect x="900" y="462" width="300" height="8" fill="#F0A020"/>
  ${names}
  <circle cx="600" cy="468" r="62" fill="#ffffff"/>
  <text x="600" y="488" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="800" fill="#0A0E1A">VS</text>
  <text x="600" y="604" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fitSize(line, 1120, 26, 0.72)}" font-weight="800" letter-spacing="2" fill="#AFC3F5">${esc(line)}</text>
  <rect x="${600 - pillW / 2}" y="28" width="${pillW}" height="62" rx="31" fill="#E5243B"/>
  <text x="600" y="69" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="2" fill="#ffffff">${pill}</text>
</svg>`;
    return await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
  }
  // Sans affiche reconnue : le titre du direct en grand.
  const t = (d.headline || '').toUpperCase();
  const middle = `<text x="600" y="330" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fitSize(t, 1040, 72, 0.6)}" font-weight="800" fill="#ffffff">${esc(t)}</text>`;
  const pill = d.live ? '● EN DIRECT' : '● BIENTÔT EN DIRECT';
  const pillW = Math.round(pill.length * 13.5 + 40);
  const kick = (d.kicker || '').toUpperCase();
  const when = (d.when || '').toUpperCase();
  const whenFs = fitSize(when, 640, 46, 0.6);
  let lseiLogo = '';
  try {
    const lsei = readFileSync(join('public', 'LOGO LSEI', 'LOGO LSEI EN 300 DPI - EN VERTICAL - LE SPORT EN IMAGE  EN BLANC.png'));
    const png = await sharp(lsei).resize(90, 90, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
    lseiLogo = `<image x="48" y="512" width="90" height="90" xlink:href="data:image/png;base64,${png.toString('base64')}"/>`;
  } catch { /* logo indisponible -> ignoré */ }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1530"/><stop offset="0.6" stop-color="#0f1f4e"/><stop offset="1" stop-color="#0A1128"/></linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.2" r="0.75"><stop offset="0" stop-color="#1b3a8f" stop-opacity="0.9"/><stop offset="1" stop-color="#1b3a8f" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="80" height="${H}" patternUnits="userSpaceOnUse"><rect width="1" height="${H}" fill="#ffffff" opacity="0.03"/></pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect x="0" y="0" width="300" height="10" fill="#2FA84F"/><rect x="300" y="0" width="300" height="10" fill="#1E9BE0"/>
  <rect x="600" y="0" width="300" height="10" fill="#E0218A"/><rect x="900" y="0" width="300" height="10" fill="#F0A020"/>
  <rect x="${600 - pillW / 2}" y="44" width="${pillW}" height="44" rx="22" fill="#E5243B"/>
  <text x="600" y="74" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="1.5" fill="#ffffff">${esc(pill)}</text>
  <text x="600" y="124" text-anchor="middle" font-family="Arial, sans-serif" font-size="${fitSize(kick, 1000, 21, 0.68)}" font-weight="800" letter-spacing="2.5" fill="#8FB4FF">${esc(kick)}</text>
  ${middle}
  ${lseiLogo}
  <text x="1152" y="560" text-anchor="end" font-family="Arial, sans-serif" font-size="${whenFs}" font-weight="800" fill="#ffffff">${esc(when)}</text>
  <text x="1152" y="596" text-anchor="end" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff" opacity="0.62">À regarder en direct et gratuitement sur lsei.tv</text>
</svg>`;
  return await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

// Carte de partage d'un RENDEZ-VOUS du programme (21/12/2026) : à gauche le sport, le titre
// (sur une ou deux lignes), les dates et le lieu ; à droite la vignette « date » de la page
// Programme (jour de la semaine, numéro, mois). Teinte = couleur du sport. Une image par rendez-vous.
export async function renderRendezVousCard(r: {
  kicker: string; title: string; when: string; place?: string; day: string; endDay?: string;
}, color: string = '#1E7BE0'): Promise<Buffer> {
  const d0 = new Date(`${r.day}T12:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'UTC' }).format(d0);
  const dow = fmt({ weekday: 'short' }).replace('.', '').toUpperCase();
  const num = fmt({ day: 'numeric' });
  const mon = fmt({ month: 'short' }).replace('.', '').toUpperCase();
  const year = fmt({ year: 'numeric' });
  const days = r.endDay && r.endDay !== r.day
    ? Math.round((Date.parse(`${r.endDay}T12:00:00Z`) - d0.getTime()) / 86400000) + 1 : 1;

  // Titre : une ligne si elle tient en grand, sinon coupé en deux lignes équilibrées.
  const title = (r.title || '').toUpperCase();
  const MAXW = 700;
  let lines = [title];
  if (fitSize(title, MAXW, 84, 0.6) < 60) {
    const words = title.split(/\s+/);
    let best = [title], bestLen = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const m = Math.max(a.length, b.length);
      if (m < bestLen) { bestLen = m; best = [a, b]; }
    }
    lines = best;
  }
  const size = Math.min(...lines.map((l) => fitSize(l, MAXW, lines.length > 1 ? 70 : 84, 0.6)));
  const top = lines.length > 1 ? 300 : 340;
  const titleSvg = lines.map((l, i) => `<text x="72" y="${top + i * (size + 8)}" font-family="Arial, sans-serif" font-size="${size}" font-weight="800" letter-spacing="-1" fill="#ffffff">${esc(l)}</text>`).join('');
  const afterTitle = top + (lines.length - 1) * (size + 8);
  const kick = (r.kicker || '').toUpperCase();
  const place = r.place || '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0A0E1A"/><stop offset="0.55" stop-color="#0A0E1A"/><stop offset="1" stop-color="${esc(color)}"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  <rect width="${W}" height="${H}" fill="url(#bg)" opacity="0.8"/>
  <circle cx="1010" cy="300" r="290" fill="${esc(color)}" opacity="0.22"/>
  <rect width="${W}" height="8" fill="${esc(color)}"/>
  <text x="72" y="96" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="3" fill="#ffffff" opacity="0.75">LSEI · LE PROGRAMME</text>
  <text x="72" y="${top - size - 18}" font-family="Arial, sans-serif" font-size="${fitSize(kick, MAXW, 26, 0.72)}" font-weight="800" letter-spacing="3" fill="${esc(color)}">${esc(kick)}</text>
  ${titleSvg}
  <rect x="72" y="${afterTitle + 30}" width="64" height="6" rx="3" fill="${esc(color)}"/>
  <text x="72" y="${afterTitle + 88}" font-family="Arial, sans-serif" font-size="${fitSize(r.when || '', MAXW, 40, 0.56)}" font-weight="700" fill="#ffffff">${esc(r.when || '')}</text>
  <text x="72" y="${afterTitle + 134}" font-family="Arial, sans-serif" font-size="${fitSize(place, MAXW, 30, 0.54)}" font-weight="600" fill="#ffffff" opacity="0.8">${esc(place)}</text>
  <text x="72" y="580" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2" fill="#ffffff">LSEI<tspan fill="${esc(color)}">.TV</tspan></text>

  <g transform="translate(870,150)">
    <rect x="6" y="14" width="260" height="330" rx="26" fill="#000000" opacity="0.35"/>
    <rect x="0" y="0" width="260" height="330" rx="26" fill="#ffffff"/>
    <text x="130" y="64" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="800" letter-spacing="5" fill="#6B7385">${esc(dow)}</text>
    <text x="130" y="212" text-anchor="middle" font-family="Arial, sans-serif" font-size="${num.length > 1 ? 150 : 160}" font-weight="800" letter-spacing="-4" fill="#12151C">${esc(num)}</text>
    <path d="M0 250 H260 V304 a26 26 0 0 1 -26 26 H26 a26 26 0 0 1 -26 -26 Z" fill="${esc(color)}"/>
    <text x="130" y="304" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="800" letter-spacing="3" fill="#ffffff">${esc(mon)} ${esc(year)}</text>
    ${days > 1 ? `<text x="130" y="392" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="2" fill="#ffffff">${days} JOURS</text>` : ''}
  </g>
</svg>`;
  return await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toBuffer();
}

// ---------- Cartes « week-end » et « saison de billard » (21/12/2026) ----------
// Même gabarit que la carte rendez-vous : texte à gauche, un bloc blanc repris de la page à droite.
const _frame = (color: string, top: string, left: string, right: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0A0E1A"/><stop offset="0.55" stop-color="#0A0E1A"/><stop offset="1" stop-color="${esc(color)}"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#0A0E1A"/>
  <rect width="${W}" height="${H}" fill="url(#bg)" opacity="0.8"/>
  <circle cx="1010" cy="300" r="290" fill="${esc(color)}" opacity="0.22"/>
  <rect width="${W}" height="8" fill="${esc(color)}"/>
  <text x="72" y="96" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="3" fill="#ffffff" opacity="0.75">${esc(top)}</text>
  ${left}
  <text x="72" y="580" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2" fill="#ffffff">LSEI<tspan fill="${esc(color)}">.TV</tspan></text>
  ${right}
</svg>`;
const _txt = (x: number, y: number, s: string, size: number, weight: number, fill = '#ffffff', extra = '') =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${esc(s)}</text>`;
// Nom ramené à une largeur donnée (coupe proprement avec « … » si vraiment trop long).
const _clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** Carte d'un WEEK-END : dates en grand, ce qui s'est passé (billard, basket, vidéos), vignettes SAM / DIM. */
export async function renderWeekendCard(w: { key: string; label: string; lines: string[] }): Promise<Buffer> {
  const color = '#1E7BE0';
  const fri = new Date(`${w.key}T12:00:00Z`);
  const dayN = (n: number) => new Date(fri.getTime() + n * 86400000).getUTCDate();
  const label = (w.label || '').toUpperCase();
  const size = fitSize(label, 660, 78, 0.6);
  let left = _txt(72, 232, 'LE WEEK-END SPORT', 26, 800, color, 'letter-spacing="3"')
    + _txt(72, 232 + size + 14, label, size, 800, '#ffffff', 'letter-spacing="-1"')
    + `<rect x="72" y="${232 + size + 44}" width="64" height="6" rx="3" fill="${color}"/>`;
  let y = 232 + size + 100;
  for (const l of w.lines.slice(0, 3)) { left += _txt(72, y, _clip(l, 56), fitSize(_clip(l, 56), 680, 30, 0.5), 600, '#ffffff', 'opacity="0.9"'); y += 44; }
  const tile = (x: number, dow: string, n: number) => `<g transform="translate(${x},190)">
    <rect x="5" y="12" width="150" height="210" rx="22" fill="#000000" opacity="0.35"/>
    <rect width="150" height="210" rx="22" fill="#ffffff"/>
    <text x="75" y="50" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="4" fill="#6B7385">${dow}</text>
    <text x="75" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="96" font-weight="800" letter-spacing="-3" fill="#12151C">${n}</text>
    <path d="M0 176 H150 V188 a22 22 0 0 1 -22 22 H22 a22 22 0 0 1 -22 -22 Z" fill="${color}"/>
  </g>`;
  const right = tile(830, 'SAM', dayN(1)) + tile(1000, 'DIM', dayN(2))
    + `<text x="990" y="456" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="2" fill="#ffffff">RÉSULTATS ET VIDÉOS</text>`;
  return await sharp(Buffer.from(_frame(color, 'LSEI · LES WEEK-ENDS SPORT', left, right))).jpeg({ quality: 88 }).toBuffer();
}

/** Carte d'une page de SAISON de billard (accueil, classement, joueurs, comparateur) d'une compétition.
 *  À droite, selon la page : le podium du classement, le nombre de joueurs, un « VS », ou la saison. */
export async function renderSeasonCard(o: {
  competition: string; seasonLabel: string; seasonShort: string; view: string; viewLabel: string;
  top3?: { name: string; points?: number }[]; count?: number; countLabel?: string;
}): Promise<Buffer> {
  const color = '#1E7BE0';
  const comp = (o.competition || '').toUpperCase();
  const size = fitSize(comp, 650, 80, 0.74);
  const left = _txt(72, 250, `SAISON ${o.seasonLabel}`.toUpperCase(), 26, 800, color, 'letter-spacing="3"')
    + _txt(72, 250 + size + 14, comp, size, 800, '#ffffff', 'letter-spacing="-1"')
    + `<rect x="72" y="${250 + size + 44}" width="64" height="6" rx="3" fill="${color}"/>`
    + _txt(72, 250 + size + 104, o.viewLabel, fitSize(o.viewLabel, 680, 38, 0.56), 700);
  let right = '';
  const top = (o.top3 || []).slice(0, 3);
  if ((o.view === 'classement' || o.view === 'index') && top.length === 3) {
    const rows = top.map((p, i) => {
      const y = 150 + i * 104;
      const nm = _clip((p.name || '').toUpperCase(), 20);
      return `<g transform="translate(770,${y})">
        <rect x="4" y="8" width="360" height="88" rx="18" fill="#000000" opacity="0.3"/>
        <rect width="360" height="88" rx="18" fill="#ffffff"/>
        <rect width="74" height="88" rx="18" fill="${color}"/><rect x="56" width="18" height="88" fill="${color}"/>
        <text x="37" y="59" text-anchor="middle" font-family="Arial, sans-serif" font-size="42" font-weight="800" fill="#ffffff">${i + 1}</text>
        <text x="92" y="${p.points != null ? 42 : 56}" font-family="Arial, sans-serif" font-size="${fitSize(nm, 250, 26, 0.62)}" font-weight="800" fill="#12151C">${esc(nm)}</text>
        ${p.points != null ? `<text x="92" y="70" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#6B7385">${p.points} pts</text>` : ''}
      </g>`;
    }).join('');
    right = rows + `<text x="950" y="500" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="2" fill="#ffffff">LE PODIUM DU CLASSEMENT</text>`;
  } else if (o.view === 'joueurs' && o.count) {
    right = `<g transform="translate(820,150)">
      <rect x="6" y="14" width="260" height="300" rx="26" fill="#000000" opacity="0.35"/>
      <rect width="260" height="300" rx="26" fill="#ffffff"/>
      <text x="130" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="${String(o.count).length > 2 ? 120 : 150}" font-weight="800" letter-spacing="-4" fill="#12151C">${o.count}</text>
      <path d="M0 226 H260 V274 a26 26 0 0 1 -26 26 H26 a26 26 0 0 1 -26 -26 Z" fill="${color}"/>
      <text x="130" y="276" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="3" fill="#ffffff">${esc((o.countLabel || 'JOUEURS').toUpperCase())}</text>
    </g>`;
  } else if (o.view === 'comparateur') {
    right = `<circle cx="850" cy="300" r="92" fill="#ffffff"/><circle cx="1070" cy="300" r="92" fill="#ffffff"/>
      <circle cx="850" cy="276" r="30" fill="#C9CFDB"/><path d="M800 352 a50 44 0 0 1 100 0 Z" fill="#C9CFDB"/>
      <circle cx="1070" cy="276" r="30" fill="#C9CFDB"/><path d="M1020 352 a50 44 0 0 1 100 0 Z" fill="#C9CFDB"/>
      <circle cx="960" cy="300" r="40" fill="${color}"/>
      <text x="960" y="313" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff">VS</text>
      <text x="960" y="456" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="2" fill="#ffffff">FACE-À-FACE ET STATISTIQUES</text>`;
  } else {
    right = `<g transform="translate(800,170)">
      <rect x="6" y="14" width="300" height="250" rx="26" fill="#000000" opacity="0.35"/>
      <rect width="300" height="250" rx="26" fill="#ffffff"/>
      <text x="150" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="104" font-weight="800" letter-spacing="-3" fill="#12151C">${esc(o.seasonShort)}</text>
      <path d="M0 184 H300 V224 a26 26 0 0 1 -26 26 H26 a26 26 0 0 1 -26 -26 Z" fill="${color}"/>
      <text x="150" y="228" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="800" letter-spacing="4" fill="#ffffff">SAISON</text>
    </g>`;
  }
  return await sharp(Buffer.from(_frame(color, 'LSEI · BILLARD', left, right))).jpeg({ quality: 88 }).toBuffer();
}
