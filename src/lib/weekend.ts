// ============================================================
//  « LE WEEK-END LSEI » (C2, 29/11/2026) — résumé AUTOMATIQUE de chaque week-end.
//  Sources (toutes déjà sur le site, mises à jour 2×/jour) :
//   - Billard : finales des 9 compétitions Blackball (results-*.json, import Cuescore) ;
//   - Basket  : scores de Pays de Fougères (calendrier NM1 FFBB + Coupe de France) ;
//   - Vidéos  : chaîne YouTube LSEI — RÉSUMÉS (titre « RÉSUMÉ ») mis en avant, puis
//               matchs en intégral.
//  Rien n'est inventé : sans résultat, pas de ligne ; sans rien du tout, pas de week-end.
//  Un week-end = du vendredi au lundi (résultats) ; vidéos rangées au jour du match
//  (tournoi ou journée lus dans le titre), sinon à leur date de mise en ligne.
// ============================================================
import { getReplays, isResume, type Video } from './youtube';
import { poolCalendar, cdfCalendar, nmClubBy } from '../data/basket';
import { assetExists } from './publicAssets';

/** Premier week-end pris en compte (saison 2026-2027) : évite des centaines de pages d'archives. */
export const WEEKEND_START = '2026-09-01';

const RESULTS = import.meta.glob('../data/billard/results-*.json', { eager: true, import: 'default' }) as Record<string, any>;

// Fichier de résultats → compétition (ordre d'affichage : Masters, Femmes, puis les autres).
const COMPS: { key: string; label: string; root: string }[] = [
  { key: '', label: 'Masters', root: '/billard' },
  { key: 'femmes', label: 'Femmes', root: '/femmes' },
  { key: 'mixte', label: 'Mixte National', root: '/mixte' },
  { key: 'espoir', label: 'Espoir', root: '/espoir' },
  { key: 'junior', label: 'Junior', root: '/junior' },
  { key: 'veteran', label: 'Vétéran', root: '/veteran' },
  { key: 'prestige', label: 'Prestige Vétéran', root: '/prestige' },
  { key: 'para', label: 'Para-billard fauteuil', root: '/para-billard' },
  { key: 'paramv', label: 'Para-billard malvoyants', root: '/para-billard-malvoyants' },
];

export interface WeekendPerson { name: string; href?: string }
export interface WeekendFinal { comp: string; winner: WeekendPerson; runner: WeekendPerson; sW: number; sL: number }
export interface WeekendEvent { title: string; city?: string; finals: WeekendFinal[] }
export interface WeekendGame { home: string; away: string; homeScore: number; awayScore: number; label: string; fougeresWon: boolean; date: string; homeLogo?: string; awayLogo?: string }
export interface Weekend {
  key: string;          // vendredi du week-end, AAAA-MM-JJ (adresse de la page)
  label: string;        // « 21-22 novembre 2026 »
  billard: WeekendEvent[];
  basket: WeekendGame[];
  resumes: Video[];
  matches: Video[];
}

// ---------- outils de dates (UTC, jour civil) ----------
const DAY = 86400000;
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const parse = (s: string) => new Date(`${s.slice(0, 10)}T12:00:00Z`);
/** Vendredi du week-end auquel appartient un jour (ven/sam/dim/lun) ; null en milieu de semaine. */
function fridayOf(day: string, extraDays = 0): string | null {
  const d = parse(day);
  const back = (d.getUTCDay() + 2) % 7;          // ven=0, sam=1, dim=2, lun=3, mar=4…
  return back <= 3 + extraDays ? ymd(new Date(d.getTime() - back * DAY)) : null;
}
/** Saison sportive d'un jour, au format des vidéos : « 2026/2027 » (bascule au 1er août). */
const seasonOfDay = (day: string) => { const d = parse(day), y = d.getUTCFullYear(), s = d.getUTCMonth() >= 7 ? y : y - 1; return `${s}/${s + 1}`; };
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function weekendLabel(fri: string, fromFriday = false): string {
  // 03/12/2026 : « 4-6 décembre » quand il y a du sport le vendredi (match de Fougères), sinon « 5-6 ».
  const s = new Date(parse(fri).getTime() + (fromFriday ? 0 : DAY)), u = new Date(parse(fri).getTime() + 2 * DAY);
  const same = s.getUTCMonth() === u.getUTCMonth();
  return same
    ? `${s.getUTCDate()}-${u.getUTCDate()} ${MONTHS[u.getUTCMonth()]} ${u.getUTCFullYear()}`
    : `${s.getUTCDate()} ${MONTHS[s.getUTCMonth()]} - ${u.getUTCDate()} ${MONTHS[u.getUTCMonth()]} ${u.getUTCFullYear()}`;
}

