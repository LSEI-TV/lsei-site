import type { APIRoute } from 'astro';
import { renderSiteCard, renderAfficheCard } from '../../lib/ogCard';
import { nextDirect } from '../../lib/nextDirect';

// Image de partage de la page d'accueil.
// 01/12/2026 (maquette 1A choisie par Marc) : quand un direct est annoncé, l'AFFICHE du match
// (logos / joueurs détourés, « Bientôt en direct », date et heure) ; sinon la carte « marque » LSEI.
// L'accueil l'appelle avec ?v=<direct> (voir index.astro) pour que Facebook et Cloudflare
// reprennent la nouvelle image à chaque nouveau direct annoncé.
export const GET: APIRoute = async () => {
  const d = await nextDirect();
  const jpg = d
    ? await renderAfficheCard(d)
    : await renderSiteCard('LSEI', 'Le sport en image · Billard, basket, palets, football & plus');
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
