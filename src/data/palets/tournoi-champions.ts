// TOURNOI DES CHAMPIONS (palets) — rendez-vous annuel de début janvier, 16 joueurs.
// Formule : phase de poule (3 parties) → les 8 premiers en quarts → demis → finale en 15.
//
// AJOUTER UNE ÉDITION : copier un bloc de `editions` (la plus récente en tête),
// compléter `players` si nouveaux joueurs, déposer les photos dans
// public/tournoi-des-champions/joueurs/<id>.webp (720×900, ou laisser vide → initiales).

export interface TdcPlayer {
  first: string;
  last: string;
  club?: string;
}

/** Fiche joueur — l'id sert aussi de nom de fichier photo. */
export const players: Record<string, TdcPlayer> = {
  'adrien-morel': { first: 'Adrien', last: 'Morel' },
  'alvyn-prunier': { first: 'Alvyn', last: 'Prunier', club: 'Bonnemain' },
  'axel-boizart': { first: 'Axel', last: 'Boizart', club: 'Pleudihen' },
  'benoit-dufil': { first: 'Benoît', last: 'Dufil', club: 'Châteaugiron' },
  'cyrille-jouault': { first: 'Cyrille', last: 'Jouault', club: 'Loiron' },
  'edith-houssais': { first: 'Edith', last: 'Houssais', club: 'Janzé' },
  'elody-guillot': { first: 'Elody', last: 'Guillot', club: 'La Noë-Blanche' },
  'eric-jeusset': { first: 'Eric', last: 'Jeusset', club: 'Cornillé' },
  'florent-dufeil': { first: 'Florent', last: 'Dufeil', club: 'Pleudihen' },
  'frederic-even': { first: 'Frédéric', last: 'Even' },
  'hugo-collet': { first: 'Hugo', last: 'Collet', club: 'Vieux-Vy-sur-Couesnon' },
  'jacky-delalande': { first: 'Jacky', last: 'Delalande', club: 'Cornillé' },
  'jean-francois-chasse': { first: 'Jean-François', last: 'Chasse', club: 'Cornillé' },
  'jean-marc-toutirais': { first: 'Jean-Marc', last: 'Toutirais', club: 'Loiron' },
  'louhenvel-adam': { first: 'Louhenvel', last: 'Adam', club: 'Loiron' },
  'nathalie-allard': { first: 'Nathalie', last: 'Allard', club: 'Taillis' },
  'nathan-rehel': { first: 'Nathan', last: 'Rehel', club: 'Lanrelas' },
  'patrice-beucher': { first: 'Patrice', last: 'Beucher', club: 'Mézières-sur-Couesnon' },
  'sebastien-huet': { first: 'Sébastien', last: 'Huet', club: 'Châteaugiron' },
  'steven-bonneau': { first: 'Steven', last: 'Bonneau', club: 'Méral' },
  'sylvain-pechot': { first: 'Sylvain', last: 'Pechot', club: 'Saulnières' },
  'thomas-gauthier': { first: 'Thomas', last: 'Gauthier', club: 'Saint-Just' },
  // Plateau 2027 — nouveaux qualifiés (prénoms/accents déduits des noms de photos, à vérifier avec l'organisateur ; club inconnu).
  'anthony-palluet': { first: 'Anthony', last: 'Palluet' },
  'gwendal-maine': { first: 'Gwendal', last: 'Maine' },
  'helena-fromont': { first: 'Héléna', last: 'Fromont' },
  'kevin-lenoble': { first: 'Kévin', last: 'Lenoble' },
  'maxence-morio': { first: 'Maxence', last: 'Morio' },
  'sebastien-brochard': { first: 'Sébastien', last: 'Brochard' },
};

/** Ligne du classement de poule (ordre = position). ga = goal average. */
export interface TdcPoolRow { id: string; w: number; ga: number }
/** Match à élimination directe : vainqueur d'abord. Ordre du tableau : les quarts
 *  0-1 alimentent la demi 0, les quarts 2-3 la demi 1. */
export interface TdcMatch { win: string; lose: string; sw: number; sl: number }