/** « MICKAEL DE LAS HERAS » → « Mickael De Las Heras » (les noms déjà en casse mixte ne bougent pas). */
export function niceName(n: string): string {
  return (n || '').split(/(\s+|-)/).map((w) => (w.length > 1 && w === w.toUpperCase() && /[A-ZÀ-Ý]/.test(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w)).join('');
}
const tournamentTitle = (t: any): string => {
  const m = String(t?.level || '').match(/^TN(\d+)$/i);
  if (m) return `Tournoi National ${m[1]}`;
  if (t?.kind === 'cdf' || /championnat de france/i.test(t?.name || '')) return 'Championnat de France';
  return String(t?.name || '').replace(/^FFB\s*-\s*Blackball\s*-\s*/i, '').trim();
};

// ---------- billard : une finale par compétition et par tournoi ----------
function billardByWeekend(): Map<string, WeekendEvent[]> {
  const out = new Map<string, WeekendEvent[]>();
  for (const c of COMPS) {
    const re = c.key ? new RegExp(`results-${c.key}-\\d{4}-\\d{4}\\.json$`) : /results-\d{4}-\d{4}\.json$/;
    for (const [path, data] of Object.entries(RESULTS)) {
      if (!re.test(path) || !data?.matches) continue;
      const slug = new Map<number, string>((data.players || []).map((p: any) => [p.id, p.slug]));
      const href = (id: number) => (slug.get(id) ? `${c.root}/joueur/${slug.get(id)}/` : undefined);
      for (const m of data.matches as any[]) {
        if (m.round !== 'Final' || !m.date || m.date < WEEKEND_START || m.sA == null || m.sB == null || m.sA === m.sB) continue;
        const fri = fridayOf(m.date);
        if (!fri) continue;
        const t = (data.tournaments || []).find((x: any) => x.id === m.tid);
        const aWins = m.sA > m.sB;
        const fin: WeekendFinal = {
          comp: c.label,
          winner: { name: niceName(aWins ? m.aName : m.bName), href: href(aWins ? m.aId : m.bId) },
          runner: { name: niceName(aWins ? m.bName : m.aName), href: href(aWins ? m.bId : m.aId) },
          sW: Math.max(m.sA, m.sB), sL: Math.min(m.sA, m.sB),
        };
        const title = tournamentTitle(t), city = t?.city;
        const list = out.get(fri) ?? [];
        let ev = list.find((e) => e.title === title && e.city === city);
        if (!ev) { ev = { title, city, finals: [] }; list.push(ev); }
        ev.finals.push(fin);
        out.set(fri, list);
      }
    }
  }
  // Ordre des finales = ordre des compétitions (Masters, Femmes, …)
  for (const list of out.values()) for (const ev of list) ev.finals.sort((a, b) => COMPS.findIndex((c) => c.label === a.comp) - COMPS.findIndex((c) => c.label === b.comp));
  return out;
}

// ---------- basket : les matchs de Pays de Fougères ----------
function basketByWeekend(): Map<string, WeekendGame[]> {
  const out = new Map<string, WeekendGame[]>();
  const games = [
    ...poolCalendar().filter((m) => m.homeSlug === 'fougeres' || m.awaySlug === 'fougeres').map((m) => ({ ...m, lab: m.journee ? `NM1 · Journée ${m.journee}` : 'NM1' })),
    ...cdfCalendar.map((m) => ({ ...m, lab: `Coupe de France${m.compLabel ? ` · ${m.compLabel}` : ''}` })),
  ];
  for (const m of games) {
    if (m.homeScore == null || m.awayScore == null || m.date < WEEKEND_START) continue;
    // 03/12/2026 : un match du mardi ou du mercredi (ex. Fougères – Angers, mardi 15/12) est
    // rattaché au week-end qui le précède, avec son jour dans l'intitulé.
    const fri = fridayOf(m.date, 2);
    if (!fri) continue;
    const back = Math.round((parse(m.date).getTime() - parse(fri).getTime()) / DAY);
    const midweek = back >= 4 ? ` · ${DAYS[parse(m.date).getUTCDay()]} ${parse(m.date).getUTCDate()}` : '';
    const homeF = m.homeSlug === 'fougeres';
    const logo = (sl: string) => { const l = nmClubBy(sl)?.logo; return l && assetExists(l) ? l : undefined; };
    const g: WeekendGame = {
      home: nmClubBy(m.homeSlug)?.name ?? m.homeSlug, away: nmClubBy(m.awaySlug)?.name ?? m.awaySlug,
      homeScore: m.homeScore, awayScore: m.awayScore, label: m.lab + midweek,
      fougeresWon: homeF ? m.homeScore > m.awayScore : m.awayScore > m.homeScore,
      date: m.date.slice(0, 10), homeLogo: logo(m.homeSlug), awayLogo: logo(m.awaySlug),
    };
    out.set(fri, [...(out.get(fri) ?? []), g]);
  }
  return out;
}

// ---------- vidéos : rangées au jour du MATCH, pas de la mise en ligne ----------
// 15/12/2026 : la finale Lambert – Ballon (TN2, Albi, 22/11) s'affichait dans le week-end du 11-13/12
// parce que son résumé avait été publié le 15/12. Titre lisible (« BLACKBALL MASTERS … TN2 »,
// « Pays de Fougères … Journée 14 ») → date du tournoi ou de la journée ; sinon date de mise en ligne.
function eventDayFinder(): (v: Video) => string | null {
  const tn = new Map<string, string>();            // « Masters|2026/2027|TN2 » → jour du tournoi
  for (const c of COMPS) {
    const re = new RegExp(`results-${c.key ? `${c.key}-` : ''}(\\d{4})-(\\d{4})\\.json$`);
    for (const [path, data] of Object.entries(RESULTS)) {
      const s = path.match(re);
      if (!s) continue;
      for (const x of (data?.tournaments ?? []) as any[]) {
        const lv = String(x?.level || '').toUpperCase();
        if (/^TN\d+$/.test(lv) && x.date) tn.set(`${c.label}|${s[1]}/${s[2]}|${lv}`, String(x.date).slice(0, 10));
      }
    }
  }
  const nm1 = new Map<number, string>();           // journée NM1 de Fougères (saison en cours) → jour du match
  for (const m of poolCalendar()) {
    if (m.journee && (m.homeSlug === 'fougeres' || m.awaySlug === 'fougeres')) nm1.set(m.journee, m.date.slice(0, 10));
  }
  return (v) => {
    const title = v.title || '';
    if (v.discipline === 'billard') {
      const n = title.match(/\bTN\s*(\d+)\b/i)?.[1];
      return (n && v.category && v.season && tn.get(`${v.category}|${v.season}|TN${n}`)) || null;
    }
    if (v.discipline === 'basket' && /foug[èe]res/i.test(title) && /\bNM1\b/i.test(title)) {
      const day = nm1.get(Number(title.match(/journ[ée]e\s*(\d+)/i)?.[1]));
      return day && v.season === seasonOfDay(day) ? day : null;
    }
    return null;
  };
}

// ---------- tous les week-ends (le plus récent d'abord) ----------
let _cache: Promise<Weekend[]> | null = null;
export function getWeekends(): Promise<Weekend[]> {
  return (_cache ??= (async () => {
    const bil = billardByWeekend(), bsk = basketByWeekend();
    const vids = new Map<string, Video[]>();
    const eventDay = eventDayFinder();
    for (const v of await getReplays()) {
      if (!v.date || v.date.slice(0, 10) < WEEKEND_START) continue;
      const day = eventDay(v);
      // jour du match s'il est connu, sinon mise en ligne (jusqu'au mercredi : match du mardi compris)
      const fri = (day && fridayOf(day, 2)) || fridayOf(v.date.slice(0, 10), 2);
      // Archives mises en ligne ce week-end-là (autre saison dans le titre/playlist) : ce ne sont
      // pas des matchs du week-end → exclues (ex. 41 vidéos d'archives le 5-6 septembre 2026).
      if (fri && v.season && v.season !== seasonOfDay(fri)) continue;
      if (fri) vids.set(fri, [...(vids.get(fri) ?? []), v]);
    }
    const keys = new Set([...bil.keys(), ...bsk.keys(), ...vids.keys()]);
    const today = ymd(new Date());
    return [...keys]
      .filter((k) => k <= today)
      .sort((a, b) => (a < b ? 1 : -1))
      .map((k) => {
        const v = (vids.get(k) ?? []).sort((a, b) => (a.date! < b.date! ? 1 : -1));
        const bsk_ = bsk.get(k) ?? [];
        const friday = bsk_.some((g) => g.date === k) || v.some((x) => x.date!.slice(0, 10) === k);
        return {
          key: k, label: weekendLabel(k, friday),
          billard: bil.get(k) ?? [], basket: bsk.get(k) ?? [],
          resumes: v.filter((x) => isResume(x)), matches: v.filter((x) => !isResume(x)),
        };
      });
  })());
}

/** Week-end à mettre en avant sur l'accueil : le dernier qui a des résultats ou des vidéos.
 *  03/12/2026 : il reste affiché jusqu'à ce que le week-end suivant ait du contenu (21 jours au plus,
 *  avant : 14) — sinon le bloc disparaissait le vendredi soir, pendant le direct du week-end. */
export async function currentWeekend(): Promise<Weekend | null> {
  const [w] = await getWeekends();
  if (!w) return null;
  return Date.now() - parse(w.key).getTime() < 21 * DAY ? w : null;
}

// ---------- lien résumé ↔ match en intégral (même match) ----------
/** Clé d'un match tirée du titre YouTube : discipline + tournoi/journée + phase + affiche. */
export function matchKey(v: { discipline: string; title: string }): string | null {
  const t = (v.title || '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, '').toLowerCase();
  const parts = t.split('|').map((x) => x.trim()).filter(Boolean);
  const aff = parts.find((p) => /\bvs\.?\b/.test(p));
  if (!aff) return null;
  const tn = t.match(/\btn\s*(\d+)/)?.[1] ?? '';
  const j = t.match(/journ[ée]e\s*(\d+)/)?.[1] ?? '';
  const ph = (t.match(/1\/\d+\s*finale|(?<!\/\d\s?)\bfinale\b|poules?/)?.[0] ?? '').replace(/\s+/g, '');
  return [v.discipline, tn && `tn${tn}`, j && `j${j}`, ph, aff.replace(/[^a-z0-9àâäéèêëîïôöùûüç]+/g, ' ').trim()].join('|');
}
// Index calculé UNE fois par build (sinon 1 300+ pages replay reliraient toute la liste).
let _twins: Promise<{ res: Map<string, Video>; full: Map<string, Video> }> | null = null;
function twinIndex() {
  return (_twins ??= (async () => {
    const res = new Map<string, Video>(), full = new Map<string, Video>();
    for (const x of await getReplays()) {
      const k = matchKey(x);
      if (!k) continue;
      const m = isResume(x) ? res : full;
      if (!m.has(k)) m.set(k, x);
    }
    return { res, full };
  })());
}
/** Pour un match en intégral : son résumé (s'il existe) ; pour un résumé : le match complet. */
export async function counterpartOf(v: Video): Promise<Video | null> {
  const k = matchKey(v);
  if (!k) return null;
  const { res, full } = await twinIndex();
  const t = (isResume(v) ? full : res).get(k);
  return t && t.id !== v.id ? t : null;
}
