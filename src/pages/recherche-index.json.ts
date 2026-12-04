// ============================================================
//  Index de la page Recherche (/recherche/), servi à part pour alléger la page (04/12/2026).
//  Toutes les vidéos + tous les articles + tous les joueurs billard, construit au build.
// ============================================================
import type { APIRoute } from 'astro';
import { getReplays } from '../lib/youtube';
import { niceTitle } from '../lib/niceTitle';
import { getCollection } from 'astro:content';
import { getDiscipline, type DisciplineSlug } from '../data/site';
import { articleCover } from '../lib/articles';
import { playerSlugs, photoOf } from '../lib/billardStats';
import { getSeasons } from '../data/billard/seasons';
import { getFemmesSeasons } from '../data/billard/seasonsFemmes';
import { getParaSeasons } from '../data/billard/seasonsPara';
import { getParaMvSeasons } from '../data/billard/seasonsParaMalvoyants';
import playerCutouts from '../data/billard/player-cutouts.json';
import playerColors from '../data/billard/player-colors.json';

// Normalisation : minuscules, sans accents, ponctuation → espace. Sert à comparer
// la requête et le contenu indexé de façon tolérante (« fougeres » trouve « Fougères »).
const norm = (s: string) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const videos = await getReplays();
const articles = await getCollection('articles', ({ data }) => !data.draft && data.date.valueOf() <= Date.now());
const fmtDate = (d: Date) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);

interface Item {
  t: 'v' | 'a' | 'p';
  url: string;
  title: string;
  discLabel: string;
  color: string;
  meta: string;
  sub: string;
  thumb: string;
  fb?: string;
  /** joueur : photo détourée (fond transparent) posée sur la couleur de sa fiche */
  cut?: boolean;
  from: string;
  to: string;
  /** chaîne de recherche pré-normalisée (haystack) */
  s: string;
}

// Index des JOUEURS des 3 compétitions billard (une entrée par joueur, via son slug
// de fiche). Permet de retrouver un joueur en tapant son nom.
const billardD = getDiscipline('billard');
const playerComps = [
  { seasons: getSeasons(), base: '/billard/joueur', label: 'Blackball Master', role: 'Joueur' },
  { seasons: getFemmesSeasons(), base: '/femmes/joueur', label: 'Blackball Femmes', role: 'Joueuse' },
  { seasons: getParaSeasons(), base: '/para-billard/joueur', label: 'Para-billard fauteuil', role: 'Joueur' },
  { seasons: getParaMvSeasons(), base: '/para-billard-malvoyants/joueur', label: 'Para-billard malvoyants', role: 'Joueur' },
];
const playerItems: Item[] = [];
for (const c of playerComps) {
  const { entries } = playerSlugs(c.seasons);
  const nameById = new Map<number, string>();
  const seasonById = new Map<number, string>();  // saison la plus récente du joueur (pour la photo)
  for (const s of c.seasons) {
    if (!s.results) continue;
    for (const p of s.results.players as any[]) {
      if (!nameById.has(p.id)) { nameById.set(p.id, p.name); seasonById.set(p.id, s.slug); }
    }
  }
  for (const { id, slug } of entries) {
    const name = nameById.get(id) || slug;
    const photo = photoOf({ name } as any, seasonById.get(id)) || '';
    // Même habillage que la fiche du joueur : photo détourée sur la couleur de son polo (sinon bleu feutre).
    const cutKey = (playerCutouts as Record<string, string>)[String(id)];
    const pc = (playerColors as Record<string, { band: string; band2: string }>)[String(id)];
    playerItems.push({
      t: 'p', url: `${c.base}/${slug}`, title: name, discLabel: c.label,
      color: billardD.colorVar, meta: c.role, sub: 'Fiche carrière', thumb: cutKey ? `/billard/cutouts/thumb/${cutKey}.webp` : photo,
      ...(cutKey ? { cut: true } : {}),
      from: pc ? pc.band : '#1d5176', to: pc ? pc.band2 : '#103349',
      s: norm([name, c.label, c.role, 'joueur joueuse fiche carriere billard blackball'].join(' ')),
    });
  }
}

// Index construit au build : toutes les vidéos + tous les articles + tous les joueurs.
const items: Item[] = [
  ...playerItems,
  ...videos.map((v): Item => {
    const d = getDiscipline(v.discipline);
    return {
      t: 'v',
      url: `/replay/${v.id}`,
      title: niceTitle(v.title),
      discLabel: v.caption || d.label,
      color: d.colorVar,
      meta: v.kicker || 'Replay',
      sub: [v.season, v.category].filter(Boolean).join(' · ') || v.when,
      thumb: v.thumb || '',
      from: d.from,
      to: d.to,
      s: norm([v.title, d.label, d.name, v.caption, v.category, v.season, v.kicker].filter(Boolean).join(' ')),
    };
  }),
  ...articles.map((a): Item => {
    const d = a.data.discipline ? getDiscipline(a.data.discipline as DisciplineSlug) : null;
    const cover = articleCover(a);
    return {
      t: 'a',
      url: `/actualites/${a.id}`,
      title: a.data.title,
      discLabel: d ? d.label : 'Actualité',
      color: d ? d.colorVar : 'var(--accent)',
      meta: 'Article',
      sub: fmtDate(a.data.date),
      thumb: cover?.src || '',
      fb: cover?.fallback,
      from: d ? d.from : '#1E40E5',
      to: d ? d.to : '#0a1a6b',
      s: norm([a.data.title, a.data.excerpt, d?.label, d?.name, 'actualite article magazine'].filter(Boolean).join(' ')),
    };
  }),
];


export const GET: APIRoute = () =>
  new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
