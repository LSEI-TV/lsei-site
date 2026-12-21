import type { APIRoute } from 'astro';
import { getSeasons, type Season } from '../../../../../data/billard/seasons';
import { getFemmesSeasons } from '../../../../../data/billard/seasonsFemmes';
import { getMixteSeasons } from '../../../../../data/billard/seasonsMixte';
import { getEspoirSeasons } from '../../../../../data/billard/seasonsEspoir';
import { getJuniorSeasons } from '../../../../../data/billard/seasonsJunior';
import { getVeteranSeasons } from '../../../../../data/billard/seasonsVeteran';
import { getPrestigeSeasons } from '../../../../../data/billard/seasonsPrestige';
import { getParaSeasons } from '../../../../../data/billard/seasonsPara';
import { getParaMvSeasons } from '../../../../../data/billard/seasonsParaMalvoyants';
import { renderSeasonCard } from '../../../../../lib/ogCard';

// Images de partage des pages de saison de billard : /og/saison/<catégorie>/<saison>/<page>.jpg
// <catégorie> = racine des pages (billard, femmes, mixte…) ; <page> = index, classement, joueurs, comparateur.
const CATS: { key: string; comp: string; seasons: () => Season[]; joueurs: string }[] = [
  { key: 'billard', comp: 'Blackball Master', seasons: getSeasons, joueurs: 'Joueurs' },
  { key: 'femmes', comp: 'Blackball Femmes', seasons: getFemmesSeasons, joueurs: 'Joueuses' },
  { key: 'mixte', comp: 'Mixte National', seasons: getMixteSeasons, joueurs: 'Joueurs' },
  { key: 'espoir', comp: 'Espoir', seasons: getEspoirSeasons, joueurs: 'Joueurs' },
  { key: 'junior', comp: 'Junior', seasons: getJuniorSeasons, joueurs: 'Joueurs' },
  { key: 'veteran', comp: 'Vétéran', seasons: getVeteranSeasons, joueurs: 'Joueurs' },
  { key: 'prestige', comp: 'Prestige Vétéran', seasons: getPrestigeSeasons, joueurs: 'Joueurs' },
  { key: 'para-billard', comp: 'Para-billard fauteuil', seasons: getParaSeasons, joueurs: 'Joueurs' },
  { key: 'para-billard-malvoyants', comp: 'Para-billard malvoyants', seasons: getParaMvSeasons, joueurs: 'Joueurs' },
];
const VIEWS = ['index', 'classement', 'joueurs', 'comparateur'] as const;

export function getStaticPaths() {
  return CATS.flatMap((c) => c.seasons().flatMap((s) => VIEWS.map((view) => ({
    params: { cat: c.key, season: s.slug, view },
    props: { comp: c.comp, joueurs: c.joueurs, season: s, view },
  }))));
}

export const GET: APIRoute = async ({ props }) => {
  const { comp, joueurs, season, view } = props as { comp: string; joueurs: string; season: Season; view: string };
  const players = ((season.results?.players as any[]) || []);
  const ranked = players.filter((p) => !p.invite && p.rank != null).sort((a, b) => a.rank - b.rank);
  const viewLabel = view === 'classement' ? 'Le classement officiel FFB'
    : view === 'joueurs' ? `${joueurs === 'Joueuses' ? 'Les joueuses' : 'Les joueurs'} de la saison`
    : view === 'comparateur' ? `Comparez deux ${joueurs.toLowerCase()}`
    : 'Vidéos, classement et statistiques';
  const jpg = await renderSeasonCard({
    competition: comp, seasonLabel: season.label, seasonShort: season.short, view, viewLabel,
    top3: ranked.slice(0, 3).map((p) => ({ name: p.name, points: typeof p.points === 'number' ? p.points : undefined })),
    count: players.length || undefined, countLabel: joueurs,
  });
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
