// ============================================================
//  PIPELINE assets joueurs — 100 % AUTONOME DANS LE DÉPÔT (tourne en local ET en CI).
//  Entrées (toutes versionnées dans le repo) :
//    - public/billard/blackball/<CAT>/<saison>/        : headshots détourés (photos)
//    - src/data/billard/players-roster.json            : roster actuel (lève les homonymes)
//    - src/data/billard/player-clubs.json              : association nom -> clé de club
//    - public/billard/clubs/<club>.png                 : logos de club
//    - src/data/billard/player-colors-overrides.json   : couleurs forcées (optionnel)
//    - src/data/billard/results-*.json                 : noms -> id Cuescore
//  Sorties : public/billard/cutouts/<slug>.png + src/data/billard/{player-cutouts,club-logos,player-colors}.json
//    node scripts/build-player-assets.mjs   (ou npm run assets)
// ============================================================
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { jerseyColor } from './jersey-color.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const HS = join(ROOT, 'public', 'billard', 'blackball');   // SOURCE des photos (headshots)
const CUT_DIR = join(ROOT, 'public', 'billard', 'cutouts');
const CLUB_DIR = join(ROOT, 'public', 'billard', 'clubs');  // logos de club (déjà versionnés)
const DATA = join(ROOT, 'src', 'data', 'billard');
mkdirSync(CUT_DIR, { recursive: true });

const nk = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const toks = (s) => new Set(nk(s).split(' ').filter(Boolean));
const subset = (a, b) => { for (const x of a) if (!b.has(x)) return false; return true; };
const sharedLong = (a, b) => { for (const x of a) if (x.length >= 4 && b.has(x)) return true; return false; };
const readJson = (name, dflt) => { try { return JSON.parse(readFileSync(join(DATA, name), 'utf8')); } catch { return dflt; } };

// --- Index nom -> {id, slug} depuis TOUS les résultats (toutes catégories). ---
const nameToPlayer = new Map();
for (const f of readdirSync(DATA).filter((f) => /^results-.*\d{4}-\d{4}\.json$/.test(f)).sort().reverse()) {
  let R; try { R = JSON.parse(readFileSync(join(DATA, f), 'utf8')); } catch { continue; }
  for (const p of R.players || []) {
    const key = nk(p.name);
    if (key && p.id != null && !nameToPlayer.has(key)) nameToPlayer.set(key, { id: p.id, slug: p.slug || key.replace(/ /g, '-') });
  }
}

const IMG = /\.(png|webp|jpe?g)$/i;

// --- Index des headshots : public/billard/blackball/<CAT>/<saison>/<fichier>. ---
const shots = [];
for (const cat of ['MASTERS', 'FEMMES', 'MIXTE', 'PARA-BILLARD', 'ESPOIR', 'JUNIOR', 'VETERAN', 'PRESTIGE']) {
  const base = join(HS, cat);
  if (!existsSync(base)) continue;
  for (const season of readdirSync(base).sort()) {
    const sd = join(base, season);
    if (!statSync(sd).isDirectory()) continue;
    for (const file of readdirSync(sd)) {
      if (!IMG.test(file)) continue;
      shots.push({ t: toks(file.replace(/\.[^.]+$/, '')), season, path: join(sd, file) });
    }
  }
}
// Meilleur headshot pour un nom : tokens compatibles + mot long partagé, saison la plus récente.
function bestHeadshot(name) {
  const jt = toks(name);
  const cand = shots.filter((h) => (subset(h.t, jt) || subset(jt, h.t)) && sharedLong(h.t, jt));
  cand.sort((a, b) => b.season.localeCompare(a.season)
    || ([...b.t].filter((x) => jt.has(x)).length - [...a.t].filter((x) => jt.has(x)).length));
  return cand[0] || null;
}

const cutouts = {}, clubs = {}, colors = {};
let okCut = 0, okColor = 0, noMatch = [], noCut = [];

async function addCutout(id, slug, path) {
  const out = join(CUT_DIR, `${slug}.png`);
  await sharp(path).png().toFile(out);
  // Version WebP pleine taille (≈ 60 Ko au lieu de 400-700 Ko en PNG) servie en hero de
  // fiche via <picture> (repli PNG pour vieux navigateurs). Gros gain LCP + déploiement (08/12/2026).
  await sharp(path).webp({ quality: 86, alphaQuality: 100 }).toFile(join(CUT_DIR, `${slug}.webp`));
  // Miniature légère (≈ 15 Ko) pour les listes : résultats de recherche (04/12/2026).
  mkdirSync(join(CUT_DIR, 'thumb'), { recursive: true });
  await sharp(path).resize(260, 260, { fit: 'inside' }).webp({ quality: 82 }).toFile(join(CUT_DIR, 'thumb', `${slug}.webp`));
  cutouts[id] = slug; okCut++;
  const c = await jerseyColor(out);
  if (c) { colors[id] = { band: c.band, band2: c.band2 }; okColor++; }
}

