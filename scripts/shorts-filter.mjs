// ============================================================
//  Retire les Shorts YouTube d'une liste de vidéos (demande de Marc, 06/12/2026 :
//  aucun Short sur le site). L'API YouTube ne dit pas si une vidéo est un Short ; on
//  interroge l'adresse publique youtube.com/shorts/<id> : 200 = Short, 303 = vidéo
//  normale. Le cookie évite le renvoi vers la page « cookies » de YouTube en Europe.
//  Chaque vidéo n'est testée qu'UNE fois : le résultat est mémorisé dans
//  src/data/cache/shorts.json (commité par le rafraîchissement automatique).
//  Réponse inattendue / panne réseau → la vidéo est gardée et retestée la fois suivante.
//    node scripts/shorts-filter.mjs   → applique le filtre à channel-billard.json
// ============================================================
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MEMO = join(ROOT, 'src', 'data', 'cache', 'shorts.json');

async function probe(id) {
  try {
    const r = await fetch(`https://www.youtube.com/shorts/${id}`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000), headers: { cookie: 'SOCS=CAI; CONSENT=YES+1' } });
    return r.status === 200 ? true : r.status === 303 ? false : null;
  } catch { return null; }
}

export async function dropShorts(list) {
  let memo = { shorts: [], normal: [] };
  try { const m = JSON.parse(readFileSync(MEMO, 'utf8')); memo = { shorts: m.shorts || [], normal: m.normal || [] }; } catch { /* première fois */ }
  const shorts = new Set(memo.shorts);
  const normal = new Set(memo.normal);
  const todo = list.filter((v) => !shorts.has(v.id) && !normal.has(v.id));
  for (let i = 0; i < todo.length; i += 12) {
    await Promise.all(todo.slice(i, i + 12).map(async (v) => {
      const r = await probe(v.id);
      if (r === true) shorts.add(v.id); else if (r === false) normal.add(v.id);
    }));
  }
  if (todo.length) writeFileSync(MEMO, JSON.stringify({ shorts: [...shorts].sort(), normal: [...normal].sort() }), 'utf8');
  const kept = list.filter((v) => !shorts.has(v.id));
  console.log(`shorts : ${todo.length} vidéo(s) testée(s), ${list.length - kept.length} Short(s) retiré(s)`);
  return kept;
}

// Lancé directement : nettoie le snapshot existant.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = join(ROOT, 'src', 'data', 'billard', 'channel-billard.json');
  const kept = await dropShorts(JSON.parse(readFileSync(OUT, 'utf8')));
  writeFileSync(OUT, JSON.stringify(kept, null, 0), 'utf8');
}
