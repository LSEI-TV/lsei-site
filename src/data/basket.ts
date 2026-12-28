// ============================================================
//  BASKET — championnat NM1 + mini-sites clubs (« site dans le site »).
//  Données RÉELLES saison 2026-2027, Poule B (source : nm1.ffbb.com).
//  Le championnat débute le 18/09/2026 → pas encore de scores ni de stats.
//  Ajouter un club = une entrée dans `nmClubs` + (option) un roster dans `rosters`.
// ============================================================

// Classement OFFICIEL récupéré depuis nm1.ffbb.com par scripts/fetch-basket-standings.mjs
// (rafraîchi en CI, commité). S'il existe, il prime sur le calcul par calendrier.
import standingsCache from './cache/basket-standings.json';
import calendarCache from './cache/basket-calendar.json';
import { readdirSync } from 'node:fs';
import { logoPalette } from '../lib/logoPalette.mjs';

/** false = données réelles (plus de bandeau « exemple »). */
export const SAMPLE = false;

export const NM1_LABEL = 'Nationale Masculine 1';
export const NM1_POOL = 'Poule B';
export const SEASON = '2026-2027';
export const SEASON_START = '18 septembre 2026';

export interface NmClub {
  slug: string;
  name: string;
  short: string;      // sigle court affiché dans le calendrier/classement
  city: string;
  logo?: string;      // /partenaires/… ou /clubs/<slug>/logo.webp ; sinon pastille initiales
  color: string;      // couleur d'accent — REMPLACÉE automatiquement par celle du logo (voir plus bas) ;
                      // la valeur saisie ici ne sert que de repli si le logo manque
  color2?: string;    // 2e couleur du logo (dégradés, bandeaux) — automatique
  hasSite?: boolean;  // true = mini-site club disponible (clic actif)
  official?: string;  // nom officiel du club (« Vendée Challans Basket ») — titres et référencement des pages clubs
}

// Poule B 2026-2027 (14 équipes). Fougères = club pilote (mini-site).
// Chaque logo est attendu dans public/basket/<slug>/logo.webp ; tant qu'il est
// absent, une pastille à initiales s'affiche (les pages vérifient via assetExists).
// Les couleurs sont indicatives (repli d'accent en l'absence de charte).
export const nmClubs: NmClub[] = [
  { slug: 'fougeres',    official: "Pays de Fougères Basket", name: 'Pays de Fougères',     short: 'FOU',  city: 'Fougères',            logo: '/basket/fougeres/logo.webp',    color: '#2E6BE6', hasSite: true },
  { slug: 'angers',      official: "Étoile Angers Basket", name: 'Angers',                short: 'ANG',  city: 'Angers',             logo: '/basket/angers/logo.webp',      color: '#2B2F36' },
  { slug: 'bordeaux',    official: "JSA Bordeaux Métropole Basket", name: 'Bordeaux',              short: 'BOR',  city: 'Bordeaux',           logo: '/basket/bordeaux/logo.webp',    color: '#7B1E28' },
  { slug: 'challans',    official: "Vendée Challans Basket", name: 'Challans',              short: 'CHA',  city: 'Challans',           logo: '/basket/challans/logo.webp',    color: '#D33A2C' },
  { slug: 'chartres',    official: "C'Chartres Basket Masculin", name: 'Chartres',              short: 'CHT',  city: 'Chartres',           logo: '/basket/chartres/logo.webp',    color: '#178A3A' },
  { slug: 'laval',       official: "US Laval Basket", name: 'Laval',                 short: 'LAV',  city: 'Laval',              logo: '/basket/laval/logo.webp',       color: '#0E8C8C' },
  { slug: 'lorient',     official: "CEP Lorient Breizh Basket", name: 'Lorient',               short: 'LOR',  city: 'Lorient',            logo: '/basket/lorient/logo.webp',     color: '#F28C00' },
  { slug: 'rennes',      official: "Union Rennes Basket 35", name: 'Rennes',                short: 'REN',  city: 'Rennes',             logo: '/basket/rennes/logo.webp',      color: '#E4002B' },
  { slug: 'sables',      official: "Les Sables Vendée Basket", name: "Les Sables d'Olonne",   short: 'SAB',  city: "Les Sables-d'Olonne", logo: '/basket/sables/logo.webp',      color: '#12A150' },
  { slug: 'tarbes',      official: "Union Tarbes-Lourdes Pyrénées Basket", name: 'Tarbes Lourdes',        short: 'TAR',  city: 'Tarbes',             logo: '/basket/tarbes/logo.webp',      color: '#7A2FA0' },
  { slug: 'toulouse',    official: "Toulouse Basketball Club", name: 'Toulouse',              short: 'TOU',  city: 'Toulouse',           logo: '/basket/toulouse/logo.webp',    color: '#6A0DAD' },
  { slug: 'tours',       official: "Tours Métropole Basket", name: 'Tours',                 short: 'TRS',  city: 'Tours',              logo: '/basket/tours/logo.webp',       color: '#14539A' },
  { slug: 'vitre',       official: "Aurore Vitré Basket Bretagne", name: 'Vitré',                 short: 'VIT',  city: 'Vitré',              logo: '/basket/vitre/logo.webp',       color: '#E4A400' },
];

