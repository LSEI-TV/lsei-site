import type { APIRoute } from 'astro';
import { playerCatPaths, playerNamePhotoIn } from '../../../../lib/ogPlayers';
import { renderPlayerCard } from '../../../../lib/ogCard';

// Image de partage d'une fiche joueur, par compétition : /og/joueur/<catégorie>/<id>.jpg
export function getStaticPaths() {
  return playerCatPaths();
}

export const GET: APIRoute = async ({ props }) => {
  const { pid, cat } = props as { pid: number; cat: string };
  const { name, photo, subtitle } = playerNamePhotoIn(cat, pid);
  const jpg = await renderPlayerCard(name, photo, subtitle);
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
