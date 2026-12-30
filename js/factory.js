'use strict';
/* 工業: 建築・搬送・加工・電力/魔力・売却。描画には依存しない。 */
var fx = () => {}, sfx = () => {}, note = () => {}; // 描画側が差し替える
let G = null;
let uid = 1;
// マップは訪れたときに生成する。G.areas には生成済みのマップだけが入る
function area(i){let a = G.areas.find(q => q.i === i);if (!a){a = genArea(i,G.seed);addCore(a);G.areas.push(a);}return a;}
let cA = null, cL = null;const cur = () => cA && cA.i === G.cur && cL === G.areas ? cA : (cL = G.areas,cA = area(G.cur));
const isOpen = i => i < G.unl || !!G.open[i];
const cnt = t => G.areas.reduce((s,a) => s + a.ms.filter(m => m.t === t).length, 0);
const beltCnt = () => G.areas.reduce((s,a) => s + a.belts.length, 0);

/* ---------- 効果の集計 ---------- */
function eff(k){let v = 0;for (const id in G.res) v += RESEARCH[id].eff[k] || 0;const p = G.pl;for (const s of ['armor','charm']){const g = GEAR[p.eq[s]];if (g) v += g.eff[k] || 0;}return v;}
let EFF = {};
function recalc(){for (const k of ['mine','fine','reveal','parts','proc','auto','atk','tdmg','bag','sell','def','hp','mp','mreg','pick','dig','rep','drop']) EFF[k] = eff(k);
  const p = G.pl, s = p.sp;p.mhp = 100 + s.hp*12 + EFF.hp + (p.lv-1)*6;p.mmp = 60 + s.mp*10 + EFF.mp + (p.lv-1)*2;p.hp = Math.min(p.hp,p.mhp);p.mp = Math.min(p.mp,p.mmp);
  for (const a of G.areas) for (const m of a.ms) mstat(m);}
const unlocked = id => {const d = M[id];return !d.res || !!G.res[d.res];};
const recipeOk = r => !r.res || !!G.res[r.res];

/* ---------- 所持品 ---------- */
const bagCap = () => 250 + EFF.bag;
const bagN = () => {let n = 0;for (const k in G.inv) n += G.inv[k];return n;};
function give(id,n){const f = Math.min(n, bagCap() - bagN());if (f > 0){G.inv[id] = (G.inv[id] || 0) + f;G.seenItems[id] = G.seenItems[baseOf(id)] = 1;}return Math.max(0,f);}
function take(o,id,n){const h = o[id] || 0, k = Math.min(h,n);if (k > 0){o[id] = h - k;if (o[id] <= 0) delete o[id];}return k;}
// 品質違いをまとめて数える・使う(hi=true は良い品質から)。使った分の品質の合計を q で返す
const nOf = (o,b) => (o[b] || 0)+(o[b+'+1'] || 0)+(o[b+'+2'] || 0);
function takeQ(o,b,n,hi){let g = 0, q = 0;for (const k of hi ? [2,1,0] : [0,1,2]){const t = take(o,k ? b+'+'+k : b,n-g);g += t;q += t*k;}return {n:g,q};}
// 平均品質 v(0〜2)から実際の品質を決める
const rollQ = v => {const f = Math.floor(v);return clamp(f+(Math.random() < v-f ? 1 : 0),0,2);};
const add1 = (o,id,n = 1) => {o[id] = (o[id] || 0)+n;};
const qBonus = m => .04+(m.d.kind === 'mine' ? EFF.fine : 0)+(m.lv-1)*.06+.2*m.mods.filter(x => x === 'fine').length;
const sum = o => {let n = 0;for (const k in o) n += o[k];return n;};
// 建築・研究素材は所持品と現在エリアの倉庫から使う
function have(id){let n = nOf(G.inv,id);for (const m of cur().ms) if (m.d.kind === 'store') n += nOf(m.out,id);return n;}
function lackOf(mat){for (const k in mat || {}) if (have(k) < mat[k]) return `${ITEMS[k].n}が${mat[k]-have(k)}個足りない`;return null;}
function consume(mat){for (const k in mat || {}){let n = mat[k];n -= takeQ(G.inv,k,n).n;for (const m of cur().ms){if (!n) break;if (m.d.kind === 'store') n -= takeQ(m.out,k,n).n;}}}
function pay(n){G.money -= n;G.st.spent += n;G.st.minOut += n;}
function earn(n,auto){G.money += n;G.st.earned += n;G.st.minIn += n;if (auto) G.st.autoSold += n;}
const price = id => ITEMS[id].p * (1 + EFF.sell) * (G.ev && G.ev.id === 'trader' ? 1.25 : 1);
function sellInv(id,n){const k = take(G.inv,id,n);if (!k) return 0;const v = Math.round(price(id)*k);earn(v);G.st.soldN += k;add1(G.st.sold,baseOf(id),k);return v;}
function dropAt(a,id,n,x,y){if (n <= 0) return;
  for (const d of a.drops) if (d.id === id && Math.abs(d.x-x) < .8 && Math.abs(d.y-y) < .8 && d.age > .6 && !d.dr){d.n += n;return;}
  const an = Math.random()*6.283, s = .8 + Math.random();a.drops.push({id,n,x,y,z:.3,vx:Math.cos(an)*s,vy:Math.sin(an)*s,vz:3,age:0});}

/* ---------- 設備の性能 ---------- */
function mstat(m){
  const d = m.d, L = 1 + (m.lv-1)*.25, c = p => m.mods.filter(x => x === p).length;
  m.speed = L * (1 + .25*c('speed')) * (d.kind === 'proc' ? 1 + EFF.proc : 1) * (d.kind === 'mine' ? 1 + EFF.mine : 1);
  m.eco = Math.pow(.7,c('eco')) * (1 + (m.lv-1)*.12);m.cap = Math.round((d.cap || 0) * (1 + c('cap')) * (1 + (m.lv-1)*.2));
  const mh = Math.round(d.hp * (1 + (m.lv-1)*.25) * (1 + .6*c('dura')));if (m.mhp && mh > m.mhp && m.hp > 0) m.hp += mh - m.mhp;m.mhp = mh;m.hp = Math.min(m.hp,mh);
  m.rng = (d.range || 0) * (1 + .2*c('range')) * (d.kind === 'turret' ? 1 + (m.lv-1)*.04 : 1);m.dmg = (d.dmg || 0) * L * (1 + EFF.tdmg);m.splash = c('splash') > 0;
}
const upCost = m => Math.round(m.d.p * .7 * m.lv);