// Couleurs des clubs tirées AUTOMATIQUEMENT de leur logo, à chaque construction du site :
// nouveau club ou nouveau logo (saison suivante) → les couleurs suivent sans rien saisir.
for (const c of nmClubs) {
  const pal = c.logo ? await logoPalette(c.logo) : null;
  if (pal) { c.color = pal.color; c.color2 = pal.color2; }
}

export const nmClubBy = (slug: string) => nmClubs.find((c) => c.slug === slug);

export interface NmMatch {
  date: string;          // ISO (date seule — l'horaire exact n'est pas toujours connu)
  round?: number;        // n° de journée
  homeSlug: string;
  awaySlug: string;
  homeScore?: number;    // rempli quand le match est joué
  awayScore?: number;
  venue?: string;
}

// Calendrier RÉEL de Pays de Fougères — Poule B 2026-2027 (source nm1.ffbb.com).
// @ = extérieur, vs = domicile. Scores à compléter au fil de la saison.
export const nm1Calendar: NmMatch[] = [
  { date: '2026-09-18', round: 1,  homeSlug: 'challans',    awaySlug: 'fougeres' },
  { date: '2026-09-25', round: 2,  homeSlug: 'fougeres',    awaySlug: 'sables', homeScore: 66, awayScore: 61 },
  { date: '2026-09-29', round: 3,  homeSlug: 'angers',      awaySlug: 'fougeres' },
  { date: '2026-10-02', round: 4,  homeSlug: 'fougeres',    awaySlug: 'tarbes' },
  { date: '2026-10-09', round: 5,  homeSlug: 'lorient',     awaySlug: 'fougeres' },
  { date: '2026-10-20', round: 7,  homeSlug: 'vitre',       awaySlug: 'fougeres' },
  { date: '2026-10-23', round: 8,  homeSlug: 'fougeres',    awaySlug: 'rennes' },
  { date: '2026-10-30', round: 9,  homeSlug: 'toulouse',    awaySlug: 'fougeres' },
  { date: '2026-11-06', round: 10, homeSlug: 'fougeres',    awaySlug: 'bordeaux' },
  { date: '2026-11-11', round: 11, homeSlug: 'laval',       awaySlug: 'fougeres' },
  { date: '2026-11-17', round: 12, homeSlug: 'fougeres',    awaySlug: 'tours' },
  { date: '2026-11-20', round: 13, homeSlug: 'fougeres',    awaySlug: 'chartres' },
  { date: '2026-12-04', round: 14, homeSlug: 'fougeres',    awaySlug: 'challans' },
  { date: '2026-12-11', round: 15, homeSlug: 'sables',      awaySlug: 'fougeres' },
  { date: '2026-12-15', round: 16, homeSlug: 'fougeres',    awaySlug: 'angers' },
  { date: '2026-12-18', round: 17, homeSlug: 'tarbes',      awaySlug: 'fougeres' },
  { date: '2027-01-08', round: 18, homeSlug: 'fougeres',    awaySlug: 'lorient' },
  { date: '2027-01-19', round: 20, homeSlug: 'fougeres',    awaySlug: 'vitre' },
  { date: '2027-01-22', round: 21, homeSlug: 'rennes',      awaySlug: 'fougeres' },
  { date: '2027-01-29', round: 22, homeSlug: 'fougeres',    awaySlug: 'toulouse' },
  { date: '2027-02-05', round: 23, homeSlug: 'bordeaux',    awaySlug: 'fougeres' },
  { date: '2027-02-12', round: 24, homeSlug: 'fougeres',    awaySlug: 'laval' },
  { date: '2027-02-16', round: 25, homeSlug: 'tours',       awaySlug: 'fougeres' },
  { date: '2027-02-19', round: 26, homeSlug: 'chartres',    awaySlug: 'fougeres' },
];

