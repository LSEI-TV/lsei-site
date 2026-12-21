import type { APIRoute } from 'astro';
import { allRendezVous, type RendezVous } from '../../../lib/rendezVous';
import { renderRendezVousCard } from '../../../lib/ogCard';

// Couleur (hex) de chaque sport — miroir des variables --c-* de global.css.
const COLOR: Record<string, string> = {
  basket: '#E06A24', billard: '#1E7BE0', palets: '#D2A521', football: '#2E9E52',
  beach: '#0E9BB5', bowling: '#6E4AD1', subbuteo: '#C7305E',
};

// Une image de partage par rendez-vous du programme (titre, dates, lieu, vignette date).
export function getStaticPaths() {
  return allRendezVous().map((r) => ({ params: { slug: r.slug }, props: { r } }));
}

export const GET: APIRoute = async ({ props }) => {
  const r = (props as { r: RendezVous }).r;
  const jpg = await renderRendezVousCard(r, COLOR[r.sport] ?? '#1E7BE0');
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