/* ---------- 建築 ---------- */
function rot(px,py,dir){return dir === 0 ? [px,py] : dir === 1 ? [-py,px] : dir === 2 ? [-px,-py] : [py,-px];}
function outCell(m){const s = m.d.s, c = s/2, off = s === 2 ? -.5 : 0, [x,y] = rot(off, -c - .5, m.dir);return [Math.floor(m.x+c+x), Math.floor(m.y+c+y)];}
// 差し替え: 搬送路どうし、または柵・壁の上に門。refOf は差し替える旧設備の返金額
const swaps = (d,e) => !!(d.gate && e && !e.belt && e.d.kind === 'wall' && !e.d.gate);
const refOf = (d,e) => !e ? 0 : e.belt ? e.d.p : swaps(d,e) ? Math.round(e.d.p*.75) : 0;
function canPlace(a,t,x,y,dir,ignore){
  const d = M[t], s = d.s;let vein = 0;
  if (!unlocked(t)) return `研究「${RESEARCH[d.res].n}」が必要`;
  for (let Y = y; Y < y+s; Y++) for (let X = x; X < x+s; X++){
    if (!inb(X,Y)) return 'エリアの外には置けない';const i = idx(X,Y), tr = a.ter[i], o = a.obj[i];
    if (d.kind === 'found'){if (tr !== d.on) return d.on === 3 ? '水場にだけ敷ける' : '溶岩にだけ敷ける';if (a.fnd[i]) return 'すでに基礎がある';continue;}
    if (o && !(d.clear && (o === O_TREE || o === O_ROCK))) return o === O_TREE ? '木が邪魔。撤去モードで伐採できる' : o === O_ROCK ? '岩が邪魔。撤去モードで除去できる' : 'ここには置けない';
    if ((tr === T_WATER || tr === T_LAVA) && !a.fnd[i]) return tr === T_WATER ? '水場には水上基礎が必要' : '溶岩には耐熱基礎が必要';
    if (tr === T_FLOOR) return '遺跡の床には設置できない';
    if (tr === T_ROCK && !ROCK_OK[d.kind]) return '岩場では整地が必要。撤去モードで整地できる';
    const e = a.ent[i];if (e && e !== ignore && !(BELTISH[d.kind] && e.belt) && !(!ignore && swaps(d,e))) return e.core ? '拠点施設と重なっている' : `${e.d.n}と重なっている`;
    if (a.vt[i] && a.va[i] > 0){if (d.kind === 'mine'){if (VEIN_TIER[a.vt[i]] <= d.tier) vein++;else if (!vein) vein = -1;}else if (!BELTISH[d.kind]) return '鉱脈の上には採掘機と搬送路だけ置ける';}
    if (a.i === G.cur && !BELTISH[d.kind] && !d.gate && Math.abs(G.pl.x-X-.5) < .75 && Math.abs(G.pl.y-Y-.5) < .75) return '自分が立っている場所には置けない';
    for (const c of a.chests) if (Math.floor(c.x) === X && Math.floor(c.y) === Y) return '宝箱がある';
  }
  if (d.kind === 'wall' && a.i === G.cur && a.mobs.some(e => e.hp > 0 && Math.abs(e.x-x-.5) < .5+e.r*.7 && Math.abs(e.y-y-.5) < .5+e.r*.7)) return '魔物がいる場所には置けない';
  if (d.kind === 'mine' && vein <= 0) return vein < 0 ? 'この鉱脈には上位の採掘機が必要' : '鉱脈の上に置く必要がある';
  return null;
}
function costOf(t){return {p:M[t].p,mat:M[t].mat};}
function mkEnt(t,x,y,dir){
  const d = M[t], b = !!BELTISH[d.kind], m = {id:uid++,t,d,x,y,dir,hp:d.hp,mhp:d.hp};
  if (b){m.belt = 1;m.items = [];m.rr = 0;m.sr = 0;m.blk = 0;if (d.kind === 'split') m.set = {mode:'equal'};if (d.kind === 'sort') m.set = {f:{0:[],1:[],3:[]},def:0};return m;}
  Object.assign(m,{lv:1,mods:[],inp:{},out:{},rec:null,busy:null,pg:0,st:'idle',why:'',on:true,pri:d.pr,set:{},fuel:0,anim:0,cool:0,ang:-Math.PI/2+dir*Math.PI/2,util:0});
  if (d.kind === 'proc') m.rec = Object.values(RECIPES).find(r => r.m === t && recipeOk(r) && r.rank <= 1).id;
  if (d.kind === 'sell') m.set = {rule:{}};
  if (d.kind === 'store') m.set = {emit:true,only:null};
  if (d.kind === 'turret' || d.kind === 'golem') m.set = {tgt:'near'};
  if (d.kind === 'transfer') m.set = {mode:'send',ch:1};
  if (d.kind === 'barrier') m.sh = d.shield;
  if (d.kind === 'batt') m.store = 0;
  if (d.kind === 'mgen') m.store = 0;
  mstat(m);return m;
}
function attach(a,m){
  for (let Y = m.y; Y < m.y+m.d.s; Y++) for (let X = m.x; X < m.x+m.d.s; X++) a.ent[idx(X,Y)] = m;
  (m.belt ? a.belts : a.ms).push(m);relink(a,m.x,m.y,m.d.s);a.dirty = true;
}
function detach(a,m){
  for (let Y = m.y; Y < m.y+m.d.s; Y++) for (let X = m.x; X < m.x+m.d.s; X++) if (a.ent[idx(X,Y)] === m) a.ent[idx(X,Y)] = null;
  const l = m.belt ? a.belts : a.ms, i = l.indexOf(m);if (i >= 0) l.splice(i,1);relink(a,m.x,m.y,m.d.s);a.dirty = true;
}
// 設置。費用を払い、同じマスの旧搬送路は差し替える。
// 大きな建物の敷地を片づける。木材・石材は所持品へ、入りきらない分と落ちていた物はプレイヤーの足元へ
function clearArea(a,d,x,y){if (!d.clear) return;for (let Y = y; Y < y+d.s; Y++) for (let X = x; X < x+d.s; X++){const i = idx(X,Y), o = a.obj[i];if (o !== O_TREE && o !== O_ROCK) continue;a.obj[i] = 0;a.diff.obj[i] = 0;a.repaint && a.repaint(X,Y);const id = o === O_TREE ? 'wood' : 'stone', n = o === O_TREE ? 3 : 4;dropAt(a,id,n-give(id,n),G.pl.x,G.pl.y);}
  for (const q of a.drops) if (q.x >= x && q.x < x+d.s && q.y >= y && q.y < y+d.s){q.x = G.pl.x;q.y = G.pl.y;}}