export interface Player {
  number?: number;       // dossard (non communiqué par la FFBB pour l'instant)
  name: string;
  pos: string;           // Meneur, Arrière, Ailier, Ailier fort, Pivot
  height?: string;       // « 1,98 m »
  birth?: number;        // année de naissance
  nat?: string;          // « FRA »
  photo?: string;        // /clubs/<slug>/joueurs/<x>.webp ; sinon initiales
  stats?: { g: number; pts: number; reb: number; ast: number }; // moyennes NM1 (dès le 1er match)
}

// Effectif RÉEL de Pays de Fougères 2026-2027 (source nm1.ffbb.com).
// Postes FFBB : 1 Meneur · 2 Arrière · 3 Ailier · 4 Ailier fort · 5 Pivot.
// Pas de dossards ni de stats NM1 tant que le championnat n'a pas commencé.
export const rosters: Record<string, Player[]> = {
  fougeres: [
    { name: 'Kevin Bichard',          pos: 'Ailier fort', height: '1,95 m', birth: 1986 },
    { name: 'Daouda Conde',           pos: 'Pivot',       height: '2,04 m', birth: 1992 },
    { name: 'Romain Dardaine',        pos: 'Ailier fort', height: '2,00 m', birth: 1988 },
    { name: 'Yanis Harrath',          pos: 'Meneur',      height: '1,78 m', birth: 1998 },
    { name: 'Calvin Jubenot',         pos: 'Ailier fort', height: '1,98 m', birth: 1986 },
    { name: 'Malcolm Laubouet',       pos: 'Espoir',      height: '1,75 m', birth: 2006 },
    { name: 'Mael Lebrun',            pos: 'Ailier',      height: '1,95 m', birth: 1991 },
    { name: 'Victor Mopsus',          pos: 'Meneur',      height: '1,75 m', birth: 1999 },
    { name: 'Clement Poncet-Leberre', pos: 'Arrière',     height: '1,85 m', birth: 1995 },
    { name: 'Ansumana Tawredu',       pos: 'Ailier fort', height: '2,00 m', birth: 2003 },
  ],
};

// ------------------------------------------------------------
//  PHOTOS JOUEURS — rangées dans public/basket/<slug>/, nommées d'après la FFBB :
//    « <dossard>-<Prenom_Nom>-<poste>.png »  (poste : 1 Meneur · 2 Arrière ·
//    3 Ailier · 4 Ailier fort · 5 Pivot ; « 1_2 » = double poste).
//    « staff-<Prenom_Nom>-<role>.jpg » pour le staff, « logo.* » pour le club.
//  On lit le dossier AU BUILD : le dossard/nom/poste vient du nom de fichier.
//  → Fougères : photos fusionnées dans le roster manuel (par nom).
//  → Autres clubs : roster construit automatiquement depuis les fichiers.
// ------------------------------------------------------------
const POS_LABEL: Record<string, string> = { '1': 'Meneur', '2': 'Arrière', '3': 'Ailier', '4': 'Ailier fort', '5': 'Pivot' };
const _nn = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