export interface TdcEdition {
  year: number;
  /** couleur de l'édition (reprise du visuel officiel de l'année) */
  color: string;
  /** date ISO du tournoi */
  date: string;
  /** édition À VENIR : pas encore de résultats → on affiche l'affiche + le compte à
   *  rebours. Pour la clôturer : passer upcoming à false (ou retirer) et remplir
   *  pool / quarters / semis / final avec les résultats. */
  upcoming?: boolean;
  /** affiche de l'édition (visible tant qu'elle est à venir) */
  affiche?: string;
  /** plateau publié d'une édition À VENIR : les 16 qualifiés (ids), affichés avant les résultats */
  roster?: string[];
  /** tirage des manches de poule d'une édition À VENIR (ids), affiché sous le plateau, dans l'ordre de passage */
  draws?: { label: string; note?: string; matches: [string, string][] }[];
  /** vidéo YouTube du live (id) */
  video?: string;
  /** tournoi dans NOVA (slug de la vue publique nova.lsei.tv/live.html?t=<slug>) : toutes les parties, intégrées à la page */
  nova?: string;
  /** false = NOVA n'a que le tableau final (parties de poule inconnues) : la page garde son classement de poule officiel */
  novaPool?: boolean;
  /** photo de l'édition (groupe, vainqueur…) affichée à côté de la poule */
  photo?: { src: string; caption: string };
  pool: TdcPoolRow[];
  quarters: TdcMatch[];
  semis: TdcMatch[];
  final?: TdcMatch;
}

/** Club organisateur (logo affiché sur la page du tournoi). */
export const ORGANIZER = { name: 'Bambis Palets', logo: '/partenaires/bambis-palets.webp', url: 'https://www.facebook.com/cfipalet.35' };

/** Nombre de qualifiés à l'issue de la poule. */
export const QUALIFIED = 8;

