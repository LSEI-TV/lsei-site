// ============================================================
//  Image de partage de l'ACCUEIL (maquette 1A choisie par Marc le 01/12/2026) :
//  quand un direct est annoncé, l'aperçu Facebook/WhatsApp de https://lsei.tv/ montre
//  l'AFFICHE du match (logos des clubs ou photos détourées des joueurs, « Bientôt en direct »,
//  date et heure). Sinon, la carte « marque » LSEI.TV habituelle.
//  Calculé au build (2×/jour + à chaque mise en ligne). La clé `key` sert de numéro de version
//  dans l'adresse de l'image (/og/home.jpg?v=<key>) : Facebook et Cloudflare voient une
//  nouvelle image dès que le direct annoncé change.
// ============================================================
import { getBroadcasts } from './youtube';
import { matchAffiche } from './matchAffiche';
import { getDiscipline } from '../data/site';

export interface NextDirect {
  key: string;
  live: boolean;
  sport: string;               // « basket », « billard »… (le basket a son propre dessin)
  kicker: string;              // « Basket · Nationale 1 · Journée 14 »
  sides: { name: string; img: string | null; cut: boolean }[];   // 2 côtés (logos ou détourés)
  headline?: string;           // sans affiche reconnue : le titre du direct en grand
  when: string;                // « Vendredi 4 décembre · 20 h 30 »
}

const DAY_MS = 86400000;
const fmtDay = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });
const fmtTime = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const whenOf = (d: Date) => `${cap(fmtDay.format(d))} · ${fmtTime.format(d).replace(':', ' h ')}`;
const clean = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, '').trim();

// Morceaux utiles du titre YouTube (« 🎱 26-27 | BLACKBALL MASTERS | 1/2 Finale – TN3 | LAMBERT vs COZ ») :
// sans la saison (26-27) ni les dates. `head` = l'affiche (« A vs B ») ou, à défaut, le dernier morceau.
function titleParts(title: string) {
  const parts = title.split('|').map((p) => clean(p)).filter(Boolean)
    .filter((p) => !/^\d{2}[-/]\d{2}$/.test(p) && !/^\d{2}\/\d{2}\/\d{4}$/.test(p));
  const head = parts.find((p) => /\svs\.?\s/i.test(p)) ?? parts[parts.length - 1] ?? clean(title);
  return { head, rest: parts.filter((p) => p !== head) };
}

/** Petit intitulé au-dessus de l'affiche, tiré du titre YouTube (sans la saison, la date ni l'affiche). */
function kickerOf(discipline: string, title: string, round?: number): string {
  const d = getDiscipline(discipline as any)?.label ?? discipline;
  if (discipline === 'basket') {
    const j = round ?? Number(/journ[ée]e\s*(\d+)/i.exec(title)?.[1] || 0);
    return ['Basket', 'Nationale 1', j ? `Journée ${j}` : ''].filter(Boolean).join(' · ');
  }
  const parts = titleParts(title).rest
    .map((p) => p.replace(/\s+[–-]\s+/g, ' · ').replace(/\bTN\s?(\d+)/i, 'Tournoi National $1'));
  const out = parts.length ? parts.join(' · ') : d;
  return out.replace(/BLACKBALL/i, 'Blackball').replace(/\bMASTERS\b/, 'Masters').replace(/\bFEMMES\b/, 'Femmes');
}

let memo: Promise<NextDirect | null> | null = null;
/** Le direct à afficher : en cours, sinon le prochain annoncé dans les 14 jours. */
export function nextDirect(): Promise<NextDirect | null> {
  return (memo ??= (async () => {
    const now = Date.now();
    const list = (await getBroadcasts())
      .map((b) => ({ ...b, t: Date.parse(b.date) }))
      .filter((b) => b.live || (b.t >= now - 3 * 3600 * 1000 && b.t <= now + 14 * DAY_MS))
      .sort((a, b) => (a.live === b.live ? a.t - b.t : a.live ? -1 : 1));
    const b = list[0];
    if (!b) return null;
    const aff = matchAffiche(b.discipline, b.title, b.date);
    const sides = aff ? aff.sides.map((s) => ({ name: s.name, img: s.img, cut: !!s.cut })) : [];
    return {
      key: `${b.id}${b.live ? '-live' : ''}`,
      live: !!b.live,
      sport: b.discipline,
      kicker: kickerOf(b.discipline, b.title, aff?.round),
      sides,
      ...(sides.length === 2 ? {} : { headline: titleParts(b.title).head.replace(/\bTN\s?(\d+)/i, 'Tournoi National $1').replace(/\s+[–-]\s+/g, ' · ') }),
      // Toujours la date (jamais « En ce moment ») : l'image est figée et peut être partagée après le direct.
      when: whenOf(new Date(b.t)),
    };
  })());
}