interface TeamPhoto { number?: number; name: string; posCode?: string; file: string }
function teamPhotos(slug: string): TeamPhoto[] {
  let files: string[] = [];
  try { files = readdirSync(`public/basket/${slug}`); } catch { return []; }
  const out: TeamPhoto[] = [];
  for (const f of files) {
    if (!/\.(png|jpe?g|webp)$/i.test(f)) continue;
    if (/^logo/i.test(f) || /^staff-/i.test(f)) continue;
    const base = f.replace(/\.[^.]+$/, '');
    const m = base.match(/^(\d+)-(.+?)(?:-(\d(?:_\d)*))?$/);
    if (!m) continue;
    out.push({ number: Number(m[1]), name: m[2].replace(/_/g, ' ').trim(), posCode: m[3], file: `/basket/${slug}/${f}` });
  }
  return out;
}
const posFromCode = (code?: string) =>
  code ? code.split('_').map((c) => POS_LABEL[c] || '').filter(Boolean).join(' / ') : '';

export const rosterOf = (slug: string): Player[] => {
  const photos = teamPhotos(slug);
  const manual = rosters[slug];
  if (manual) {
    // Roster manuel (postes/tailles saisis) enrichi de la photo par correspondance de nom.
    const byName = new Map(photos.map((p) => [_nn(p.name), p]));
    return manual.map((p) => {
      const ph = byName.get(_nn(p.name));
      return ph ? { ...p, number: p.number ?? ph.number, photo: ph.file } : p;
    });
  }
  if (photos.length) {
    // Pas de roster manuel → on le construit depuis les fichiers (dossard, nom, poste, photo).
    return photos
      .sort((a, b) => (a.number ?? 99) - (b.number ?? 99))
      .map((p) => ({ number: p.number, name: p.name, pos: posFromCode(p.posCode), photo: p.file }));
  }
  return [];
};

// Un club a un mini-site (/clubs/<slug>) s'il est marqué hasSite OU s'il a un
// effectif (photos dans public/basket/<slug>/). → auto pour toute équipe importée.
export const clubHasSite = (slug: string): boolean => {
  const c = nmClubBy(slug);
  return !!c && (c.hasSite === true || rosterOf(slug).length > 0);
};

// STAFF — photos « staff-<Prenom_Nom>-<role>.jpg » dans public/basket/<slug>/.
export interface StaffMember { name: string; role: string; photo: string }
const ROLE_LABEL: Record<string, string> = {
  entraineur: 'Entraîneur',
  entraineur_assistant: 'Entraîneur assistant',
  entraineur_adjoint: 'Entraîneur adjoint',
  assistant: 'Assistant',
  manager: 'Manager',
  manager_general: 'Manager général',
  president: 'Président',
  preparateur_physique: 'Préparateur physique',
  kine: 'Kiné',
  medecin: 'Médecin',
};
export const staffOf = (slug: string): StaffMember[] => {
  let files: string[] = [];
  try { files = readdirSync(`public/basket/${slug}`); } catch { return []; }
  const out: StaffMember[] = [];
  for (const f of files) {
    if (!/^staff-/i.test(f) || !/\.(png|jpe?g|webp)$/i.test(f)) continue;
    const base = f.replace(/\.[^.]+$/, '').replace(/^staff-/i, '');
    const m = base.match(/^(.+?)-(.+)$/);
    if (!m) continue;
    const name = m[1].replace(/_/g, ' ').trim();
    const key = m[2].toLowerCase();
    const role = ROLE_LABEL[key] || m[2].replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    out.push({ name, role, photo: `/basket/${slug}/${f}` });
  }
  // Entraîneur principal d'abord, puis les autres par nom.
  return out.sort((a, b) => (a.role === 'Entraîneur' ? 0 : 1) - (b.role === 'Entraîneur' ? 0 : 1) || a.name.localeCompare(b.name, 'fr'));
};

