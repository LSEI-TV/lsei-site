// ============================================================
//  ARTICLES DE MATCH du Pays de Fougères (maquette validée par Marc le 28/12/2026).
//  Un article par match joué (NM1 + Coupe de France), écrit à la construction du site à partir
//  des seuls scores : rien sur le déroulement ni sur les joueurs, sauf les phrases saisies dans
//  src/data/basket-notes.ts. Chaque article ne tient compte que des matchs joués AVANT lui,
//  donc son texte ne change plus quand la saison avance (seuls le classement et le « prochain
//  match » du dernier article sont à jour).
// ============================================================
import { nm1Calendar, cdfCalendar, clubCalendar, nmClubBy, nm1Standings, standingsIsOfficial, type PoolMatch } from '../data/basket';
import { MATCH_NOTES } from '../data/basket-notes';
import { getReplays } from './youtube';

const ME = 'fougeres';
const MY = 'Pays de Fougères';

export interface FouMatch {
  slug: string;
  date: string;
  homeSlug: string;
  awaySlug: string;
  homeScore: number;
  awayScore: number;
  cup: boolean;
  round?: number;          // journée de championnat
  compShort: string;       // « journée 17 » / « Coupe de France, 1er tour »
}

export interface MatchArticle extends FouMatch {
  won: boolean;
  home: boolean;
  h1: string;
  seoTitle: string;
  seoDesc: string;
  dateLong: string;
  intro: string[];
  notes: string[];
  blocks: { h2: string; paragraphs: string[] }[];
  form: { slug: string; won: boolean; text: string }[];
  next: { date: string; dateLong: string; homeSlug: string; awaySlug: string } | null;
  prevSlug: string | null;
  nextSlug: string | null;
  videos: { id: string; label: string }[];
}

