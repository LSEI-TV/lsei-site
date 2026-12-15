// Fréquentation RÉELLE de lsei.tv (Cloudflare Web Analytics = visiteurs humains, le
// script beacon ne se charge pas chez les robots) sur les 30 derniers jours.
// Écrit src/data/cache/site-stats.json, lu par le bandeau « LSEI en chiffres » de l'accueil.
//
// Secrets GitHub (créés par Marc, jamais visibles dans le code ni dans les logs) :
//   CLOUDFLARE_ANALYTICS_TOKEN  jeton API Cloudflare, UNE seule permission : Account Analytics → Lecture
//   CLOUDFLARE_ACCOUNT_ID       identifiant du compte Cloudflare
// Sans secret, ou si Cloudflare ne répond pas : on ne touche à rien (dernier chiffre conservé).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const OUT = 'src/data/cache/site-stats.json';
const HOST = 'lsei.tv';
// Comptage fiable des visiteurs UE depuis le 10/12/2026 (avant : mode « exclusion UE » →
// quasi rien). Le chiffre n'est AFFICHÉ qu'une fois 30 jours complets écoulés depuis.
const RELIABLE_SINCE = '2026-12-10';

const TOKEN = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!TOKEN || !ACCOUNT) {
  console.log('Stats site : secrets Cloudflare absents → étape ignorée (chiffre précédent conservé).');
  process.exit(0);
}

const ymd = (d) => d.toISOString().slice(0, 10);
const today = new Date();
// Fenêtre = les 30 jours COMPLETS précédant aujourd'hui (hier inclus, aujourd'hui exclu).
const to = new Date(today.getTime() - 86400000);
const from = new Date(to.getTime() - 29 * 86400000);

const query = `query ($account: string!, $from: Date!, $to: Date!, $host: string!) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(limit: 1, filter: { date_geq: $from, date_leq: $to, requestHost: $host }) {
      count
      sum { visits }
    }
  } }
}`;

try {
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { account: ACCOUNT, from: ymd(from), to: ymd(to), host: HOST } }),
    signal: AbortSignal.timeout(20000),
  });
  const j = await r.json();
  if (!r.ok || j.errors?.length) throw new Error(`HTTP ${r.status} ${JSON.stringify(j.errors || '').slice(0, 300)}`);
  const g = j.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups?.[0];
  const visits = Number(g?.sum?.visits) || 0;
  const pageviews = Number(g?.count) || 0;
  const fullMonth = from.getTime() >= Date.parse(RELIABLE_SINCE + 'T00:00:00Z');
  const out = { visits30d: visits, pageviews30d: pageviews, from: ymd(from), to: ymd(to), fullMonth, updated: today.toISOString() };
  mkdirSync('src/data/cache', { recursive: true });
  writeFileSync(OUT, JSON.stringify(out));
  console.log('Stats site →', JSON.stringify(out));
} catch (e) {
  let prev = '';
  try { prev = readFileSync(OUT, 'utf8'); } catch { /* pas de fichier */ }
  console.error('Stats site non mises à jour (' + e.message + ') — conservé :', prev || 'rien');
  process.exit(0);
}