// Classement OFFICIEL (FFBB) issu du cache, s'il est présent et non vide.
// Même forme que le classement calculé + un `rank` officiel (gère les départages FFBB).
interface StandRow { slug: string; w: number; l: number; pf: number; pa: number; played: number; pts: number; diff: number; rank: number }
function officialStandings(): StandRow[] {
  const rows = ((standingsCache as any)?.rows ?? []) as Array<Record<string, number & string>>;
  return rows
    .filter((r: any) => nmClubBy(r.slug))
    .map((r: any) => ({ slug: r.slug, w: r.w, l: r.l, pf: r.pf, pa: r.pa, played: r.played, pts: r.pts, diff: r.diff, rank: r.rank }))
    .sort((a, b) => a.rank - b.rank);
}

/** Horodatage ISO du dernier rafraîchissement du classement officiel (ou null). */
export const standingsUpdated: string | null = (standingsCache as any)?.updated ?? null;
/** true si le classement affiché provient de la source officielle FFBB. */
export const standingsIsOfficial: boolean = officialStandings().length > 0;

// Classement : OFFICIEL (FFBB) en priorité, sinon dérivé des matchs saisis au
// calendrier (V=2 pts, D=1 pt) en repli.
export function nm1Standings() {
  const official = officialStandings();
  if (official.length) return official;
  const t: Record<string, { slug: string; w: number; l: number; pf: number; pa: number; played: number }> = {};
  for (const c of nmClubs) t[c.slug] = { slug: c.slug, w: 0, l: 0, pf: 0, pa: 0, played: 0 };
  for (const m of nm1Calendar) {
    if (m.homeScore == null || m.awayScore == null) continue;
    const h = t[m.homeSlug], a = t[m.awaySlug];
    if (!h || !a) continue;
    h.played++; a.played++; h.pf += m.homeScore; h.pa += m.awayScore; a.pf += m.awayScore; a.pa += m.homeScore;
    if (m.homeScore > m.awayScore) { h.w++; a.l++; } else { a.w++; h.l++; }
  }
  return Object.values(t)
    .map((r) => ({ ...r, pts: r.w * 2 + r.l, diff: r.pf - r.pa }))
    .sort((a, b) => b.pts - a.pts || b.diff - a.diff || b.pf - a.pf);
}

/** true dès qu'au moins un match a été joué (classement officiel OU score saisi au calendrier). */
export const seasonStarted = () =>
  officialStandings().some((r) => r.played > 0) ||
  nm1Calendar.some((m) => m.homeScore != null && m.awayScore != null);

// ------------------------------------------------------------
//  CALENDRIER OFFICIEL de la Poule B (fixtures récupérées de nm1.ffbb.com par
//  scripts/fetch-basket-calendar.mjs, rafraîchi en CI). La FFBB fait foi.
//  Les scores ne sont pas récupérables (JS) → overlay MANUEL par affiche,
//  clé « home_away » (survit aux changements de dates FFBB).
// ------------------------------------------------------------
export interface PoolMatch { date: string; homeSlug: string; awaySlug: string; homeScore?: number; awayScore?: number; round?: number; journee?: number; comp?: 'nm1' | 'cdf'; compLabel?: string; video?: string }

// ------------------------------------------------------------
//  COUPE DE FRANCE (coupedefrance.ffbb.com) — matchs de Pays de Fougères.
//  Compétition à élimination directe, hors Poule B : saisie MANUELLE (le site CDF
//  n'est pas scrapé, et une coupe à élimination n'a pas de calendrier figé). Ces
//  matchs s'ajoutent au calendrier affiché mais N'ENTRENT PAS dans le classement NM1.
//  Fougères : vainqueur de Laval (1er tour, diffusé sur LSEI), puis éliminé à Rennes.
//  Source : coupedefrance.ffbb.com/masculin/calendrier.
// ------------------------------------------------------------
export const cdfCalendar: PoolMatch[] = [
  { date: '2026-09-15', homeSlug: 'fougeres', awaySlug: 'laval',    homeScore: 93, awayScore: 77, comp: 'cdf', compLabel: '1er tour', video: 'GVS7ttsri0k' },
  { date: '2026-10-06', homeSlug: 'rennes',   awaySlug: 'fougeres', homeScore: 79, awayScore: 70, comp: 'cdf', compLabel: '2e tour' },
];

