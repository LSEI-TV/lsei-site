// ============================================================
//  Titre LISIBLE d'une vidéo à partir de son titre YouTube (audit navigation 01/12/2026).
//  « 🟤 COUPE DE FRANCE PALET DOUBLE | 2026 | 1/2 FINALE | LANRELAS »
//    → « Lanrelas · Coupe de France Palet Double · 1/2 Finale »
//  « 🎱 26-27 | BLACKBALL MASTERS | 1/2 Finale – TN2 | LAMBERT vs COZ »
//    → « Lambert vs Coz · Blackball Masters · 1/2 Finale – TN2 »
//  Règles : l'affiche (« A vs B ») ou, à défaut, le dernier morceau passe en premier ; la saison
//  (26-27, 2026, 2026/2027) et les dates sont retirées ; les mots en MAJUSCULES reprennent une
//  casse normale (les sigles avec chiffres, TN2 ou NM1, restent tels quels). Rien n'est inventé.
// ============================================================
const clean = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, '').replace(/[^\p{L}\p{N})]+$/u, '').trim();
const isSeasonOrDate = (p: string) =>
  /^(\d{2}[-/]\d{2}|\d{4}([-/ ]+\d{4})?|\d{2}\/\d{2}\/\d{4})$/.test(p);

// Sigles gardés en majuscules ; petits mots remis en minuscules (sauf en début de titre).
const ACRONYMS = new Set(['FC', 'AS', 'US', 'CDF', 'CDM', 'FFB', 'FFBB', 'PBA', 'PWBA', 'PFB', 'USA', 'PSG', 'OL', 'OM', 'TV', 'LSEI', 'NM', 'TN', 'BBM', 'RC', 'SC', 'JA', 'ES', 'UFC']);
const SMALL = new Set(['DE', 'DU', 'DES', 'LA', 'LE', 'LES', 'ET', 'EN', 'AU', 'AUX', 'SUR', 'PAR', 'POUR']);

/** « LAMBERT » → « Lambert », « COUPE DE FRANCE » → « Coupe de France » ; « TN2 », « NM1 », « FC », « vs » inchangés. */
export function niceCase(s: string): string {
  let first = true;
  return s.replace(/\p{L}+|[^\p{L}]+/gu, (w) => {
    if (!/\p{L}/u.test(w)) return w;                       // ponctuation, chiffres, espaces
    const isFirst = first; first = false;
    if (!/^[A-ZÀ-ÖØ-Þ]{2,}$/.test(w)) return w;          // mot déjà en casse normale, ou avec chiffres
    if (ACRONYMS.has(w)) return w;
    if (SMALL.has(w) && !isFirst) return w.toLowerCase();
    return w.charAt(0) + w.slice(1).toLowerCase();
  });
}

export function niceTitle(title: string): string {
  const parts = (title || '').split('|').map(clean).filter((p) => p && !isSeasonOrDate(p));
  if (!parts.length) return niceCase(clean(title || ''));
  const head = parts.find((p) => /\svs?\.?\s/i.test(p)) ?? parts[parts.length - 1];
  const rest = parts.filter((p) => p !== head);
  // Un morceau déjà écrit en casse normale (« Pays de Fougères Basket vs JSA Bordeaux ») reste tel quel ;
  // seuls les morceaux tout en MAJUSCULES (hors « vs ») sont remis en casse normale.
  const fix = (p: string) => (/\p{Ll}/u.test(p.replace(/\bvs?\.?\b/gi, '')) ? p : niceCase(p));
  return [head, ...rest].map(fix).join(' · ');
}
