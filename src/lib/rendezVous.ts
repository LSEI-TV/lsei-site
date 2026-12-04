// ============================================================
//  RENDEZ-VOUS (04/12/2026) — une page par événement du Programme : /rendez-vous/<slug>/
//  La même adresse vit en trois temps : AVANT (dates, lieu, compte à rebours, directs annoncés),
//  PENDANT (directs en cours, vidéos qui arrivent), APRÈS (vainqueurs, toutes les vidéos).
//  Sources, toutes automatiques :
//   - billard : le calendrier de la saison (cal2627 : Tournois Nationaux, Coupe, Championnats de France) ;
//   - autres sports : src/data/calendrier.ts (rendez-vous saisis à la main).
//  Pas de page ici pour ce qui en a déjà une : matchs de basket (/replay/<id>/), Tournoi des
//  Champions de palets (/palets/tournoi-des-champions/).
// ============================================================
import { cal2627 } from '../data/billard/seasons';
import { extraCalendar } from '../data/calendrier';
import type { DisciplineSlug } from '../data/site';

export interface RendezVous {
  slug: string;
  sport: DisciplineSlug;
  kicker: string;
  title: string;
  place?: string;
  day: string;        // AAAA-MM-JJ
  endDay: string;     // AAAA-MM-JJ (= day si un seul jour)
  when: string;       // « 18-20 déc. 2026 »
  /** billard : repère du tournoi dans les titres YouTube (« TN3 ») et type d'étape */
  level?: string;
  kind?: string;
  season?: string;    // « 2026-2027 »
}

const slugify = (s: string) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const BILLARD_SEASON = '2026-2027';

export function allRendezVous(): RendezVous[] {
  const out: RendezVous[] = [];
  for (const e of cal2627) {
    if (!e.start || e.kind === 'mondial') continue;
    const m = /^(\d{1,2})\s*-\s*(\d{1,2})\b/.exec(e.date);
    const span = m ? Math.max(0, Number(m[2]) - Number(m[1])) : 0;
    const lvl = /^TN\s*(\d+)/i.exec(e.short);
    out.push({
      slug: `${slugify(e.name)}-blackball-${BILLARD_SEASON}`,
      sport: 'billard', kicker: 'Billard Blackball · circuit national FFB', title: e.name, place: e.place,
      day: e.start, endDay: addDays(e.start, span), when: e.date,
      level: lvl ? `TN${Number(lvl[1])}` : undefined, kind: e.kind, season: BILLARD_SEASON,
    });
  }
  for (const x of extraCalendar) {
    if (x.page) continue;   // a déjà sa page
    out.push({
      slug: `${slugify(x.title)}-${x.day.slice(0, 4)}`,
      sport: x.sport, kicker: x.kicker, title: x.title, place: x.place,
      day: x.day, endDay: x.endDay || x.day, when: x.when || x.day,
    });
  }
  return out;
}

/** Adresse de la page d'un rendez-vous du Programme (sport + premier jour), s'il en a une. */
export function rendezVousHref(sport: string, day: string): string | null {
  const r = allRendezVous().find((x) => x.sport === sport && x.day === day);
  return r ? `/rendez-vous/${r.slug}/` : null;
}