// Pour saisir un score : ajouter 'homeSlug_awaySlug': [scoreDom, scoreExt].
// La clé suit le sens de l'affiche FFBB (équipe à domicile en 1er).
const MANUAL_SCORES: Record<string, [number, number]> = {};

/** Horodatage ISO du dernier rafraîchissement du calendrier (ou null). */
export const calendarUpdated: string | null = (calendarCache as any)?.updated ?? null;

// La FFBB range un match DÉPLACÉ sous la journée qui le précède sur sa page : une équipe joue alors
// « deux fois » dans la même journée. On retire de la journée le match le plus éloigné de sa date
// habituelle et on le remet dans la journée où aucune de ses deux équipes n'apparaît.
function fixRounds(list: PoolMatch[]): PoolMatch[] {
  const rounds = new Map<number, PoolMatch[]>();
  for (const m of list) if (m.round != null) (rounds.get(m.round) ?? rounds.set(m.round, []).get(m.round)!).push(m);
  const t = (d: string) => Date.parse(`${d}T12:00:00Z`);
  const mainDate = new Map<number, number>();
  for (const [r, ms] of rounds) {
    const n: Record<string, number> = {};
    for (const m of ms) n[m.date] = (n[m.date] ?? 0) + 1;
    mainDate.set(r, t(Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b))[0]));
  }
  const teams = (m: PoolMatch) => [m.homeSlug, m.awaySlug];
  const busy = (r: number, m: PoolMatch) => rounds.get(r)!.some((x) => x !== m && teams(x).some((s) => teams(m).includes(s)));
  const moved: PoolMatch[] = [];
  for (const [r, ms] of rounds) {
    const far = [...ms].sort((a, b) => Math.abs(t(b.date) - mainDate.get(r)!) - Math.abs(t(a.date) - mainDate.get(r)!));
    for (const m of far) if (busy(r, m)) { ms.splice(ms.indexOf(m), 1); moved.push(m); }
  }
  for (const m of moved) {
    // La journée libre la plus proche (un match peut être reporté ou avancé) ; sinon on garde
    // l'étiquette FFBB.
    const free = [...rounds.keys()]
      .filter((r) => !busy(r, m))
      .sort((a, b) => Math.abs(mainDate.get(a)! - t(m.date)) - Math.abs(mainDate.get(b)! - t(m.date)));
    if (free.length) { m.round = m.journee = free[0]; rounds.get(free[0])!.push(m); }
  }
  return list;
}

/** Tout le calendrier de la Poule B (matchs entre 2 clubs du site), trié par date. */
export function poolCalendar(): PoolMatch[] {
  const raw = ((calendarCache as any)?.matches ?? []) as { date: string; homeSlug: string; awaySlug: string; homeScore?: number; awayScore?: number; journee?: number }[];
  const list = raw
    .filter((m) => nmClubBy(m.homeSlug) && nmClubBy(m.awaySlug))
    .map((m) => {
      // Priorité : score saisi à la main (correction) > score récupéré sur nm1.ffbb.com.
      const man = MANUAL_SCORES[`${m.homeSlug}_${m.awaySlug}`];
      const homeScore = man ? man[0] : m.homeScore;
      const awayScore = man ? man[1] : m.awayScore;
      // round = n° de journée officiel FFBB (fiable même pour les matchs reportés).
      const base: PoolMatch = { date: m.date, homeSlug: m.homeSlug, awaySlug: m.awaySlug, journee: m.journee, round: m.journee };
      if (homeScore != null && awayScore != null) { base.homeScore = homeScore; base.awayScore = awayScore; }
      return base;
    })
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return fixRounds(list);
}

/** Calendrier d'un club (ses matchs), avec le n° de journée officiel FFBB. */
export function clubCalendar(slug: string): PoolMatch[] {
  return poolCalendar()
    .filter((m) => m.homeSlug === slug || m.awaySlug === slug);
}