function build(a,t,x,y,dir,free){
  const d = M[t], why = canPlace(a,t,x,y,dir);if (why) return why;
  const old = a.ent[idx(x,y)];
  if (old && old.belt && old.t === t && old.dir === dir) return 'すでに同じ搬送路がある';
  const ref = refOf(d,old);
  if (!free){if (G.money + ref < d.p) return `資金が${fmt(d.p-ref-G.money)}足りない`;const l = lackOf(d.mat);if (l) return l;pay(d.p-ref);consume(d.mat);}
  if (d.kind === 'found'){a.fnd[idx(x,y)] = d.on === 3 ? 1 : 2;a.repaint && a.repaint(x,y);return null;}
  clearArea(a,d,x,y);const m = mkEnt(t,x,y,dir);
  if (old && old.belt){m.items = old.items.slice(0,d.cap);for (const it of old.items.slice(d.cap)) dropAt(a,it.id,1,x+.5,y+.5);if (d.kind !== 'belt') for (const it of m.items){it.out = -1;if (d.kind === 'cross') it.out = (it.from+2)%4;}else for (const it of m.items){it.out = dir;if (it.from === dir) it.from = (dir+2)%4;}detach(a,old);}
  else if (swaps(d,old)) detach(a,old);
  attach(a,m);return null;
}
function contents(m){const o = {};const add = s => {for (const k in s) o[k] = (o[k] || 0) + s[k];};if (m.belt) for (const i of m.items) o[i.id] = (o[i.id] || 0) + 1;else {add(m.inp);add(m.out);if (m.busy) add(RECIPES[m.busy].i);}return o;}
// 撤去。内部資源は所持品へ、入りきらない分は地面へ落とす。
function demolish(a,m,rate = .75){
  if (m.core) return '拠点施設は撤去できない';
  const c = contents(m);for (const k in c){const g = give(k,c[k]);dropAt(a,k,c[k]-g,m.x+m.d.s/2,m.y+m.d.s/2);}
  for (const p of m.mods || []) G.parts[p] = (G.parts[p] || 0) + 1;
  G.money += Math.round(m.d.p * (m.belt ? 1 : rate));
  if (rate === 1) for (const k in m.d.mat || {}){const g = give(k,m.d.mat[k]);dropAt(a,k,m.d.mat[k]-g,m.x+.5,m.y+.5);}
  detach(a,m);return null;
}
function moveEnt(a,m,x,y,dir){const why = canPlace(a,m.t,x,y,dir,m);if (why) return why;detach(a,m);clearArea(a,m.d,x,y);m.x = x;m.y = y;const dd = (dir - m.dir + 4) % 4;m.dir = dir;if (m.belt) for (const it of m.items){it.from = (it.from+dd)%4;if (it.out >= 0) it.out = (it.out+dd)%4;}attach(a,m);return null;}
function clearCell(a,x,y){ // 伐採・岩石除去・整地
  const i = idx(x,y), o = a.obj[i];
  if (o === O_TREE || o === O_ROCK){a.obj[i] = 0;a.diff.obj[i] = 0;dropAt(a,o === O_TREE ? 'wood' : 'stone',o === O_TREE ? 3 : 4,x+.5,y+.5);a.repaint && a.repaint(x,y);return null;}
  if (!o && a.ter[i] === T_ROCK && !a.vt[i]){if (G.money < 20) return '整地には20必要';pay(20);a.ter[i] = T_SOIL;a.diff.ter[i] = T_SOIL;a.repaint && a.repaint(x,y);return null;}
  return '撤去できるものがない';
}

/* ---------- 搬送路の接続(変更セルと隣接のみ再計算) ---------- */
function relink(a,x,y,s){for (let Y = y-1; Y <= y+s; Y++) for (let X = x-1; X <= x+s; X++) if (inb(X,Y)){const e = a.ent[idx(X,Y)];if (e && e.belt) linkCell(a,e);}
  const seen = new Set();for (let Y = y-3; Y <= y+s+2; Y++) for (let X = x-3; X <= x+s+2; X++) if (inb(X,Y)){const e = a.ent[idx(X,Y)];if (e && !e.belt && !e.core && !seen.has(e)){seen.add(e);linkMachine(a,e);}}}
const outsOf = c => {const k = c.d.kind;return k === 'split' || k === 'sort' ? [c.dir,(c.dir+3)%4,(c.dir+1)%4] : k === 'cross' ? [0,1,2,3] : [c.dir];};
function takesFrom(c,side){const k = c.d.kind;if (k === 'cross') return true;if (k === 'split' || k === 'sort') return side === (c.dir+2)%4;return side !== c.dir;}
function sideAccept(m,x,y){ // 設備mのセル(x,y)側の面が入力口か。x,yは設備の外側のセル
  if (!m.d.ins) return false;const s = m.d.s;const side = y < m.y ? 0 : x >= m.x+s ? 1 : y >= m.y+s ? 2 : 3;return m.d.ins.includes((side-m.dir+4)%4);}
function linkCell(a,c){
  c.feeds = [];c.tg = [null,null,null,null];c.mask = 0;
  const outs = outsOf(c);
  for (let d = 0; d < 4; d++){
    const X = c.x+DX[d], Y = c.y+DY[d];if (!inb(X,Y)) continue;const e = a.ent[idx(X,Y)];if (!e) continue;const op = (d+2)%4;
    if (e.belt){
      if (takesFrom(c,d) && outsOf(e).includes(op)){
        c.feeds.push({e,d,op});}
      if (outs.includes(d) && takesFrom(e,op)) c.tg[d] = e;
    } else if (!e.core){
      if (e.d.out && takesFrom(c,d)){const [ox,oy] = outCell(e);if (ox === c.x && oy === c.y && e.dir === op) c.feeds.push({e,d,m:1});}
      if (outs.includes(d) && sideAccept(e,c.x,c.y)) c.tg[d] = e;
    }
  }
  // 交差機は入ってくる側だけを経路とみなす
  for (const f of c.feeds) if (!(f.e.belt && f.e.d.kind === 'cross' && !crossFlows(a,f.e,f.op))) c.mask |= 1 << f.d;
  if (c.d.kind !== 'cross') for (const o of outs) c.mask |= 1 << o;else c.mask = 15;
  c.inMask = 0;for (const f of c.feeds) c.inMask |= 1 << f.d;
  for (const it of c.items) if (c.d.kind !== 'belt' && c.d.kind !== 'merge' && it.out >= 0 && !c.tg[it.out]){it.out = c.d.kind === 'cross' ? it.out : -1;it.p = Math.min(it.p,c.d.kind === 'cross' ? 1 : .5);}
}
function crossFlows(a,c,out){const s = (out+2)%4, X = c.x+DX[s], Y = c.y+DY[s], e = inb(X,Y) ? a.ent[idx(X,Y)] : null;return !!e && (e.belt ? outsOf(e).includes(out) : !!e.d.out && outCell(e)[0] === c.x && outCell(e)[1] === c.y);}
function linkMachine(a,m){
  m.feeds = [];const s = m.d.s;
  if (m.d.ins) for (let k = 0; k < s; k++) for (const [X,Y,op] of [[m.x+k,m.y-1,2],[m.x+s,m.y+k,3],[m.x+k,m.y+s,0],[m.x-1,m.y+k,1]]){if (!inb(X,Y)) continue;const e = a.ent[idx(X,Y)];if (e && e.belt && outsOf(e).includes(op) && sideAccept(m,X,Y)) m.feeds.push({e,op});}
  m.tgt = null;m.outBelt = null;
  if (m.d.out){const [X,Y] = outCell(m), e = inb(X,Y) ? a.ent[idx(X,Y)] : null;if (e){if (e.belt){if (takesFrom(e,(m.dir+2)%4)) m.outBelt = e;}else if (!e.core){const bx = X-DX[m.dir], by = Y-DY[m.dir];if (sideAccept(e,bx,by)) m.tgt = e;}}}
  m.adj = [];if (m.d.kind === 'sell'){const st = new Set();for (let k = 0; k < s; k++) for (const [X,Y] of [[m.x+k,m.y-1],[m.x+s,m.y+k],[m.x+k,m.y+s],[m.x-1,m.y+k]]) if (inb(X,Y)){const e = a.ent[idx(X,Y)];if (e && !e.belt && e.d && e.d.kind === 'store') st.add(e);}m.adj = [...st];}
}