export const editions: TdcEdition[] = [
  {
    // ÉDITION À VENIR — préremplie pour gagner du temps. Le jour J passé, remplacer
    // « upcoming: true » par les résultats : pool (16 lignes), quarters, semis, final,
    // et éventuellement video (id du live) + photo de groupe.
    year: 2027,
    color: '#1F62C9',
    date: '2027-01-02',
    upcoming: true,
    nova: 'tournoi-des-champions-2027',   // 16/12/2026 : scores en direct depuis NOVA (remplace le tirage recopié à la main)
    affiche: '/tournoi-des-champions/2027/affiche%202027.jpg',
    roster: ['adrien-morel', 'anthony-palluet', 'benoit-dufil', 'cyrille-jouault', 'elody-guillot', 'eric-jeusset', 'gwendal-maine', 'helena-fromont', 'jean-francois-chasse', 'jean-marc-toutirais', 'kevin-lenoble', 'louhenvel-adam', 'maxence-morio', 'nathan-rehel', 'sebastien-brochard', 'sylvain-pechot'],
    draws: [{
      label: 'Manche 1',
      note: 'Planche 1 : rencontres 1, 3, 5, 7 · Planche 2 : rencontres 2, 4, 6, 8, dans l\'ordre de la liste.',
      matches: [['louhenvel-adam', 'eric-jeusset'], ['gwendal-maine', 'nathan-rehel'], ['jean-francois-chasse', 'maxence-morio'], ['elody-guillot', 'anthony-palluet'], ['jean-marc-toutirais', 'sebastien-brochard'], ['benoit-dufil', 'sylvain-pechot'], ['adrien-morel', 'kevin-lenoble'], ['cyrille-jouault', 'helena-fromont']],
    }],
    pool: [],
    quarters: [],
    semis: [],
  },
  {
    year: 2026,
    color: '#1F4E9C',
    date: '2026-01-03',
    video: '1XzKh__Z6cM',
    nova: 'tournoi-des-champions-2026',
    photo: { src: '/tournoi-des-champions/2026/finale.webp', caption: 'Cyrille Jouault (finaliste) et Jean-Marc Toutirais (vainqueur)' },
    pool: [
      { id: 'jean-marc-toutirais', w: 3, ga: 23 },
      { id: 'adrien-morel', w: 3, ga: 12 },
      { id: 'sylvain-pechot', w: 2, ga: 15 },
      { id: 'cyrille-jouault', w: 2, ga: 12 },
      { id: 'eric-jeusset', w: 2, ga: 10 },
      { id: 'steven-bonneau', w: 2, ga: 8 },
      { id: 'louhenvel-adam', w: 2, ga: 7 },
      { id: 'nathan-rehel', w: 2, ga: 2 },
      { id: 'alvyn-prunier', w: 1, ga: 2 },
      { id: 'thomas-gauthier', w: 1, ga: 0 },
      { id: 'jean-francois-chasse', w: 1, ga: -3 },
      { id: 'benoit-dufil', w: 1, ga: -11 },
      { id: 'frederic-even', w: 1, ga: -12 },
      { id: 'hugo-collet', w: 1, ga: -12 },
      { id: 'edith-houssais', w: 0, ga: -25 },
      { id: 'elody-guillot', w: 0, ga: -28 },
    ],
    quarters: [
      { win: 'jean-marc-toutirais', lose: 'nathan-rehel', sw: 12, sl: 4 },
      { win: 'sylvain-pechot', lose: 'steven-bonneau', sw: 12, sl: 8 },
      { win: 'cyrille-jouault', lose: 'eric-jeusset', sw: 12, sl: 1 },
      { win: 'adrien-morel', lose: 'louhenvel-adam', sw: 12, sl: 6 },
    ],
    semis: [
      { win: 'jean-marc-toutirais', lose: 'sylvain-pechot', sw: 12, sl: 6 },
      { win: 'cyrille-jouault', lose: 'adrien-morel', sw: 12, sl: 1 },
    ],
    final: { win: 'jean-marc-toutirais', lose: 'cyrille-jouault', sw: 15, sl: 14 },
  },
  {
    year: 2025,
    color: '#E0533F',
    date: '2025-01-04',
    video: 'AsbZYgDvYY0',
    nova: 'tournoi-des-champions-2025',
    novaPool: false,
    photo: { src: '/tournoi-des-champions/2025/groupe.webp', caption: "Les 16 joueurs de l'édition 2025" },
    pool: [
      { id: 'cyrille-jouault', w: 3, ga: 28 },
      { id: 'sylvain-pechot', w: 3, ga: 22 },
      { id: 'steven-bonneau', w: 3, ga: 17 },
      { id: 'jean-marc-toutirais', w: 2, ga: 18 },
      { id: 'nathan-rehel', w: 2, ga: 8 },
      { id: 'eric-jeusset', w: 2, ga: 2 },
      { id: 'jean-francois-chasse', w: 2, ga: 1 },
      { id: 'frederic-even', w: 2, ga: -2 },
      { id: 'jacky-delalande', w: 2, ga: -3 },
      { id: 'sebastien-huet', w: 1, ga: 1 },
      { id: 'louhenvel-adam', w: 1, ga: -3 },
      { id: 'benoit-dufil', w: 1, ga: -12 },
      { id: 'patrice-beucher', w: 0, ga: -17 },
      { id: 'axel-boizart', w: 0, ga: -18 },
      { id: 'florent-dufeil', w: 0, ga: -20 },
      { id: 'nathalie-allard', w: 0, ga: -22 },
    ],
    quarters: [
      { win: 'sylvain-pechot', lose: 'steven-bonneau', sw: 12, sl: 8 },
      { win: 'eric-jeusset', lose: 'nathan-rehel', sw: 12, sl: 6 },
      { win: 'cyrille-jouault', lose: 'jean-marc-toutirais', sw: 12, sl: 9 },
      { win: 'jean-francois-chasse', lose: 'frederic-even', sw: 12, sl: 3 },
    ],
    semis: [
      { win: 'sylvain-pechot', lose: 'eric-jeusset', sw: 12, sl: 6 },
      { win: 'jean-francois-chasse', lose: 'cyrille-jouault', sw: 12, sl: 11 },
    ],
    final: { win: 'jean-francois-chasse', lose: 'sylvain-pechot', sw: 15, sl: 10 },
  },
];

export const playerName = (id: string) => {
  const p = players[id];
  return p ? `${p.first} ${p.last}` : id;
};

/** Vainqueur de la dernière édition JOUÉE (bandeau de la page Palets). On saute les
 *  éditions à venir (pas encore de champion). */
export function latestChampion() {
  const e = editions.find((x) => x.final) ?? editions[0];
  const f = e.final!;
  const id = f.win;
  return {
    id,
    year: e.year,
    name: playerName(id),
    club: players[id]?.club,
    runnerUp: playerName(f.lose),
    score: `${f.sw}-${f.sl}`,
    photo: `/tournoi-des-champions/joueurs/${id}.webp`,
    initials: players[id] ? `${players[id].first[0]}${players[id].last[0]}` : '?',
  };
}

/** Nombre de participations / titres / finales d'un joueur, toutes éditions. */
export function careerOf(id: string) {
  const eds = editions.filter((e) => e.pool.some((r) => r.id === id));
  return {
    played: eds.length,
    titles: editions.filter((e) => e.final?.win === id).length,
    finals: editions.filter((e) => e.final && (e.final.win === id || e.final.lose === id)).length,
  };
}