// ------------------------------------------------------------
//  LIEN CALENDRIER ↔ REPLAYS LSEI  (le différenciateur « web TV »)
//  On relie chaque match à sa vidéo LSEI automatiquement, en lisant le
//  titre YouTube. LSEI titre ses matchs de 2 façons, toutes deux gérées :
//    « 🏀 BASKETBALL NM1 26/27 | 18/09/2026 | Pays de Fougères Basket vs Challans »
//    « 🏀 JOURNEE 1 - 26/27 : Pays de Fougères Basket vs Challans »
//  → dès qu'un replay est mis en ligne avec ce format, le bouton « Revoir »
//    apparaît tout seul sur la bonne journée. Rien à saisir à la main.
// ------------------------------------------------------------
export interface ReplaySrc { id: string; title: string; season?: string }

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const seasonYY = SEASON.slice(2, 4) + '/' + SEASON.slice(7, 9); // '2026-2027' → '26/27'

function roundFromTitle(title: string): number | null {
  // 1) numéro de journée explicite : « JOURNEE 12 »
  const j = title.match(/journ[eé]+\s*(\d+)/i);
  if (j) return Number(j[1]);
  // 2) sinon, date JJ/MM/AAAA → on retrouve la journée par la date du calendrier
  const d = title.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (d) {
    const iso = `${d[3]}-${d[2]}-${d[1]}`;
    return nm1Calendar.find((m) => m.date === iso)?.round ?? null;
  }
  return null;
}

/** Associe chaque journée (round) à l'id de son replay LSEI, pour la saison en cours. */
// Un résumé/highlights ne doit PAS voler le bouton « Revoir » au match complet.
const isResume = (t: string) => /\br[ée]sum[ée]\b|\bhighlights?\b/i.test(t || '');

export function fougeresReplayMap(videos: ReplaySrc[]): Record<number, string> {
  const out: Record<number, string> = {};
  // Passe 1 : les MATCHS COMPLETS (hors résumés) alimentent « Revoir » en priorité.
  // Passe 2 : les résumés, seulement pour les journées sans match complet disponible.
  for (const resumePass of [false, true]) {
    for (const v of videos) {
      const t = v.title || '';
      if (!strip(t).includes('fougeres')) continue;
      if (isResume(t) !== resumePass) continue;   // passe 1 : complets ; passe 2 : résumés
      const seasonOk = t.includes(seasonYY) || (v.season && v.season.replace('/', '-') === SEASON);
      if (!seasonOk) continue;
      const round = roundFromTitle(t);
      if (round == null || round in out) continue;
      out[round] = v.id;
    }
  }
  return out;
}

export const youtubeWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

// ------------------------------------------------------------
//  FICHES JOUEURS DE BASKET (/basket/joueur/<slug>/) — ajoutées le 06/12/2026.
//  Une fiche par joueur des effectifs connus (photo dans public/basket/<club>/).
//  Le slug vient du nom ; en cas d'homonymes dans deux clubs, on ajoute le club.
// ------------------------------------------------------------
export interface NmPlayerRef { slug: string; clubSlug: string; player: Player }
const slugify = (s: string) => _nn(s).replace(/\s+/g, '-');
let _playersCache: NmPlayerRef[] | null = null;
export function allNmPlayers(): NmPlayerRef[] {
  if (_playersCache) return _playersCache;
  const raw = nmClubs.flatMap((c) => rosterOf(c.slug).map((player) => ({ clubSlug: c.slug, player, base: slugify(player.name) })));
  const count: Record<string, number> = {};
  for (const r of raw) count[r.base] = (count[r.base] ?? 0) + 1;
  _playersCache = raw
    .filter((r) => r.base)
    .map((r) => ({ slug: count[r.base] > 1 ? `${r.base}-${r.clubSlug}` : r.base, clubSlug: r.clubSlug, player: r.player }));
  return _playersCache;
}
export const nmPlayerHref = (clubSlug: string, name: string): string | null => {
  const hit = allNmPlayers().find((p) => p.clubSlug === clubSlug && p.player.name === name);
  return hit ? `/basket/joueur/${hit.slug}/` : null;
};