/* ---------- 搬送シミュレーション ---------- */
const laneOf = (c,from) => c.d.kind === 'cross' ? from % 2 : 0;
function room(c,from){
  if (c.hp <= 0) return false;const cap = c.d.cap;
  if (c.d.kind === 'cross'){let n = 0, last = 9;const l = from % 2;for (const i of c.items) if (i.from % 2 === l){n++;if (i.from === from) last = Math.min(last,i.p);}return n < cap && last >= 1/cap;}
  if (c.items.length >= cap) return false;const l = c.items[c.items.length-1];return !l || l.p >= 1/cap;
}
function pushItem(c,id,from,p){const k = c.d.kind, it = {id,p,from,out:k === 'split' || k === 'sort' ? -1 : k === 'cross' ? (from+2)%4 : c.dir,v:0};
  if (k === 'cross'){let i = c.items.length;while (i > 0 && c.items[i-1].p < p) i--;c.items.splice(i,0,it);}else c.items.push(it);}
function accepts(t,id,op){return t.belt ? room(t,op) : t.hp > 0 && mAccept(t,id);}
function chooseOut(c,it){
  const o = outsOf(c), ok = d => c.tg[d] && accepts(c.tg[d],it.id,(d+2)%4);
  if (c.d.kind === 'sort'){const s = c.set;const q = qOf(it.id), b = baseOf(it.id);
    // 優先順: 上質・極上の指定 → 資源 → 分類 → 並の指定
    for (const k of [q ? '@'+q : null,b,'#'+ITEMS[b].tag,q ? null : '@0']) if (k) for (const r of [0,3,1]) if (s.f[r] && s.f[r].includes(k)) return (c.dir+r)%4;return (c.dir+s.def)%4;}
  if (c.set.mode === 'prio'){for (const d of o) if (ok(d)) return d;return -1;}
  if (c.set.mode === 'free'){let b = -1, bn = 1e9;for (const d of o) if (ok(d)){const t = c.tg[d], n = t.belt ? t.items.length/t.d.cap : sum(t.inp)/(t.cap || 1);if (n < bn){bn = n;b = d;}}return b;}
  for (let k = 0; k < 3; k++){const d = o[(c.sr+k)%3];if (ok(d)){c.sr = (c.sr+k+1)%3;return d;}}return -1;
}
function tickBelts(a,dt){
  let mx = 1;for (const c of a.belts) if (c.d.sp > mx) mx = c.d.sp;
  const n = Math.max(1,Math.ceil(mx*BELT_BASE*dt/.8));for (let k = 0; k < n; k++) stepBelts(a,dt/n);
}
function stepBelts(a,dt){
  for (const c of a.belts){
    const its = c.items;if (!its.length){c.blk = 0;continue;}
    c.run = c.hp > 0 && c.pow;if (!c.run){for (const i of its) i.v = 0;continue;}
    const sp = c.d.sp*BELT_BASE, gap = 1/c.d.cap, k = c.d.kind, last = [9,9,9,9], hold = its[0].p >= 1; // hold: 前回も先へ渡せず端で待っている
    for (let i = 0; i < its.length; i++){
      const it = its[i], ln = k === 'cross' ? it.from : 0;
      if (it.out < 0 && it.p >= .5 - 1e-6 && i === 0) it.out = chooseOut(c,it);
      let lim = it.out < 0 ? .5 : (c.tg[it.out] ? 1 + sp*dt : 1);if (it.p > 1) it.p = 1;
      lim = Math.min(lim,last[ln]-gap);
      const np = Math.max(it.p,Math.min(it.p + sp*dt,lim));it.v = (np-it.p)/dt;it.p = np;last[ln] = np > 1 ? 1 : np;
    }
    c.blk = hold || its[0].v < sp*.2 ? c.blk + dt : 0;
  }
  // 受け取り側が順番に引き取る(合流の公平性・逆流防止)
  for (const c of a.belts){
    if (c.hp <= 0 || !c.pow) continue;const F = c.feeds, L = F.length;if (!L) continue;
    for (let k = 0; k < L; k++){
      const f = F[(c.rr+k)%L];if (!room(c,f.d)) {if (c.d.kind === 'cross') continue;break;}
      if (f.m){const id = pickOut(f.e);if (id && f.e.hp > 0 && f.e.on){take(f.e.out,id,1);pushItem(c,id,f.d,0);f.e.puff = 1;c.rr = (c.rr+k+1)%L;if (c.d.kind !== 'cross') break;}continue;}
      const s = f.e;if (!s.items.length || s.hp <= 0 || !s.pow) continue;
      const j = readyIdx(s,f.op);if (j < 0) continue;
      const it = s.items[j];s.items.splice(j,1);pushItem(c,it.id,f.d,clamp(it.p-1,0,.5));G.st.moved++;c.rr = (c.rr+k+1)%L;if (c.d.kind !== 'cross') break;
    }
  }
}
function readyIdx(s,op){if (s.d.kind !== 'cross') return s.items[0].out === op && s.items[0].p >= 1-1e-6 ? 0 : -1;return s.items.findIndex(i => i.out === op && i.p >= 1-1e-6);}
function pickOut(m){if (m.d.kind === 'store'){if (!m.set.emit) return null;if (m.set.only){for (const q of [0,1,2]){const k = qid(m.set.only,q);if (m.out[k]) return k;}return null;}}if (m.d.kind === 'transfer' && m.set.mode === 'send') return null;for (const k in m.out) return k;return null;}
// 搬出先がない設備を、隣の搬送路や設備へつながる向きに直せるなら、その向きを返す(なければ -1)
function findTurn(a,m){if (m.belt || m.core || !m.d.out || m.d.kind === 'store' || m.outBelt || m.tgt) return -1;
  for (const belt of [true,false]) for (const k of [1,3,2]){const dir = (m.dir+k)%4, [X,Y] = outCell({d:m.d,x:m.x,y:m.y,dir}), e = inb(X,Y) ? a.ent[idx(X,Y)] : null;if (!e || e === m || e.core) continue;if (belt ? e.belt && takesFrom(e,(dir+2)%4) : ['store','sell'].includes(e.d.kind) && sideAccept(e,X-DX[dir],Y-DY[dir])) return dir;}
  return -1;}
