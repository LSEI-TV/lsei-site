import type { APIRoute } from 'astro';
import { getWeekends, type Weekend } from '../../../lib/weekend';
import { renderWeekendCard } from '../../../lib/ogCard';

// Une image de partage par week-end sport : dates, puis ce qui s'est passé (billard, basket, vidéos).
export async function getStaticPaths() {
  return (await getWeekends()).map((w) => ({ params: { date: w.key }, props: { w } }));
}

export const GET: APIRoute = async ({ props }) => {
  const w = (props as { w: Weekend }).w;
  const lines: string[] = [];
  for (const e of w.billard) lines.push(`Billard : ${e.title}${e.city ? `, ${e.city}` : ''}`);
  for (const g of w.basket) lines.push(`Basket : ${g.home} ${g.homeScore} – ${g.awayScore} ${g.away}`);
  const nv = w.resumes.length + w.matches.length;
  if (nv) lines.push(`${nv} vidéo${nv > 1 ? 's' : ''} à revoir`);
  const jpg = await renderWeekendCard({ key: w.key, label: w.label, lines });
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