// --- PASSE 1 : roster actuel (noms complets → id unique, lève les homonymes). ---
const roster = readJson('players-roster.json', []);
for (const r of roster) {
  const name = typeof r === 'string' ? r : r.name;
  const pl = nameToPlayer.get(nk(name));
  if (!pl) { noMatch.push(name); continue; }
  const h = bestHeadshot(name);
  if (h) { try { await addCutout(String(pl.id), pl.slug, h.path); } catch { noCut.push(name + ' (err)'); } }
  else noCut.push(name);
}

// --- PASSE 2 : tous les autres joueurs ayant un headshot et une correspondance UNIQUE
// dans le roster de leur catégorie (homonymes ignorés). Étend la couverture à tout le monde. ---
const CATROSTER = {
  MASTERS: [/^results-\d{4}-\d{4}\.json$/, /^results-mixte-/],
  FEMMES: [/^results-femmes-/],
  MIXTE: [/^results-mixte-/],
  'PARA-BILLARD': [/^results-para-/, /^results-paramv-/],
  ESPOIR: [/^results-espoir-/],
  JUNIOR: [/^results-junior-/],
  VETERAN: [/^results-veteran-/],
  PRESTIGE: [/^results-prestige-/],
};
const usedSlugs = new Set(Object.values(cutouts));
let okExtra = 0; const ambig = [];
for (const cat of Object.keys(CATROSTER)) {
  const rost = []; const byId = new Map();
  for (const f of readdirSync(DATA)) {
    if (!CATROSTER[cat].some((r) => r.test(f))) continue;
    const fSeason = (f.match(/(\d{4}-\d{4})/) || [])[1] || '';
    let R; try { R = JSON.parse(readFileSync(join(DATA, f), 'utf8')); } catch { continue; }
    for (const p of R.players || []) {
      if (p.id == null) continue;
      let e = byId.get(p.id);
      if (!e) { e = { id: p.id, slug: p.slug || nk(p.name).replace(/ /g, '-'), t: toks(p.name), last: fSeason }; byId.set(p.id, e); rost.push(e); }
      else if (fSeason > e.last) e.last = fSeason;   // dernière saison connue de cet id
    }
  }
  const base = join(HS, cat); if (!existsSync(base)) continue;
  // Photo la plus RÉCENTE par JOUEUR (et non par nom de fichier) : un même joueur peut changer
  // de nom de fichier selon les saisons (« CHRISTOPHE FAURIE » jusqu'en 2021-2022, puis « FAURIE ») ;
  // avant, la première clé rencontrée l'emportait et l'ancienne photo restait affichée.
  const best = new Map();                           // id -> { season, path, cand }
  for (const season of readdirSync(base).sort()) {
    const sd = join(base, season); if (!statSync(sd).isDirectory()) continue;
    for (const file of readdirSync(sd)) {
      if (!IMG.test(file)) continue;
      const key = nk(file.replace(/\.[^.]+$/, '')), ht = toks(key);
      let cand = rost.filter((p) => subset(ht, p.t) && sharedLong(ht, p.t));
      if (cand.length > 1) {
        // Même personne dont l'id Cuescore a changé (même slug) → on garde l'id le plus récent (celui de la fiche actuelle).
        if (new Set(cand.map((c) => c.slug)).size === 1) cand = [cand.slice().sort((a, b) => (b.last || '').localeCompare(a.last || ''))[0]];
        else { if (!ambig.includes(`${cat}:${key}`)) ambig.push(`${cat}:${key}`); continue; } // vrais homonymes distincts → manuel
      }
      if (cand.length !== 1) continue;
      const id = String(cand[0].id), cur = best.get(id);
      if (!cur || season >= cur.season) best.set(id, { season, path: join(sd, file), cand: cand[0] });   // saisons triées : la plus récente gagne
    }
  }
  for (const [id, { path, cand }] of best) {
    if (cutouts[id]) continue;                      // déjà couvert par le roster
    let slug = cand.slug; if (usedSlugs.has(slug)) slug = `${slug}-${id}`;
    try { await addCutout(id, slug, path); usedSlugs.add(slug); okExtra++; } catch {}
  }
  // Propagation aux id « jumeaux » (même slug = même personne dont l'id Cuescore a changé) :
  // la fiche peut utiliser l'ancien OU le nouvel id → on garantit cutout + couleur sur tous.
  const bySlug = new Map();
  for (const p of rost) { const g = bySlug.get(p.slug) || []; g.push(String(p.id)); bySlug.set(p.slug, g); }
  for (const ids of bySlug.values()) {
    if (ids.length < 2) continue;
    const src = ids.find((id) => cutouts[id]);
    if (!src) continue;
    for (const id of ids) { if (!cutouts[id]) cutouts[id] = cutouts[src]; if (!colors[id] && colors[src]) colors[id] = colors[src]; }
  }
}