const nameOf = (slug: string) => nmClubBy(slug)?.name ?? slug;
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
export const longDate = (iso: string) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/ 1 /, ' 1er ');
const dayMonth = (iso: string) => fmt(iso, { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');
// « aux Sables d'Olonne » et non « à Les Sables d'Olonne ».
const at = (n: string) => (n.startsWith('Les ') ? `aux ${n.slice(4)}` : `à ${n}`);
const facing = (n: string) => `face ${at(n)}`;
const chez = (n: string) => (n.startsWith('Les ') ? at(n) : `chez ${n}`);
const nth = (n: number) => (n === 1 ? '1re' : `${n}e`);
const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;

/** Tous les matchs de Fougères qui ont un score, du plus ancien au plus récent. */
export function playedMatches(): FouMatch[] {
  const league: FouMatch[] = clubCalendar(ME)
    .filter((m) => m.homeScore != null && m.awayScore != null)
    .map((m) => {
      // La journée saisie au calendrier du club prime : la FFBB range mal certains matchs déplacés.
      const round = nm1Calendar.find((c) => c.homeSlug === m.homeSlug && c.awaySlug === m.awaySlug)?.round ?? m.round;
      return { ...base(m), cup: false, round, compShort: round ? `journée ${round}` : 'Nationale 1' };
    });
  const cup: FouMatch[] = cdfCalendar
    .filter((m) => m.homeScore != null && m.awayScore != null)
    .map((m) => ({ ...base(m), cup: true, compShort: `Coupe de France${m.compLabel ? `, ${m.compLabel}` : ''}` }));
  return [...league, ...cup].sort((a, b) => a.date.localeCompare(b.date));
}
function base(m: PoolMatch) {
  return { slug: `${m.date}-${m.homeSlug}-${m.awaySlug}`, date: m.date, homeSlug: m.homeSlug, awaySlug: m.awaySlug, homeScore: m.homeScore!, awayScore: m.awayScore! };
}

const isHome = (m: FouMatch) => m.homeSlug === ME;
const oppOf = (m: FouMatch) => (isHome(m) ? m.awaySlug : m.homeSlug);
const mine = (m: FouMatch) => (isHome(m) ? m.homeScore : m.awayScore);
const theirs = (m: FouMatch) => (isHome(m) ? m.awayScore : m.homeScore);
const wonBy = (m: FouMatch) => mine(m) > theirs(m);

// Titre, texte d'ouverture et description, selon ce qui distingue le match.
function write(m: FouMatch, before: FouMatch[]) {
  const won = wonBy(m), home = isHome(m), opp = nameOf(oppOf(m));
  const gap = Math.abs(mine(m) - theirs(m));
  const sc = `${mine(m)}-${theirs(m)}`;
  const where = home ? 'à domicile' : "à l'extérieur";
  const verb = won
    ? `s'impose ${home ? facing(opp) : at(opp)}`
    : `s'incline ${home ? facing(opp) : at(opp)}`;

  const league = before.filter((x) => !x.cup);
  // Série en cours avant ce match (championnat).
  let run = 0;
  const runWon = league.length ? wonBy(league[league.length - 1]) : false;
  for (let i = league.length - 1; i >= 0 && wonBy(league[i]) === runWon; i--) run++;
  const meet = [...before].reverse().find((x) => oppOf(x) === oppOf(m));
  const record = !m.cup && league.length >= 4;
  const bestAttack = record && league.every((x) => mine(x) < mine(m));
  const bestDefence = record && league.every((x) => theirs(x) > theirs(m));

  // « au 1er tour de la Coupe de France »
  const cupTour = m.compShort.includes(', ') ? `au ${m.compShort.split(', ')[1]} de la Coupe de France` : 'en Coupe de France';
  let angle = '';
  if (m.cup) angle = won ? ' et se qualifie en Coupe de France' : ' et quitte la Coupe de France';
  else if (meet && won && !wonBy(meet)) angle = ' et prend sa revanche';
  else if (won && runWon && run >= 2) angle = ` et enchaîne une ${nth(run + 1)} victoire`;
  else if (won && !runWon && run >= 2) angle = ` et met fin à ${run} défaites de suite`;
  else if (!won && runWon && run >= 2) angle = ` après ${run} victoires de suite`;
  else if (gap <= 3) angle = gap === 1 ? " d'un point" : ` de ${gap} points`;
  else if (bestAttack) angle = ' avec sa meilleure attaque de la saison';
  else if (bestDefence && won) angle = ' avec sa meilleure défense de la saison';
  else if (gap >= 15) angle = won ? ` avec ${gap} points d'avance` : ` avec ${gap} points d'écart`;
  else if (meet && won) angle = ' et confirme le match précédent';

  const h1 = `${MY} ${verb} (${sc})${angle}`;

  const intro: string[] = [];
  intro.push(
    `Le Pays de Fougères ${won ? 'a gagné' : 'a perdu'} ${theirs(m) === mine(m) ? '' : `de ${plural(gap, 'point')} `}son match ${where} contre ${opp}, ${mine(m)} à ${theirs(m)}, le ${longDate(m.date)}. ` +
    (m.cup
      ? (won ? `Ce succès ${cupTour} qualifie le club pour le tour suivant.` : `Cette défaite ${cupTour} met un terme à son parcours dans la compétition.`)
      : `La rencontre comptait pour la ${m.round ? `${nth(m.round)} journée` : 'saison régulière'} de Nationale 1, poule B.`),
  );
  const extra: string[] = [];
  // Journée plus ancienne que celle d'un match déjà joué : la rencontre avait été décalée.
  if (!m.cup && m.round && league.some((x) => (x.round ?? 0) > m.round!)) extra.push("Il s'agissait d'un match décalé.");
  if (!m.cup && run >= 2 && won === runWon) extra.push(`C'est sa ${nth(run + 1)} ${won ? 'victoire' : 'défaite'} consécutive en championnat.`);
  if (!m.cup && run >= 2 && won !== runWon) extra.push(`La série de ${run} ${runWon ? 'victoires' : 'défaites'} de suite en championnat s'arrête là.`);
  if (bestAttack) extra.push(`Avec ${mine(m)} points marqués, Fougères signe sa meilleure attaque de la saison en championnat à cette date.`);
  if (bestDefence) extra.push(`En n'encaissant que ${theirs(m)} points, l'équipe réussit aussi sa meilleure défense de la saison à cette date.`);
  if (record && league.every((x) => theirs(x) < theirs(m))) extra.push(`Les ${theirs(m)} points encaissés sont le total le plus élevé concédé cette saison à cette date.`);
  if (extra.length) intro.push(extra.join(' '));

  const blocks: MatchArticle['blocks'] = [];
  if (meet) {
    const h2 = won && !wonBy(meet) ? 'La revanche du match précédent' : `L'autre rencontre contre ${opp}`;
    blocks.push({
      h2,
      paragraphs: [
        `Les deux équipes s'étaient déjà affrontées le ${dayMonth(meet.date)}${meet.cup ? ' en Coupe de France' : ''}, ${isHome(meet) ? 'à Fougères' : chez(opp)} : Fougères ${wonBy(meet) ? "l'avait emporté" : "s'était incliné"} ${mine(meet)}-${theirs(meet)}. ` +
        `Sur les deux matchs, ${mine(meet) + mine(m) === theirs(meet) + theirs(m) ? 'les deux équipes sont à égalité parfaite' : mine(meet) + mine(m) > theirs(meet) + theirs(m) ? `Fougères compte ${mine(meet) + mine(m) - theirs(meet) - theirs(m)} points de plus` : `${opp} compte ${theirs(meet) + theirs(m) - mine(meet) - mine(m)} points de plus`}.`,
      ],
    });
  }
  if (!m.cup) {
    const all = [...league, m];
    const w = all.filter(wonBy).length;
    const same = all.filter((x) => isHome(x) === home);
    const sw = same.filter(wonBy).length;
    blocks.push({
      h2: 'Le bilan après ce match',
      paragraphs: [`Après ${plural(all.length, 'match')} de championnat, Fougères compte ${plural(w, 'victoire')} et ${plural(all.length - w, 'défaite')}, dont ${plural(sw, 'victoire')} en ${plural(same.length, 'match')} ${where}.`],
    });
  }

  const seoTitle = `${nameOf(m.homeSlug)} – ${nameOf(m.awaySlug)} (${m.homeScore}-${m.awayScore}) : ${m.cup ? m.compShort : `NM1, ${m.compShort}`}`;
  const seoDesc = `${MY} ${verb} ${mine(m)} à ${theirs(m)} le ${dayMonth(m.date)} ${m.date.slice(0, 4)} (${m.cup ? m.compShort : `NM1, ${m.compShort}`})${angle}. Le score et le contexte du match.`;
  return { h1, seoTitle, seoDesc, intro, blocks };
}

let memo: Promise<MatchArticle[]> | null = null;
/** Un article par match joué, du plus ancien au plus récent. */
export function matchArticles(): Promise<MatchArticle[]> {
  return (memo ??= build());
}

async function build(): Promise<MatchArticle[]> {
  const played = playedMatches();
  const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const ALIAS: Record<string, string[]> = { rennes: ['URB'], bordeaux: ['JSA'], challans: ['VCB'] };
  const cites = (title: string, slug: string) => {
    const c = nmClubBy(slug); if (!c) return false;
    const t = ` ${strip(title)} `;
    return [c.city, c.name, ...(ALIAS[slug] ?? [])].some((w) => t.includes(` ${strip(w)} `));
  };
  // Une vidéo va au dernier match joué contre l'adversaire cité, sorti dans les 21 jours.
  const vids = new Map<string, { id: string; label: string; order: number }[]>();
  for (const v of await getReplays({ discipline: 'basket' })) {
    const vd = String((v as any).date || '').slice(0, 10);
    if (!vd || !strip(v.title || '').includes('fougeres')) continue;
    const m = played.filter((x) => {
      const days = (Date.parse(`${vd}T12:00:00Z`) - Date.parse(`${x.date}T12:00:00Z`)) / 86400000;
      return days >= 0 && days <= 21 && cites(v.title || '', oppOf(x));
    }).pop();
    if (!m) continue;
    const [label, order] = /interview/i.test(v.title || '') ? ['Interview', 2] : /r[ée]sum[ée]/i.test(v.title || '') ? ['Voir le résumé', 0] : ['Revoir le match', 1];
    const list = vids.get(m.slug) ?? [];
    if (!list.some((x) => x.label === label)) list.push({ id: v.id, label: label as string, order: order as number });
    vids.set(m.slug, list);
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = [...clubCalendar(ME)].filter((x) => x.homeScore == null && x.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];

  return played.map((m, i) => {
    const before = played.slice(0, i);
    const last = i === played.length - 1;
    const text = write(m, before);
    // Le dernier article porte l'actualité : classement officiel et prochain match.
    if (last && !m.cup && standingsIsOfficial) {
      const rows = nm1Standings() as Array<{ slug: string; pts: number; w: number; l: number; rank?: number }>;
      const me = rows.find((r) => r.slug === ME);
      const mineCount = before.filter((x) => !x.cup).length + 1;
      if (me?.rank && me.w + me.l === mineCount) {
        text.blocks.push({ h2: `Fougères ${nth(me.rank)} de la poule B`, paragraphs: [`Au classement officiel de la FFBB, le club occupe la ${nth(me.rank)} place avec ${me.pts} points.`] });
      }
    }
    return {
      ...m,
      ...text,
      won: wonBy(m),
      home: isHome(m),
      dateLong: longDate(m.date),
      notes: MATCH_NOTES[m.slug] ?? [],
      form: [...before, m].slice(-3).reverse().map((x) => ({
        slug: x.slug, won: wonBy(x),
        text: `${isHome(x) ? `contre ${nameOf(oppOf(x))}` : at(nameOf(oppOf(x)))} : ${mine(x)}-${theirs(x)}`,
      })),
      next: last && upcoming ? { date: upcoming.date, dateLong: longDate(upcoming.date), homeSlug: upcoming.homeSlug, awaySlug: upcoming.awaySlug } : null,
      prevSlug: i > 0 ? played[i - 1].slug : null,
      nextSlug: last ? null : played[i + 1].slug,
      videos: (vids.get(m.slug) ?? []).sort((a, b) => a.order - b.order).map(({ id, label }) => ({ id, label })),
    };
  });
}