// ─── FICHES JOUEURS (/palets/joueur/<id>/) ────────────────────────────────────
/** Tous les joueurs passés par le tournoi (poules jouées + plateaux publiés). */
export function allPlayerIds(): string[] {
  const ids = new Set<string>();
  for (const e of editions) { e.pool.forEach((r) => ids.add(r.id)); e.roster?.forEach((id) => ids.add(id)); }
  return [...ids].filter((id) => players[id]);
}

export const playerUrl = (id: string) => `/palets/joueur/${id}/`;

/** Profondeur atteinte dans une édition jouée : 1 poule, 2 quart, 3 demi, 4 finaliste, 5 champion. */
function depthOf(e: TdcEdition, id: string) {
  if (e.final?.win === id) return 5;
  if (e.final?.lose === id) return 4;
  if (e.semis.some((m) => m.lose === id)) return 3;
  if (e.quarters.some((m) => m.lose === id)) return 2;
  return 1;
}
const DEPTH = [
  '', { short: 'Poule', long: 'Phase de poule', epi: 'Participant' },
  { short: 'Quart', long: 'Quart de finale', epi: 'Quart de finaliste' },
  { short: 'Demi', long: 'Demi-finale', epi: 'Demi-finaliste' },
  { short: 'Finale', long: 'Finaliste', epi: 'Finaliste' },
  { short: 'Champion', long: 'Champion', epi: 'Champion' },
] as const;

/** Bilan complet d'un joueur, pour sa fiche. */
export function playerRecord(id: string) {
  const played = editions.filter((e) => e.final && e.pool.some((r) => r.id === id));
  const runs = played.map((e) => {
    const pos = e.pool.findIndex((r) => r.id === id) + 1;
    const row = e.pool[pos - 1];
    const depth = depthOf(e, id);
    const ko = [
      ...e.quarters.map((m) => ({ round: 'Quart de finale', m })),
      ...e.semis.map((m) => ({ round: 'Demi-finale', m })),
      ...(e.final ? [{ round: 'Finale', m: e.final }] : []),
    ].filter(({ m }) => m.win === id || m.lose === id)
      .map(({ round, m }) => {
        const won = m.win === id;
        return { round, won, opp: won ? m.lose : m.win, me: won ? m.sw : m.sl, them: won ? m.sl : m.sw };
      });
    return { year: e.year, color: e.color, video: e.video, pos, w: row.w, ga: row.ga, depth, stage: DEPTH[depth] as { short: string; long: string; epi: string }, ko };
  });
  const best = runs.reduce<(typeof runs)[number] | null>((b, r) => (!b || r.depth > b.depth || (r.depth === b.depth && r.year > b.year) ? r : b), null);
  const titles = runs.filter((r) => r.depth === 5).map((r) => r.year);
  // Face à face (phases finales), cumulé par adversaire.
  const h2h = new Map<string, { w: number; l: number }>();
  for (const r of runs) for (const k of r.ko) {
    const x = h2h.get(k.opp) ?? { w: 0, l: 0 };
    k.won ? x.w++ : x.l++;
    h2h.set(k.opp, x);
  }
  // Prochaine édition (à venir) où il est qualifié + son dernier tirage connu.
  const next = editions.find((e) => (e.upcoming || !e.final) && e.roster?.includes(id));
  let nextMatch: { label: string; opp: string; planche: number } | null = null;
  if (next?.draws) for (const dr of next.draws) dr.matches.forEach(([a, b], k) => {
    if (a === id || b === id) nextMatch = { label: dr.label, opp: a === id ? b : a, planche: k % 2 === 0 ? 1 : 2 };
  });
  return {
    runs: [...runs].sort((a, b) => b.year - a.year),
    played: runs.length,
    wins: runs.reduce((s, r) => s + r.w + r.ko.filter((k) => k.won).length, 0),
    ga: runs.reduce((s, r) => s + r.ga, 0),
    best, titles,
    h2h: [...h2h.entries()].map(([opp, v]) => ({ opp, ...v })).sort((a, b) => b.w + b.l - (a.w + a.l) || b.w - a.w),
    next: next ? { year: next.year, date: next.date, color: next.color, match: nextMatch as { label: string; opp: string; planche: number } | null } : null,
  };
}
