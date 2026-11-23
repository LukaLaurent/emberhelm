const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = path.join(__dirname, '..', 'src');
const ctx = { console, Math, Date, Set, Map, JSON, Object, Array, Number, String, setTimeout };
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ['core.js', 'data.js', 'meta.js', 'game.js']) vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), ctx, { filename: f });
const EH = ctx.EH, M = EH.M, D = EH.D;

const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const runs = Number(args.runs || 60);
const dt = Number(args.dt || 1 / 30);
const verbose = !!args.v;

function autoEquip(p) {
  for (const s of p.slots) {
    const best = p.items.filter(it => it.slot === s).sort((a, b) => M.power(b) - M.power(a))[0];
    if (best) p.equip[s] = best.id;
  }
  for (const it of p.items) it.isNew = false;
  M.breakAll(p, 1);
}
function spend(p) {
  let bought = true;
  while (bought) {
    bought = false;
    for (const it of Object.values(M.equipped(p)).sort((a, b) => (a.up || 0) - (b.up || 0))) {
      const c = M.upCost(it);
      if ((it.up || 0) < M.UP_MAX && p.iron >= c.iron && p.embers >= c.embers * 2) { M.upgradeItem(p, it); bought = true; }
    }
    const list = D.UPGRADES.filter(u => M.upgradeLevel(p, u.id) < u.max).sort((a, b) => M.upgradeCost(p, a) - M.upgradeCost(p, b));
    if (list.length && p.embers >= M.upgradeCost(p, list[0])) { M.buyUpgrade(p, list[0].id); bought = true; }
  }
  for (const f of M.claimable(p)) M.claimFeat(p, f.id);
  const owned = Object.keys(p.skills);
  const act = owned.filter(k => D.SKILLS[k].type === 'active').sort((a, b) => M.skillLevel(p, b) - M.skillLevel(p, a));
  p.loadout.a = act.slice(0, 2);
}

function play(p, stage, nm) {
  const G = new EH.Game(p, stage, { nightmare: nm });
  let t = 0;
  const limit = (stage === 9 ? Number(args.endless || 1500) : G.dur + 400);
  while (!G.over && t < limit) {
    if (G.choice) { G.pickRite(G.choice[0]); continue; }
    G.update(dt, EH.Bot(G));
    t += dt;
    if (G.over === 'won' || G.over === 'dead') break;
  }
  if (!G.over) G.over = 'dead';
  const r = G.result();
  r.bossHp = G.boss ? Math.round(G.boss.hp / G.boss.maxHp * 100) : null;
  r.rating = M.rating(p);
  r.relics = JSON.stringify(G.player.relics);
  return r;
}

const p = M.fresh();
const log = [];
let firstClear = {};
for (let i = 0; i < runs; i++) {
  let stage = p.cleared >= 8 ? 9 : p.cleared + 1, nm = false;
  if (p.cleared >= 8) { const s = [1, 2, 3, 4, 5, 6, 7, 8].find(k => !(p.stageBest[k] && p.stageBest[k].nm)); if (s && i % 2 === 0) { stage = s; nm = true; } }
  const r = play(p, stage, nm);
  const res = M.applyRun(p, r);
  autoEquip(p);
  spend(p);
  if (r.won && !firstClear[(nm ? 'nm' : '') + stage]) firstClear[(nm ? 'nm' : '') + stage] = i + 1;
  const line = `run ${String(i + 1).padStart(3)} stage ${nm ? 'N' : ''}${stage} ${r.won ? 'WON ' : 'dead'} t=${String(r.time).padStart(4)} lvl=${String(r.level).padStart(2)} kills=${String(r.kills).padStart(5)} embers=${String(res.embers).padStart(6)} items=${res.kept.length}/${res.kept.length + res.lost.length} boss=${r.bossHp === null ? '-' : r.bossHp + '%'} rating=${r.rating} bank=${p.embers}/${p.iron}`;
  log.push(line);
  console.log(line + (verbose ? ' ' + r.relics : ''));
  if (p.cleared >= 8 && args.stop) break;
}
if (!verbose) console.log(log.join('\n'));
console.log('first clears (run #):', JSON.stringify(firstClear));
console.log('rating', M.rating(p), 'stats', JSON.stringify(M.computeStats(p), (k, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v));
if (args.out) fs.writeFileSync(args.out, JSON.stringify(p));
