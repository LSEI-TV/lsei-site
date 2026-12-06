// ============================================================
//  Registre des SAISONS du Blackball Master.
//  Chaque saison a un calendrier ; si elle a été jouée, ses résultats
//  (classement, joueurs, matchs — depuis Cuescore).
//  → Socle des archives et de « l'histoire du billard ».
//  Pour AJOUTER une saison : générer son fichier results-XXXX-XXXX.json
//  (script depuis le lien de classement Cuescore) puis l'ajouter ci-dessous.
// ============================================================
import r2627 from './results-2026-2027.json';
import r2526 from './results-2025-2026.json';
import r2425 from './results-2024-2025.json';
import r2324 from './results-2023-2024.json';
import r2223 from './results-2022-2023.json';
import r2122 from './results-2021-2022.json';
import r1920 from './results-2019-2020.json';
import r1819 from './results-2018-2019.json';
import r1718 from './results-2017-2018.json';
import r1617 from './results-2016-2017.json';
import r1516 from './results-2015-2016.json';

export interface SeasonEvent {
  short: string; name: string; date: string; place: string;
  kind: 'tn' | 'coupe' | 'mondial' | 'france';
  winner?: { id: number; name: string };
  /** identifiant court stable pour retrouver l'affiche (sinon dérivé de `short`). */
  slug?: string;
  /** affiche du tournoi (repli auto : /billard/affiches/<saison>/<slug>.webp). */
  poster?: string;
  /** date de début ISO (AAAA-MM-JJ) — pour le compte à rebours « prochain rendez-vous ». */
  start?: string;
}
export interface ResultsData {
  competition: string; season: string;
  tournaments: any[]; players: any[]; matches: any[];
}
/** Un joueur engagé (permanent) sur une saison à venir — avant tout résultat.
 *  `country` : code ISO-3 (FRA, MAR, DZA…). Le lien vers la fiche est résolu à
 *  l'affichage par correspondance de nom avec les saisons déjà jouées. */
export interface RosterEntry { name: string; country: string }
export interface Season {
  slug: string; label: string; short: string;
  status: 'past' | 'current' | 'upcoming';
  competition: string;
  calendar: SeasonEvent[];
  results?: ResultsData;
  /** effectif officiel des permanents engagés (saison à venir, sans résultats). */
  roster?: RosterEntry[];
}

// Calendrier dérivé des tournois joués d'une saison.
// Vainqueur : champ `winner` pré-calculé (finale jouée OU meilleur score/étape pour
// les saisons sans matchs, ex. 2015/2016) ; sinon dérivé de la finale (saisons Cuescore).
export function calFrom(results: ResultsData): SeasonEvent[] {
  return (results.tournaments as { id: string; level: string; city: string; date: string; kind?: string; winner?: { id: number; name: string } }[]).map((t) => {
    const fin = (results.matches as any[]).find(
      (m) => m.tid === t.id && ['final', 'grand final'].includes((m.round || '').toLowerCase()),
    );
    const winner = t.winner ?? (fin ? (fin.sA > fin.sB ? { id: fin.aId, name: fin.aName } : { id: fin.bId, name: fin.bName }) : undefined);
    return {
      short: t.level,
      name: t.kind === 'france' ? 'Championnat de France' : `Tournoi National ${(t.level || '').replace(/\D/g, '')}`,
      date: t.date,
      place: t.city || '—',
      kind: (t.kind as SeasonEvent['kind']) || 'tn',
      winner,
    };
  });
}

// Calendrier 2026/2027 — saisi depuis l'affiche officielle FFB (prévisionnel).
// Exporté pour être réutilisé par Femmes et Para (mêmes rendez-vous nationaux).
export const cal2627: SeasonEvent[] = [
  { short: 'TN1', slug: 'tn1', name: 'Tournoi National 1', date: '2-4 oct. 2026', place: 'Fumel (47)', kind: 'tn', start: '2026-10-02' },
  { short: 'Mondial', slug: 'mondial', name: 'Championnats du Monde', date: '21-28 oct. 2026', place: 'Londres (Angleterre)', kind: 'mondial', start: '2026-10-21' },
  { short: 'TN2', slug: 'tn2', name: 'Tournoi National 2', date: '20-22 nov. 2026', place: 'Albi (81)', kind: 'tn', start: '2026-11-20' },
  { short: 'TN3', slug: 'tn3', name: 'Tournoi National 3', date: '18-20 déc. 2026', place: 'Saint-Nicolas-de-Port (54)', kind: 'tn', start: '2026-12-18' },
  { short: 'TN4', slug: 'tn4', name: 'Tournoi National 4', date: '15-17 janv. 2027', place: 'Villeneuve-sur-Lot (47)', kind: 'tn', start: '2027-01-15' },
  { short: 'TN5', slug: 'tn5', name: 'Tournoi National 5', date: '19-21 févr. 2027', place: 'Hazebrouck (59)', kind: 'tn', start: '2027-02-19' },
  { short: 'TN6', slug: 'tn6', name: 'Tournoi National 6', date: '12-14 mars 2027', place: 'Châtellerault (86)', kind: 'tn', start: '2027-03-12' },
  { short: 'TN7', slug: 'tn7', name: 'Tournoi National 7', date: '9-11 avr. 2027', place: 'St Fulgent (85)', kind: 'tn', start: '2027-04-09' },
  { short: 'TN8 · CDF', slug: 'tn8-cdf', name: 'Tournoi National 8 & Coupe de France', date: '6-9 mai 2027', place: 'Villeneuve-sur-Lot (47)', kind: 'coupe', start: '2027-05-06' },
  { short: 'France', slug: 'france', name: 'Championnats de France', date: '25-27 juin 2027', place: 'Hauts-de-France, Nord (59)', kind: 'france', start: '2027-06-25' },
];