// --- LOGOS : association nom -> club (player-clubs.json) ; le PNG doit exister dans public/billard/clubs/. ---
const playerClubs = readJson('player-clubs.json', {});
let okLogo = 0; const missClub = [];
for (const [name, clubKey] of Object.entries(playerClubs)) {
  const pl = nameToPlayer.get(nk(name));
  if (!pl) continue;
  if (!existsSync(join(CLUB_DIR, `${clubKey}.png`))) { missClub.push(`${name}:${clubKey}`); continue; }
  clubs[String(pl.id)] = clubKey; okLogo++;
}

// --- OVERRIDES couleurs (corrections manuelles par id). ---
const overrides = readJson('player-colors-overrides.json', {});
let okOvr = 0;
for (const [id, c] of Object.entries(overrides)) { if (c && c.band && c.band2) { colors[id] = { band: c.band, band2: c.band2 }; okOvr++; } }

const w = (name, obj) => writeFileSync(join(DATA, name), JSON.stringify(obj, null, 0) + '\n', 'utf8');
w('player-cutouts.json', cutouts);
w('club-logos.json', clubs);
w('player-colors.json', colors);

// --- ARBITRES : public/billard/blackball/ARBITRES/<saison>/<Prénom NOM>.(png|webp) ---
// Saison au format « 25-26 » ou « 2025-2026 ». Sortie : public/billard/arbitres/<slug>.webp
// (allégée, photo de la saison la plus récente) + src/data/billard/arbitres.json (saisons par arbitre).
const REF_SRC = join(HS, 'ARBITRES'), REF_OUT = join(ROOT, 'public', 'billard', 'arbitres');
const refs = new Map();                             // slug -> { name, seasons:Set, last, path }
const fullSeason = (d) => { const m = d.match(/^(\d{2}|\d{4})-(\d{2}|\d{4})$/); if (!m) return null;
  const y = (s) => (s.length === 2 ? 2000 + Number(s) : Number(s)); return `${y(m[1])}-${y(m[2])}`; };
if (existsSync(REF_SRC)) {
  mkdirSync(REF_OUT, { recursive: true });
  for (const dir of readdirSync(REF_SRC)) {
    const season = fullSeason(dir), sd = join(REF_SRC, dir);
    if (!season || !statSync(sd).isDirectory()) continue;
    for (const file of readdirSync(sd)) {
      if (!IMG.test(file)) continue;
      const raw = file.replace(/\.[^.]+$/, '').trim(), slug = nk(raw).replace(/ /g, '-');
      const r = refs.get(slug) || { name: raw, seasons: new Set(), last: '', path: '' };
      r.seasons.add(season);
      if (season >= r.last) { r.last = season; r.path = join(sd, file); }
      refs.set(slug, r);
    }
  }
}
const arbitres = [];
for (const [slug, r] of refs) {
  try { await sharp(r.path).resize({ width: 480, height: 480, fit: 'inside' }).webp({ quality: 82 }).toFile(join(REF_OUT, `${slug}.webp`)); }
  catch { continue; }
  arbitres.push({ slug, file: r.name, seasons: [...r.seasons].sort().reverse(), photo: `/billard/arbitres/${slug}.webp` });
}
w('arbitres.json', arbitres);

console.log(`Arbitres: ${arbitres.length}${arbitres.length ? ' — ' + arbitres.map((a) => `${a.file} (${a.seasons.join(', ')})`).join(', ') : ''}`);
console.log(`Cutouts: ${okCut} (roster ${okCut - okExtra} + 2e passe ${okExtra}) · Couleurs: ${Object.keys(colors).length} · Logos: ${okLogo}${okOvr ? ` · Overrides: ${okOvr}` : ''}`);
console.log(`Homonymes ignorés: ${ambig.length}${ambig.length ? ' — ' + ambig.join(', ') : ''}`);
console.log(`Roster sans match résultats (${noMatch.length}): ${noMatch.join(', ') || '—'}`);
console.log(`Roster sans headshot (${noCut.length}): ${noCut.join(', ') || '—'}`);
if (missClub.length) console.log(`⚠ Logos club manquants dans public/billard/clubs/ (${missClub.length}): ${missClub.join(', ')}`);
