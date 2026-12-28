// Image de partage d'un article de match : le parquet du basket avec les logos et le score.
import type { APIRoute } from 'astro';
import { matchArticles, type MatchArticle } from '../../../lib/basketMatches';
import { nmClubBy } from '../../../data/basket';
import { assetExists } from '../../../lib/publicAssets';
import { renderAfficheCard } from '../../../lib/ogCard';

export async function getStaticPaths() {
  return (await matchArticles()).map((a) => ({ params: { slug: a.slug }, props: { a } }));
}

export const GET: APIRoute = async ({ props }) => {
  const a = props.a as MatchArticle;
  const side = (slug: string) => {
    const c = nmClubBy(slug);
    return { name: c?.name ?? slug, img: c && assetExists(c.logo) ? c.logo! : null, cut: false };
  };
  const jpg = await renderAfficheCard({
    live: false,
    sport: 'basket',
    kicker: a.cup ? a.compShort.replace(', ', ' · ') : `Nationale 1 · ${a.compShort}`,
    when: a.dateLong,
    sides: [side(a.homeSlug), side(a.awaySlug)],
    score: [a.homeScore, a.awayScore],
  });
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