// Permanents engagés au Blackball Master 2026/2027 (hors accédants, affichés à part).
// Source : liste officielle des inscrits Cuescore (FFB — Permanents Blackball Master),
// à jour au 06/10/2026 : 28 engagés = 8 accédants (calculés depuis le Mixte National)
// + ces 20 permanents de retour. Pas de stats : classement au fil des étapes.
export const roster2627: RosterEntry[] = [
  { name: 'Alexandre Buscetti', country: 'FRA' },
  { name: 'Alexis Klinka', country: 'FRA' },
  { name: 'Christophe Lambert', country: 'FRA' },
  { name: 'Christophe Thebeault', country: 'FRA' },
  { name: 'Damien Joly', country: 'FRA' },
  { name: 'Elie Christidis', country: 'FRA' },
  { name: "Jérome L'Anthoen", country: 'FRA' },
  { name: 'Julien Duquesnoy', country: 'FRA' },
  { name: 'Julien Leroux', country: 'FRA' },
  { name: 'Killian Ballon', country: 'FRA' },
  { name: 'Leonardo Moreira', country: 'FRA' },
  { name: 'Léo Ostrowska', country: 'FRA' },
  { name: 'Nordine Mokhtar Mehache', country: 'DZA' },
  { name: 'Paul Coldrick', country: 'FRA' },
  { name: 'Quentin Dumont', country: 'FRA' },
  { name: 'Sap Nhi Tsan', country: 'FRA' },
  { name: 'Simon Pellissier', country: 'FRA' },
  { name: 'Thomas Louboutin', country: 'FRA' },
  { name: 'Yannick Beaufils', country: 'FRA' },
  { name: 'Yasser Amrani Hanchi', country: 'MAR' },
];

// Invités (wildcards) par étape du Masters 2026/2027 : 4 invités EN PLUS des 28 permanents,
// différents à chaque étape. Désormais CALCULÉS automatiquement (top 4 du Mixte National de
// l'étape précédente) — voir ./mastersGuests. Clé = slug de l'étape (cf. cal2627).
export { mastersGuests2627 } from './mastersGuests';

// FICHES EN DOUBLE : un même joueur peut avoir deux identifiants Cuescore (ancien compte / nouveau
// compte). On rattache l'ancien au nouveau pour n'avoir qu'UNE fiche carrière. Fusion validée par
// Marc au cas par cas (04/12/2026 : Levent Afyon, 134323 → 35337961).
const PLAYER_ID_ALIASES: Record<number, number> = { 134323: 35337961 };
function fixIds<T>(node: T): T {
  if (Array.isArray(node)) return node.map(fixIds) as unknown as T;
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) out[k] = typeof v === 'number' && PLAYER_ID_ALIASES[v] ? PLAYER_ID_ALIASES[v] : fixIds(v);
    return out as T;
  }
  return node;
}