// 搬送路の終点が荷物を渡せない相手に当たっているとき、その相手を返す
function deadEnd(a,c){if (!c.belt || c.d.kind !== 'belt' || c.tg[c.dir]) return null;const X = c.x+DX[c.dir], Y = c.y+DY[c.dir], e = inb(X,Y) ? a.ent[idx(X,Y)] : null;return e && !e.belt ? e : null;}
// 搬送路・分岐などで資源が止まっている原因が「先がない・向きが逆・行き先が満杯」なら返す
function jam(a,c){
  if (!c.belt || c.hp <= 0 || !c.pow || c.blk < 2 || !c.items[0]) return null;const it = c.items[0], o = it.out < 0 ? c.dir : it.out, X = c.x+DX[o], Y = c.y+DY[o], e = inb(X,Y) ? a.ent[idx(X,Y)] : null, D = ['上','右','下','左'][o];
  if (!e) return {k:'open',s:`${c.d.n}の出口(${D})の先に何もないので、資源が止まっている。先に搬送路をつなぐか、倉庫か売却装置を置こう。`};
  if (e.belt && !c.tg[o]) return {k:'rev',s:`${c.d.n}の出口(${D})の先にある${e.d.n}の向きが合わず、資源が止まっている。流したい方向へなぞって引き直そう。`};
  if (e.d.kind === 'store' && c.tg[o] && e.hp > 0 && sum(e.out) >= e.cap) return {k:'full',m:e,s:`${e.d.n}が満杯で、搬送路が止まっている。${e.d.n}を押して取り出すか、隣に売却装置を置いて自動で売ろう。`};
  return null;}
function outWhy(m){return m.outBelt || m.tgt ? '搬出先が満杯で送り出せない。' : findTurn(cur(),m) >= 0 ? '矢印の向きが搬送路に合っていない。「搬送路に向ける」で直せる。' : '矢印の先に搬送路や設備がつながっていない。';}
function beltWhy(c){
  if (c.hp <= 0) return ['故障','壊れている。修理が必要。'];
  if (!c.pow) return ['電力不足','電力網につながっていないか、発電量が足りない。'];
  const it = c.items[0];if (!it) return ['待機中','運ぶ資源を待っている。'];
  if (c.blk < .6) return ['稼働中','資源を運んでいる。'];
  const o = it.out < 0 ? c.dir : it.out, X = c.x+DX[o], Y = c.y+DY[o], e = inb(X,Y) ? cur().ent[idx(X,Y)] : null;
  if (e && e.core) return ['出力待ち','拠点は搬送路の荷物を受け取れない。手前に倉庫か売却装置を置こう。'];
  if (!e) return ['出力待ち','先に続く搬送路や設備がない。'];
  if (!c.tg[o]) return ['出力待ち',e.belt ? '先の搬送路が逆向きのため流せない。' : `${e.d.n}のこの面には入力口がない。`];
  let p = c, n = 0;const seen = new Set();while (p && p.belt && !seen.has(p)){seen.add(p);n++;p = p.tg[p.items[0] ? (p.items[0].out < 0 ? p.dir : p.items[0].out) : p.dir];}
  if (p === c && p.belt) return ['出力待ち',`循環路(${n}マス)が満杯で動けない。一部を取り出す必要がある。`];
  if (!e.belt) return ['出力待ち',`${e.d.n}が${ITEMS[it.id].n}を受け取れない(${e.why || '満杯か対象外'})。`];
  return ['出力待ち','下流が満杯。'];
}