// La plus récente en premier.
export const seasons: Season[] = [
  { slug: '2026-2027', label: '2026 / 2027', short: '26/27', status: 'current', competition: 'Blackball Master', calendar: cal2627, roster: roster2627, results: fixIds(r2627 as ResultsData) },
  { slug: '2025-2026', label: '2025 / 2026', short: '25/26', status: 'past', competition: 'Blackball Master', calendar: calFrom(r2526 as ResultsData), results: fixIds(r2526 as ResultsData) },
  { slug: '2024-2025', label: '2024 / 2025', short: '24/25', status: 'past', competition: 'Blackball Master', calendar: calFrom(r2425 as ResultsData), results: fixIds(r2425 as ResultsData) },
  { slug: '2023-2024', label: '2023 / 2024', short: '23/24', status: 'past', competition: 'Blackball Master', calendar: calFrom(r2324 as ResultsData), results: fixIds(r2324 as ResultsData) },
  { slug: '2022-2023', label: '2022 / 2023', short: '22/23', status: 'past', competition: 'Blackball Master', calendar: calFrom(r2223 as ResultsData), results: fixIds(r2223 as ResultsData) },
  { slug: '2021-2022', label: '2021 / 2022', short: '21/22', status: 'past', competition: 'Blackball Master', calendar: calFrom(r2122 as ResultsData), results: fixIds(r2122 as ResultsData) },
  { slug: '2019-2020', label: '2019 / 2020', short: '19/20', status: 'past', competition: 'Blackball Master', calendar: calFrom(r1920 as ResultsData), results: fixIds(r1920 as ResultsData) },
  { slug: '2018-2019', label: '2018 / 2019', short: '18/19', status: 'past', competition: 'Blackball Master', calendar: calFrom(r1819 as ResultsData), results: fixIds(r1819 as ResultsData) },
  { slug: '2017-2018', label: '2017 / 2018', short: '17/18', status: 'past', competition: 'Blackball Master', calendar: calFrom(r1718 as ResultsData), results: fixIds(r1718 as ResultsData) },
  { slug: '2016-2017', label: '2016 / 2017', short: '16/17', status: 'past', competition: 'Blackball Master', calendar: calFrom(r1617 as ResultsData), results: fixIds(r1617 as ResultsData) },
  { slug: '2015-2016', label: '2015 / 2016', short: '15/16', status: 'past', competition: 'Blackball Master', calendar: calFrom(r1516 as ResultsData), results: fixIds(r1516 as ResultsData) },
];

// Saison par défaut = la plus récente qui a des résultats.
// Palmarès : pour chaque saison jouée, le champion de saison (points TN) et
// le champion de France (vainqueur de la finale du Championnat de France).
export function palmaresOf(list: Season[]) {
  // Uniquement les saisons TERMINÉES : une saison en cours (status 'current') ne doit
  // pas figurer au palmarès (sinon on sacrerait un « champion » avant la fin).
  return list.filter((s) => s.results && s.status === 'past').map((s) => {
    const R = s.results!;
    const champ = (R.players as any[]).find((p) => p.rank === 1) || R.players[0];
    let cdf: { id: number; name: string } | null = null;
    const cdfT = (R.tournaments as any[]).find((t) => t.kind === 'france');
    if (cdfT) {
      const fin = (R.matches as any[]).find((m) => m.tid === cdfT.id && (m.round || '').toLowerCase() === 'final');
      if (fin) cdf = fin.sA > fin.sB ? { id: fin.aId, name: fin.aName } : { id: fin.bId, name: fin.bName };
      else if (cdfT.winner) cdf = cdfT.winner;
    }
    return { slug: s.slug, label: s.label, champ: { id: (champ as any).id, name: (champ as any).name, points: (champ as any).points }, cdf };
  });
}

export function getPalmares() { return palmaresOf(seasons); }

export const DEFAULT_SEASON = '2025-2026';       // saison de RÉFÉRENCE (dernière avec données) — sert de base aux stats
export const LANDING_SEASON = seasons[0].slug;   // saison d'ARRIVÉE du hub (la plus récente, ex. 2026-2027)
export const getSeasons = () => seasons;
export const getSeason = (slug: string) => seasons.find((s) => s.slug === slug);
export const defaultSeason = () => getSeason(DEFAULT_SEASON)!;
// Saison « vitrine » du hub : la plus récente qui a des résultats (donc déjà commencée).
// Ex. Masters : bascule sur 2026-2027 dès le 1er TN ; sinon dernière saison avec données.
export const showcaseSeason = () => seasons.find((s) => s.results) ?? defaultSeason();

// Étapes « à venir » qui ont droit à une page d'avant-tournoi (06/12/2026) : tournois de la saison
// qui commencent dans les 45 jours (ou sont en cours depuis moins de 4 jours) et n'ont pas encore
// de résultats. La page vit à l'adresse du futur tableau : /…/tn/<slug>/.
export function previewStops(s: Season): SeasonEvent[] {
  const today = Date.now();
  const played = new Set(((s.results?.tournaments ?? []) as any[]).map((t) => String(t.level || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')));
  return s.calendar.filter((e) => {
    if (!e.slug || !e.start || (e.kind !== 'tn' && e.kind !== 'coupe')) return false;
    if (played.has(e.slug)) return false;
    const d = (Date.parse(e.start + 'T12:00:00Z') - today) / 86400000;
    return d <= 45 && d >= -4;
  });
}