/* ---------- 電力・魔力ネットワーク ---------- */
function rebuildNets(a){
  const par = new Map(), find = k => {let r = k;while (par.get(r) !== r) r = par.get(r);while (par.get(k) !== r){const n = par.get(k);par.set(k,r);k = n;}return r;}, uni = (x,y) => {par.set(find(x),find(y));};
  const all = [...a.belts,...a.ms];for (const e of all) par.set(e,e);
  for (const c of a.belts) for (let d = 0; d < 4; d++){const X = c.x+DX[d], Y = c.y+DY[d];if (inb(X,Y)){const e = a.ent[idx(X,Y)];if (e && !e.core && e.hp > 0 && c.hp > 0) uni(c,e);}}
  const reach = (m,r,fn) => {const s = m.d.s;for (let Y = m.y-r; Y < m.y+s+r; Y++) for (let X = m.x-r; X < m.x+s+r; X++) if (inb(X,Y)){const e = a.ent[idx(X,Y)];if (e && e !== m && !e.core && e.hp > 0) fn(e);}};
  for (const m of a.ms) if (m.hp > 0 && (m.d.kind === 'gen' || m.d.kind === 'relay' || m.d.kind === 'batt')) reach(m,m.d.range,e => uni(m,e));
  const nets = new Map(), get = r => {if (!nets.has(r)) nets.set(r,{b:[],g:[],s:[],u:[],n:0,cap:0,want:0,used:0,sto:0,stoM:0});return nets.get(r);};
  for (const e of all){const n = get(find(e));e.net = n;n.n++;if (e.belt) n.b.push(e);else if (e.d.kind === 'gen') n.g.push(e);else if (e.d.kind === 'batt') n.s.push(e);else if (e.d.e) n.u.push(e);}
  a.nets = [...nets.values()];
  // 魔力網
  const mp = new Map(), mf = k => {let r = k;while (mp.get(r) !== r) r = mp.get(r);return r;};
  const src = a.ms.filter(m => m.hp > 0 && (m.d.kind === 'mgen' || m.d.kind === 'mrelay'));for (const m of a.ms) mp.set(m,m);
  for (const m of src) reach(m,m.d.range,e => {if (!e.belt && (e.d.mn || e.d.kind === 'mgen' || e.d.kind === 'mrelay')) mp.set(mf(m),mf(e));});
  const mn = new Map();for (const m of a.ms) if (m.d.mn || m.d.kind === 'mgen' || m.d.kind === 'mrelay'){const r = mf(m);if (!mn.has(r)) mn.set(r,{g:[],u:[],cap:0,want:0,used:0});const n = mn.get(r);m.mnet = n;if (m.d.kind === 'mgen') n.g.push(m);else if (m.d.mn) n.u.push(m);}
  a.mnets = [...mn.values()];for (const m of a.ms) if (m.d.mn && !m.mnet) m.mnet = null;
  a.dirty = false;
}
function burn(g,load,dt){ // 負荷に応じて燃料を消費
  if (g.fuel <= 0){for (const k in g.inp){take(g.inp,k,1);g.fuel = g.d.fuel[baseOf(k)]*QUAL[qOf(k)].fuel;stat('cons',k,1);break;}}
  g.load = load;if (g.fuel > 0){g.fuel = Math.max(0,g.fuel - dt*load);g.anim += dt*load*1.4;}
}
function solve(a,dt){
  for (const n of a.nets){
    let cap = 0;for (const g of n.g){g.can = g.hp > 0 && g.on && (g.fuel > 0 || sum(g.inp) > 0) ? g.d.gen*g.speed : 0;cap += g.can;}
    let sto = 0, stoM = 0;for (const s of n.s) if (s.hp > 0){sto += s.store;stoM += s.d.store;}
    let act = 0, bn = 0;for (const c of n.b){const q = c.items.length ? c.d.e : c.d.e*.1;bn += q;act++;}
    const avail = cap + sto/dt;let used = 0, want = 0, bOk = false;const us = n.u;
    for (let p = 0; p < 4; p++){
      if (p === 1){want += bn;if (avail > 0 && used + bn <= avail + 1e-6){used += bn;bOk = true;}}
      for (const m of us) if (m.pri === p){m.pok = false;if (!m.want) continue;const e = m.d.e*m.eco;want += e;if (avail > 0 && used + e <= avail + 1e-6){m.pok = true;used += e;}}
    }
    for (const c of n.b) c.pow = bOk;
    let ch = 0;const fromGen = Math.min(used,cap);
    if (used > cap){let need = (used-cap)*dt;for (const s of n.s){if (s.hp <= 0) continue;const k = Math.min(s.store,need);s.store -= k;need -= k;}}
    else for (const s of n.s){if (s.hp <= 0) continue;const k = Math.min(s.d.store-s.store,60*dt,(cap-used-ch)*dt);if (k > 0){s.store += k;ch += k/dt;}}
    const load = cap ? (fromGen+ch)/cap : 0;for (const g of n.g){if (g.can){burn(g,load,dt);if (load > .01) G.st.genOn = 1;}else g.load = 0;}
    n.cap = cap;n.want = want;n.used = used;n.sto = sto;n.stoM = stoM;
  }
  const storm = G.ev && G.ev.id === 'storm' ? 2 : 1;
  for (const n of a.mnets){
    let cap = 0, sto = 0;for (const g of n.g){g.can = g.hp > 0 && g.on && g.pokM !== false && (g.fuel > 0 || sum(g.inp) > 0) ? g.d.gen*g.speed*storm : 0;cap += g.can;sto += g.store;}
    const avail = cap + sto/dt;let used = 0, want = 0;
    for (let p = 0; p < 4; p++) for (const m of n.u) if (m.pri === p){m.mok = false;if (!m.want) continue;const e = m.d.mn*m.eco;want += e;if (avail > 0 && used + e <= avail + 1e-6){m.mok = true;used += e;}}
    let ch = 0;if (used > cap){let need = (used-cap)*dt;for (const g of n.g){const k = Math.min(g.store,need);g.store -= k;need -= k;}}
    else for (const g of n.g){const k = Math.min(200-g.store,g.can*dt,(cap-used-ch)*dt);if (k > 0){g.store += k;ch += k/dt;}}
    const load = cap ? (Math.min(used,cap)+ch)/cap : 0;for (const g of n.g) if (g.can) burn(g,load,dt);else g.load = 0;
    n.cap = cap;n.want = want;n.used = used;n.sto = sto;
  }
}

/* ---------- 設備の処理 ---------- */
function stat(k,id,n){id = baseOf(id);G.st[k][id] = (G.st[k][id] || 0) + n;G.rate[k][id] = (G.rate[k][id] || 0) + n;}
function mAccept(m,id){
  const k = m.d.kind, i = m.inp, b = baseOf(id);
  if (k === 'proc'){
    let r = RECIPES[m.rec];if (m.set.auto && EFF.auto && !r.i[b] && !sum(i) && !m.busy){const q = Object.values(RECIPES).find(q => q.m === m.t && recipeOk(q) && q.rank <= m.lv && q.i[b]);if (q){m.rec = q.id;r = q;}}
    return !!r.i[b] && nOf(i,b) < Math.max(r.i[b]*2,m.cap);}
  if (k === 'store') return sum(m.out) < m.cap;
  if (k === 'sell') return sellRule(m,id).on && sum(i) < m.cap;
  if (k === 'gen' || k === 'mgen') return !!m.d.fuel[b] && sum(i) < m.cap;
  if (k === 'analyze') return !!ANALYZE[b] && sum(i) < m.cap;
  if (k === 'repair') return b === 'iron' && sum(i) < m.cap;
  if (k === 'transfer') return m.set.mode === 'send' && sum(i) < m.cap;
  return false;
}
// 中央倉庫: 近くにいるプレイヤーの手作業だけで出し入れする。戻り値は動かした数
function depotWhy(m){const p = G.pl, s = m.d.s, dx = Math.max(m.x-p.x,0,p.x-m.x-s), dy = Math.max(m.y-p.y,0,p.y-m.y-s);return p.dead ? '倒れている間は出し入れできない' : m.hp <= 0 ? '壊れている。修理すると出し入れできる' : !cur().ms.includes(m) || Math.hypot(dx,dy) > 2 ? 'もっと近づくと出し入れできる' : null;}
function depotPut(m,id,n){if (depotWhy(m)) return 0;const g = take(G.inv,id,Math.max(0,Math.min(n,m.cap-sum(m.out))));if (g) add1(m.out,id,g);return g;}
function depotTake(m,id,n){if (depotWhy(m)) return 0;const g = give(id,Math.min(n,m.out[id] || 0));take(m.out,id,g);return g;}
function insert(m,id,n = 1){const o = m.d.kind === 'store' ? m.out : m.inp;o[id] = (o[id] || 0) + n;}
const DEF_RULE = {on:true,keep:0,max:0,pr:0};
const sellRule = (m,id) => m.set.rule[id] || m.set.rule[baseOf(id)] || DEF_RULE;
function setRecipe(m,id){if (m.rec === id) return;if (m.busy){const r = RECIPES[m.busy];for (const k in r.i) m.out[k] = (m.out[k] || 0) + r.i[k];m.busy = null;m.pg = 0;}
  const r = RECIPES[id];for (const k in m.inp) if (!r.i[baseOf(k)]){m.out[k] = (m.out[k] || 0) + m.inp[k];delete m.inp[k];}m.rec = id;}
function veinUnder(a,m){let best = null;const c = {};for (let Y = m.y; Y < m.y+m.d.s; Y++) for (let X = m.x; X < m.x+m.d.s; X++){const i = idx(X,Y);if (a.vt[i] && a.va[i] > 0 && VEIN_TIER[a.vt[i]] <= m.d.tier){const o = c[a.vt[i]] = c[a.vt[i]] || {id:a.vt[i],n:0,cells:[]};o.n += a.va[i];o.cells.push(i);if (!best || o.n > best.n) best = o;}}return best;}
function set(m,st,why){m.st = st;m.why = why || '';}
function pre(a,m){ // 稼働したいかを判定
  const k = m.d.kind;m.want = false;
  if (m.hp <= 0) return set(m,'broken','耐久が0になった。修理すると動く。');
  if (!m.on) return set(m,'disabled','手動で停止している。');
  switch (k){
    case 'mine':{if (m.vein === undefined || m.vein === null || m.chk-- <= 0){m.vein = veinUnder(a,m);m.chk = 50;}if (!m.vein || m.vein.n <= 0) return set(m,'input_missing','下に掘れる鉱脈がない。鉱脈の上へ移そう。');
      if (sum(m.out) >= m.cap) return set(m,'output_blocked',outWhy(m));m.want = true;return;}
    case 'proc':{const r = RECIPES[m.rec];if (!m.busy){if (sum(m.out) >= m.cap) return set(m,'output_blocked',outWhy(m));
      for (const i in r.i) if (nOf(m.inp,i) < r.i[i]) return set(m,'input_missing',`${ITEMS[i].n}があと${r.i[i]-nOf(m.inp,i)}個必要。`);}m.want = true;return;}
    case 'sell':for (const s of m.adj) if (sellPick(m,s.out,true)){m.want = true;return;}if (sum(m.inp)){m.want = true;return;}return set(m,'idle','売却できる資源を待っている。');
    case 'gen':case 'mgen':if (m.fuel <= 0 && !sum(m.inp)) return set(m,'input_missing',`燃料がない(${Object.keys(m.d.fuel).map(i => ITEMS[i].n).join('・')})。`);return set(m,(m.load || 0) > .01 ? 'working' : 'idle',(m.load || 0) > .01 ? `負荷 ${Math.round(m.load*100)}% で発電中。` : '需要を待っている。');
    case 'batt':return set(m,m.store > 1 ? 'working' : 'idle',m.store > 1 ? '電力をためている。' : '余剰電力を待っている。');
    case 'relay':case 'mrelay':return set(m,'working','範囲内の設備をつないでいる。');
    case 'wall':return set(m,'idle','');
    case 'depot':return set(m,'working','手作業で出し入れする倉庫。');
    case 'store':return set(m,sum(m.out) >= m.cap ? 'output_blocked' : 'working',sum(m.out) >= m.cap ? '容量がいっぱい。' : '');
    case 'turret':m.tg = pickTarget(a,m);if (!m.tg) return set(m,'idle','射程内に敵がいない。');m.want = true;return;
    case 'repair':m.job = null;for (const e of a.ms) if (e.hp < e.mhp && e !== m && near(m,e,m.rng) && (!m.job || e.hp/e.mhp < m.job.hp/m.job.mhp)) m.job = e;if (!m.job) for (const e of a.belts) if (e.hp < e.mhp && near(m,e,m.rng)){m.job = e;break;}
      if (!m.job) return set(m,'idle','損傷した設備はない。');if (!nOf(m.inp,'iron') && !(m.fuel > 0)) return set(m,'input_missing','修理用の鉄インゴットがない。');m.want = true;return;
    case 'analyze':if (!sum(m.inp) && !m.busyI) return set(m,'input_missing','解析する魔物素材や遺物がない。');m.want = true;return;
    case 'drone':case 'vacuum':if (sum(m.out) >= m.cap) return set(m,'output_blocked','回収容器がいっぱい。');if (!a.drops.length && !(m.dr && m.dr.c)) return set(m,'idle','範囲内にドロップがない。');m.want = true;return;
    case 'transfer':if (m.set.mode === 'recv') return set(m,sum(m.out) >= m.cap ? 'output_blocked' : 'working',sum(m.out) ? '受信した資源を搬出中。' : '送信側からの資源を待っている。');
      if (!sum(m.inp)) return set(m,'idle','送る資源を待っている。');m.dst = findRecv(m);if (!m.dst) return set(m,'output_blocked',`チャンネル${m.set.ch}の受信側がないか満杯。`);m.want = true;return;
    default:m.want = true;
  }
}
const near = (m,e,r) => {const c = m.d.s/2, f = e.d.s/2;return dist(m.x+c,m.y+c,e.x+f,e.y+f) <= r + f;};
function findRecv(m){for (const a of G.areas) for (const e of a.ms) if (e !== m && e.d.kind === 'transfer' && e.set.mode === 'recv' && e.set.ch === m.set.ch && e.hp > 0 && e.on && sum(e.out) < e.cap) return e;return null;}
function sellPick(m,o,keep){let b = null, bp = -1;for (const id in o){const r = sellRule(m,id);if (!r.on || !ITEMS[id].p) continue;if (keep && o[id] <= r.keep) continue;if (r.max && (m.sm && m.sm[id] || 0) >= r.max) continue;if (r.pr > bp){bp = r.pr;b = id;}}return b;}
function work(a,m,dt){
  const k = m.d.kind, sp = dt*m.speed;
  switch (k){
    case 'mine':{const v = m.vein;m.pg += sp*m.d.rate*(G.ev && G.ev.id === 'bounty' ? 2 : 1);while (m.pg >= 1 && sum(m.out) < m.cap){m.pg -= 1;add1(m.out,qid(v.id,rollQ(qBonus(m))));stat('prod',v.id,1);G.st.mined++;}m.pg = Math.min(m.pg,1);break;}
    case 'proc':{if (!m.busy){const r = RECIPES[m.rec];let n = 0, q = 0;for (const i in r.i){const t = takeQ(m.inp,i,r.i[i],true);n += t.n;q += t.q;stat('cons',i,r.i[i]);}m.bq = n ? q/n : 0;m.busy = m.rec;m.pg = 0;}
      const r = RECIPES[m.busy];m.pg += sp/r.t;if (m.pg >= 1){for (const i in r.o){for (let k = 0; k < r.o[i]; k++) add1(m.out,qid(i,rollQ((m.bq || 0)+qBonus(m))));stat('prod',i,r.o[i]);G.st.made[i] = (G.st.made[i] || 0) + r.o[i];G.seenItems[i] = 1;}m.busy = null;m.pg = 0;}break;}
    case 'sell':{m.smT = (m.smT || 0) + dt;if (m.smT >= 60){m.smT = 0;m.sm = {};}m.pg += sp*m.d.rate;while (m.pg >= 1){m.pg -= 1;let id = sellPick(m,m.inp), src = m.inp;if (!id) for (const s of m.adj){id = sellPick(m,s.out,true);if (id){src = s.out;break;}}
      if (!id){m.pg = 0;break;}take(src,id,1);m.sm = m.sm || {};m.sm[id] = (m.sm[id] || 0) + 1;const v = price(id);earn(v,true);stat('sold',id,1);m.sold = (m.sold || 0) + v;m.coin = 1;}break;}
    case 'lab':m.pg += sp*m.d.rate;if (m.pg >= 1){m.pg -= 1;G.rp += 1;G.st.rpMade++;}G.st.labOn = 1;break;
    case 'analyze':if (!m.busyI){for (const i in m.inp){take(m.inp,i,1);m.busyI = i;stat('cons',i,1);break;}m.pg = 0;}m.pg += sp/2;if (m.pg >= 1){const g = Math.round(ANALYZE[baseOf(m.busyI)]*QUAL[qOf(m.busyI)].p);G.rp += g;G.st.rpMade += g;m.busyI = null;m.pg = 0;}break;
    case 'transfer':m.pg += sp*m.d.rate;while (m.pg >= 1){m.pg -= 1;let id = null;for (id in m.inp) break;if (!id || sum(m.dst.out) >= m.dst.cap){m.pg = 0;break;}take(m.inp,id,1);m.dst.out[id] = (m.dst.out[id] || 0) + 1;G.st.sent++;m.gateOk = m.dst.gateOk = 1;m.puff = m.dst.puff = 1;}break;
    case 'repair':{if (!(m.fuel > 0)){takeQ(m.inp,'iron',1);stat('cons','iron',1);m.fuel = 150;}const h = Math.min(30*sp,m.fuel,m.job.mhp-m.job.hp);const was = m.job.hp <= 0;m.job.hp += h;m.fuel -= h;if (was) a.dirty = true;break;}
    case 'barrier':m.sh = Math.min(m.d.shield*m.lv,m.sh+40*sp);break;
    case 'drone':droneTick(a,m,dt);break;
    case 'vacuum':{const cx = m.x+.5, cy = m.y+.5;for (const d of a.drops){const q = dist(cx,cy,d.x,d.y);if (q > m.rng) continue;if (q < .7){const f = Math.min(d.n,m.cap-sum(m.out));if (f > 0){m.out[d.id] = (m.out[d.id] || 0) + f;d.n -= f;}}else {d.x += (cx-d.x)/q*dt*5;d.y += (cy-d.y)/q*dt*5;}}a.drops = a.drops.filter(d => d.n > 0);break;}
    case 'turret':turretTick(a,m,dt);break;
    case 'golem':golemTick(a,m,dt);break;
  }
}
function droneTick(a,m,dt){
  const cx = m.x+1, cy = m.y+1, D = m.dr = m.dr || {x:cx,y:cy,c:null};D.px = D.x;D.py = D.y;let tx = cx, ty = cy;
  if (!D.c){if (!D.t || D.t.n <= 0 || !a.drops.includes(D.t)){let b = null, bd = m.rng;for (const d of a.drops){const q = dist(cx,cy,d.x,d.y);if (q < bd && d.age > .5 && (!d.dr || d.dr === m.id)){bd = q;b = d;}}D.t = b;if (b) b.dr = m.id;}if (D.t){tx = D.t.x;ty = D.t.y;}}
  const q = dist(D.x,D.y,tx,ty), s = 5*m.speed*dt;if (q > s){D.x += (tx-D.x)/q*s;D.y += (ty-D.y)/q*s;}else {D.x = tx;D.y = ty;
    if (D.c){const f = Math.min(D.c.n,m.cap-sum(m.out));m.out[D.c.id] = (m.out[D.c.id] || 0) + f;D.c.n -= f;if (D.c.n <= 0) D.c = null;}
    else if (D.t){const f = Math.min(D.t.n,10);D.c = {id:D.t.id,n:f};D.t.n -= f;D.t.dr = 0;if (D.t.n <= 0) a.drops.splice(a.drops.indexOf(D.t),1);D.t = null;}}
}
function tickMachines(a,dt){
  if (a.dirty) rebuildNets(a);
  for (const m of a.ms) pre(a,m);
  solve(a,dt);
  for (const m of a.ms){
    if (m.feeds) for (const f of m.feeds){const s = f.e;if (!s.items.length || s.hp <= 0 || !s.pow || m.hp <= 0) continue;for (let q = 0; q < 6; q++){if (!s.items.length) break;const j = readyIdx(s,f.op);if (j < 0 || !mAccept(m,s.items[j].id)) break;insert(m,s.items[j].id);s.items.splice(j,1);G.st.moved++;}}
    if (m.tgt && m.hp > 0 && m.on) for (let q = 0; q < 2; q++){const id = pickOut(m);if (id && m.tgt.hp > 0 && mAccept(m.tgt,id)){take(m.out,id,1);insert(m.tgt,id);}else break;}
    if (!m.want){m.run = m.st === 'working';m.util += ((m.run ? 1 : 0)-m.util)*dt*.05;continue;}
    let ok = true;
    if (m.d.e && !m.pok){set(m,'power_missing',m.net && m.net.cap > 0 ? `供給 ${m.net.cap.toFixed(0)}/秒 に対し需要 ${m.net.want.toFixed(0)}/秒。発電を増やすか優先度を変える。` : '電力網に動いている発電機がない。発電機・中継塔・搬送路でつなぐ。');ok = false;m.wake = .2 + (m.id%8)*.1;}
    else if (m.d.mn && !m.mok){set(m,'mana_missing',m.mnet && m.mnet.cap > 0 ? '魔力の供給が需要に足りない。' : '魔力炉の供給範囲に入っていない。');ok = false;}
    else if (m.wake > 0){m.wake -= dt;set(m,'idle','電力が戻り、順番に起動している。');ok = false;} // 段階起動
    if (ok){set(m,'working','');work(a,m,dt);m.anim += dt*m.speed;}
    m.run = ok;m.util += ((ok ? 1 : 0)-m.util)*dt*.05;
  }
}
/* ---------- 研究 ---------- */
function resWhy(r){if (G.res[r.id]) return '研究済み';for (const p of r.pre) if (!G.res[p]) return `先に「${RESEARCH[p].n}」が必要`;if (G.act) return G.act.id === r.id ? '研究中' : 'ほかの研究が進行中';if (G.money < r.p) return `資金が${fmt(r.p-G.money)}足りない`;if (G.rp < r.rp) return `研究ポイントが${Math.ceil(r.rp-G.rp)}足りない`;return lackOf(r.it);}
function startRes(id){const r = RESEARCH[id], w = resWhy(r);if (w) return w;pay(r.p);G.rp -= r.rp;consume(r.it);G.act = {id,pg:0};return null;}
function tickRes(dt){if (!G.act) return;let l = 0;for (const a of G.areas) for (const m of a.ms) if (m.d.kind === 'lab' && m.run) l++;const r = RESEARCH[G.act.id];G.act.pg += dt*(1+l*.5)/r.t;if (G.act.pg >= 1){G.res[r.id] = 1;G.act = null;recalc();note(`研究完了: ${r.n}`,'good');sfx('done');G.saveSoon = 1;}}
