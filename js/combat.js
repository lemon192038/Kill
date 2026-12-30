'use strict';
/* 戦闘: プレイヤー・魔物・砲台・イベント */
const inp = {mx:0,my:0,ax:0,ay:1,atk:false}; // 入力(UI側が書き込む)
// fPl/fMc: プレイヤー・設備への経路。fPx/fMx: 柵や壁を壊して進む場合の経路
const fPl = new Uint16Array(NN), fMc = new Uint16Array(NN), fPx = new Uint16Array(NN), fMx = new Uint16Array(NN);const cellAt = (x,y) => idx(clamp(Math.floor(x),0,N-1),clamp(Math.floor(y),0,N-1));
let fT = 0;

/* ---------- ダメージ ---------- */
function hurtMob(a,e,d,o = {}){
  if (e.hp <= 0) return;if (e.el && o.el === e.el) d *= .5;else if (e.el === 'ice' && o.el === 'fire' || e.el === 'fire' && o.el === 'ice') d *= 1.4;
  d *= .92+Math.random()*.16;e.hp -= d;e.hurt = .16;e.seen = 1;
  if (o.kb && !e.boss){e.kx = o.kb[0];e.ky = o.kb[1];}
  if (o.el === 'fire') e.burn = {t:3,d:d*.12};if (o.el === 'ice') e.slow = 2.2;
  fx('hit',e.x,e.y,{n:d,el:o.el,r:e.r,pl:o.pl});
  if (o.el === 'bolt' && o.jump) {let k = o.jump;for (const q of a.mobs) if (q !== e && q.hp > 0 && dist(q.x,q.y,e.x,e.y) < 2.6 && k-- > 0){fx('arc',e.x,e.y,{x2:q.x,y2:q.y});hurtMob(a,q,d*.5,{el:'bolt'});}}
  if (e.hp <= 0) killMob(a,e);else sfx('hit');
}
function killMob(a,e){
  const d = MOBS[e.t];e.dead = 1;G.st.kills++;G.codex[e.t] = (G.codex[e.t] || 0) + 1;fx('die',e.x,e.y,{c:d.c,r:e.r,el:d.el,boss:e.boss});sfx(e.boss ? 'boom' : 'die');
  const near = a.i === G.cur;for (const [id,ch,lo,hi] of d.dr) if (Math.random() < ch*(1+(near ? EFF.drop : 0))) dropAt(a,qid(id === '*' ? AREAS[a.i].st : id,rollQ(e.raid ? .15 : .07)),lo+Math.floor(Math.random()*(hi-lo+1)),e.x,e.y);
  if (near) addXp(Math.round(d.xp*(e.xm || 1)));
  if (e.boss){G.st.boss[e.t] = 1;if (AREAS[a.i].lay && !G.done[a.i]){G.done[a.i] = 1;earn(AREAS[a.i].cost);note(`${AREAS[a.i].n}を制覇した(報酬 ${fmt(AREAS[a.i].cost)})`,'good');}a.bossOn = null;note(`${d.n}を討伐した`,'good');G.saveSoon = 1;for (const m of a.mobs) if (m.minion){m.hp = 0;m.dead = 1;}a.tele.length = 0;}
}
function addXp(n){const p = G.pl;p.xp += n;let u = 0;while (p.xp >= xpNeed(p.lv)){p.xp -= xpNeed(p.lv);p.lv++;p.pts += 2;u = 1;}if (u){recalc();p.hp = p.mhp;p.mp = p.mmp;note(`レベル${p.lv}になった。能力値を割り振れる。`,'good');sfx('level');fx('level',p.x,p.y);}}
const xpNeed = l => Math.round(30*Math.pow(l,1.55));
function hurtPl(d,el){const p = G.pl;if (p.iv > 0 || p.dead) return;const def = p.sp.def*3 + EFF.def;d = d*100/(100+def*2.2);p.hp -= d;p.iv = .45;p.hurtT = .3;fx('phit',p.x,p.y,{n:d});sfx('hurt');
  if (el === 'ice') p.slow = 1.6;if (el === 'fire') p.burn = 2.5;
  if (p.hp <= 0){p.hp = 0;p.dead = 3;note('倒れてしまった。拠点へ運ばれる。所持品は失われない。','bad');}}
function hurtEnt(a,m,d){
  if (!m || m.hp <= 0 || m.core) return;
  for (const b of a.ms) if (b.d.kind === 'barrier' && b.sh > 0 && b.run !== false && b.hp > 0 && near(b,m,b.rng)){const k = Math.min(b.sh,d);b.sh -= k;d -= k;b.flash = .3;fx('shield',m.x+m.d.s/2,m.y+m.d.s/2);if (d <= 0) return;}
  m.hp -= d;m.hitT = .2;m.lastHit = G.t;if (a.i === G.cur && G.t-(a.alT ?? -99) > 20){a.alT = G.t;note(`${m.d.n}が攻撃されている`,'bad',{x:m.x,y:m.y});}fx('mhit',m.x+m.d.s/2,m.y+m.d.s/2);
  if (m.hp <= 0){m.hp = 0;a.dirty = true;const c = m.belt ? contents(m) : {...m.inp};if (!m.belt) for (const k in m.out) c[k] = (c[k] || 0) + m.out[k];
    // 全損を避け、半分を地面へ落とす。残りは内部に保持
    for (const k in c){const n = Math.ceil(c[k]/2);if (m.belt){dropAt(a,k,c[k],m.x+.5,m.y+.5);}else {const g = take(m.out,k,n);const h = g < n ? take(m.inp,k,n-g) : 0;dropAt(a,k,Math.min(40,g+h),m.x+m.d.s/2,m.y+m.d.s/2);if (g+h > 40) m.out[k] = (m.out[k] || 0) + g+h-40;}}
    if (m.belt) m.items = [];
    fx('break',m.x+m.d.s/2,m.y+m.d.s/2,{s:m.d.s});sfx('break');if (a.i === G.cur) note(`${m.d.n}が破壊された`,'bad',{x:m.x,y:m.y});}
}
const repairCost = m => Math.ceil(m.d.p*.25*(1-m.hp/m.mhp)*(EFF.rep ? .5 : 1));
function repairEnt(a,m){const c = repairCost(m);if (G.money < c) return `修理には${fmt(c)}必要`;pay(c);const b = m.hp <= 0;m.hp = m.mhp;if (b) a.dirty = true;sfx('build');return null;}

/* ---------- 魔物 ---------- */
// そのマップの危険度に合わせた強さで作る。追加の魔物は平原(P=1)が基準、既存の魔物は元のマップの危険度が基準
function areaMob(a,t,x,y,o = {}){const A = AREAS[a.i], d = MOBS[t];if (!A.lay) return mkMob(t,x,y,o);const p = A.P/(d.a > 0 ? AREAS[d.a].P : 1);return mkMob(t,x,y,{...o,k:p*(o.k || 1),ka:Math.pow(p,d.ai === 'boss' ? .47 : .66),xm:Math.pow(p,d.ai === 'boss' ? 1 : .82)});}
function mkMob(t,x,y,o = {}){const d = MOBS[t], hp = d.hp*(o.k || 1);return {id:uid++,t,x,y,px:x,py:y,hp,mhp:hp,r:d.r,atk:d.atk*(o.ka || 1),sp:d.sp*(.92+Math.random()*.16),st:'move',tm:0,cd:Math.random(),an:Math.random()*6.283,ph:Math.random()*9,el:d.el,hx:x,hy:y,wt:0,...o};}
function spawnPoint(a,d0,d1){for (let k = 0; k < 40; k++){const an = Math.random()*6.283, d = d0+Math.random()*(d1-d0), x = G.pl.x+Math.cos(an)*d, y = G.pl.y+Math.sin(an)*d;if (inb(Math.floor(x),Math.floor(y)) && !solidAt(a,Math.floor(x),Math.floor(y)) && dist(x,y,BASE.x,BASE.y) > 13 && fPx[idx(Math.floor(x),Math.floor(y))] < 60000) return [x,y];}return null;}
const pool = ai => {const b = AREAS[ai].b;return Object.keys(MOBS).filter(k => (b < 3 ? MOBS[k].a === b : MOBS[k].b === b) && MOBS[k].ai !== 'boss');};
function spawnTick(a,dt){
  a.spT = (a.spT || 0)-dt;const n = a.mobs.filter(m => !m.raid && !m.boss && !m.minion).length;
  if (a.spT <= 0 && n < 22 && !a.bossOn){a.spT = n < 8 ? .8 : 3.5;const p = spawnPoint(a,13,24);if (p){const early = a.i === 0 && G.st.kills < 12, ps = pool(a.i), t = early ? ps[0] : ps[weighted([.36,.2,.18,.17,.09])], c = MOBS[t].ai === 'swarm' ? 4 : 1;for (let k = 0; k < c; k++) a.mobs.push(areaMob(a,t,p[0]+(k%2)*.6,p[1]+(k>>1)*.6));}}
  for (const c of a.camps){c.t = (c.t || 0)-dt;const d = dist(c.x,c.y,G.pl.x,G.pl.y);if (c.t <= 0 && d < 20 && d > 11){c.t = 240;const ps = pool(a.i);for (let k = 0; k < c.n; k++){const X = c.x+(Math.random()-.5)*5, Y = c.y+(Math.random()-.5)*4;if (!solidAt(a,Math.floor(X),Math.floor(Y))) a.mobs.push(areaMob(a,ps[c.g ? 1+Math.floor(Math.random()*4) : Math.floor(Math.random()*4)],X,Y));}}}
  a.mobs = a.mobs.filter(m => !m.dead && (m.raid || m.boss || m.minion || dist(m.x,m.y,G.pl.x,G.pl.y) < 34));
}
function weighted(w){let r = Math.random();for (let i = 0; i < w.length; i++){r -= w[i];if (r < 0) return i;}return 0;}
function nearestEnt(a,x,y,r,belts){let b = null, bd = r;const f = l => {for (const m of l){if (m.hp <= 0 || m.core || m.d.kind === 'wall') continue;const h = m.d.s/2, d = Math.max(0,dist(x,y,m.x+h,m.y+h)-h) - (belts && m.d.kind === 'gen' ? 1.5 : 0);if (d < bd){bd = d;b = m;}}};f(a.ms);if (belts) f(a.belts);return b;}
// 壊して進む経路 f の次のマスが柵や壁なら、それを返す
function stepWall(a,f,x,y){const cx = Math.floor(x), cy = Math.floor(y);if (!inb(cx,cy)) return null;let b = f[idx(cx,cy)], w = null;for (let d = 0; d < 4; d++){const X = cx+DX[d], Y = cy+DY[d];if (inb(X,Y) && f[idx(X,Y)] < b){b = f[idx(X,Y)];w = wallAt(a,X,Y);}}return w;}
const works = a => {let n = 0;for (const m of a.ms) if (m.d.kind !== 'wall') n++;return n;};
function tele(a,o){a.tele.push({t:0,...o});}
function inTele(q,x,y,r){if (q.k === 'c') return dist(q.x,q.y,x,y) < q.r+r;if (q.k === 'ring'){const d = dist(q.x,q.y,x,y);return d > q.r0-r && d < q.r+r;}
  const dx = x-q.x, dy = y-q.y, c = Math.cos(q.an), s = Math.sin(q.an), l = dx*c+dy*s, w = Math.abs(-dx*s+dy*c);if (q.k === 'cone') return l > 0 && Math.hypot(dx,dy) < q.len+r && Math.abs(Math.atan2(w,l)) < q.w;return l > -r && l < q.len+r && w < q.w/2+r;}
function teleTick(a,dt){for (const q of a.tele){q.t += dt;if (q.t >= q.dur && !q.done){q.done = 1;fx('slam',q.x,q.y,q);sfx(q.big ? 'boom' : 'slam');
  if (inTele(q,G.pl.x,G.pl.y,.25)) hurtPl(q.dmg,q.el);for (const g of a.gol) if (inTele(q,g.x,g.y,.4)) g.hp -= q.dmg;
  if (q.r || q.len) for (const l of [a.ms,a.belts]) for (const m of l) if (m.hp > 0 && inTele(q,m.x+m.d.s/2,m.y+m.d.s/2,m.d.s*.4)) hurtEnt(a,m,q.dmg*1.2);}}a.tele = a.tele.filter(q => q.t < q.dur+.25);}
function mobTick(a,e,dt){
  const d = MOBS[e.t], p = G.pl;e.px = e.x;e.py = e.y;e.ph += dt;e.cd -= dt;e.hurt = Math.max(0,(e.hurt || 0)-dt);
  if (e.burn){e.burn.t -= dt;e.hp -= e.burn.d*dt*4;if (e.burn.t <= 0) e.burn = null;if (e.hp <= 0){killMob(a,e);return;}}
  if (e.kx || e.ky){moveBody(a,e,e.kx*dt,e.ky*dt,e.r*.8);e.kx *= .8;e.ky *= .8;if (Math.abs(e.kx)+Math.abs(e.ky) < .2) e.kx = e.ky = 0;}
  if (e.boss){bossTick(a,e,dt);return;}
  let sp = e.sp*(e.slow > 0 ? .5 : 1)*(G.ev && G.ev.id === 'storm' ? 1.25 : 1);if (e.slow > 0) e.slow -= dt;
  // 目標選択
  const pd = p.dead ? 99 : dist(e.x,e.y,p.x,p.y);let T = null, me = null, td = 99;
  e.think = (e.think || 0)-dt;if (e.think <= 0){e.think = .4+Math.random()*.2;
    // 野生の魔物も近くの設備を狙う。同時に狙う数は工場の規模に応じて増える
    if (!e.hunt && !e.raid && !e.minion && G.q >= HUNT_Q && G.t >= (a.hT || 0) && (a.hn || 0) < 1+Math.min(4,Math.floor(works(a)/8)) && nearestEnt(a,e.x,e.y,11,false)){e.hunt = 1;a.hn = (a.hn || 0)+1;a.hT = G.t+Math.max(15,36-works(a)*.6);}
    e.m = (e.raid || e.hunt || d.ai === 'breaker') ? nearestEnt(a,e.x,e.y,e.raid ? 6 : e.hunt ? 12 : 5,d.ai === 'breaker') : e.stuck > .6 ? nearestEnt(a,e.x,e.y,2,false) : null;if (e.hunt && !e.m) e.hunt = 0;}
  if (e.m && e.m.hp <= 0) e.m = null;me = e.m;if (me){const h = me.d.s/2;td = Math.max(0,dist(e.x,e.y,me.x+h,me.y+h)-h);}
  const aggro = e.seen ? 14 : e.raid ? 5 : 7.5;let gol = null;for (const g of a.gol) if (dist(g.x,g.y,e.x,e.y) < 2.2) gol = g;
  if (pd < aggro && (!me || d.ai !== 'breaker' || pd < 2) && (!me || pd < td+2 || !(e.raid || e.hunt)) && fPx[cellAt(e.x,e.y)] < 65535) T = {x:p.x,y:p.y,d:pd,k:'p'};
  else if (me) T = {x:me.x+me.d.s/2,y:me.y+me.d.s/2,d:td,k:'m',m:me};
  if (gol && (!T || T.k !== 'm')) T = {x:gol.x,y:gol.y,d:dist(gol.x,gol.y,e.x,e.y),k:'g',g:gol};
  // 柵や壁で囲われていて回り込めないときは、行く手の柵や壁を壊す(弾の通る柵越しに撃てる敵は撃つ)
  const c0 = cellAt(e.x,e.y), goP = T && T.k === 'p', F = goP ? fPl : fMc, X = goP ? fPx : fMx, brk = (goP || (T ? T.k === 'm' : e.raid)) && F[c0] === 65535 && X[c0] < 65535;
  if (brk && !(d.ai === 'ranged' && T && T.d < 5.5 && shotClear(a,e.x,e.y,T.x,T.y))){const w = stepWall(a,X,e.x,e.y);if (w) T = {x:w.x+.5,y:w.y+.5,d:Math.max(0,dist(e.x,e.y,w.x+.5,w.y+.5)-.5),k:'m',m:w,wall:1};}
  if (e.st === 'wind'){e.tm -= dt;if (e.tm <= 0){e.st = 'atk';mobStrike(a,e,d);}return;}
  if (e.st === 'dash'){e.tm -= dt;const b = moveBody(a,e,Math.cos(e.an)*e.sp*3.6*dt,Math.sin(e.an)*e.sp*3.6*dt,e.r*.75);if (!e.hitD && pd < e.r+.5){e.hitD = 1;hurtPl(e.atk*1.4,d.el);}
    if (b){const m = wallAt(a,Math.floor(e.x+Math.cos(e.an)),Math.floor(e.y+Math.sin(e.an))) || nearestEnt(a,e.x,e.y,1,true);if (m) hurtEnt(a,m,e.atk*1.6);e.tm = 0;}if (e.tm <= 0){e.st = 'rec';e.tm = .7;}return;}
  if (e.st === 'rec' || e.st === 'atk'){e.tm -= dt;if (e.tm <= 0) e.st = 'move';return;}
  let dx = 0, dy = 0;
  if (T){
    const an = Math.atan2(T.y-e.y,T.x-e.x);e.an = an;
    const rg = d.ai === 'ranged' ? 5.5 : d.ai === 'charge' && T.k === 'p' ? 4.2 : e.r+.55;
    if (T.d < rg && e.cd <= 0 && (d.ai !== 'ranged' || losClear(a,e.x,e.y,T.x,T.y))){
      e.st = 'wind';e.T = T;e.tm = d.ai === 'swarm' ? .28 : d.ai === 'charge' && T.k === 'p' ? .6 : d.ai === 'breaker' ? .6 : .45;e.w0 = e.tm;
      if (d.ai === 'charge' && T.k === 'p') tele(a,{k:'line',x:e.x,y:e.y,an,len:4.6,w:e.r*1.8,dur:e.tm,dmg:0,own:e,soft:1,done:0,r:0,len0:1,ghost:1});return;}
    if (d.ai === 'ranged' && T.d < 3 && T.k === 'p'){dx = -Math.cos(an);dy = -Math.sin(an);}
    else if (T.d > rg*.8){const f = T.wall ? null : T.k === 'p' && (pd > 1.5 || brk) ? flowDir(brk ? fPx : fPl,e.x,e.y) : T.k === 'm' && td > 1.2 && (brk || fMc[c0] < 65535) ? flowDir(brk ? fMx : fMc,e.x,e.y) : null;if (f){dx = f[0];dy = f[1];}else {dx = Math.cos(an);dy = Math.sin(an);}}
  } else if (e.raid){const f = flowDir(brk ? fMx : fMc,e.x,e.y);if (f){dx = f[0];dy = f[1];e.an = Math.atan2(dy,dx);}}
  else {e.wt -= dt;if (e.wt <= 0){e.wt = 1.5+Math.random()*3;e.wa = Math.random() < .5 ? null : Math.atan2(e.hy-e.y+(Math.random()-.5)*6,e.hx-e.x+(Math.random()-.5)*6);}if (e.wa != null){dx = Math.cos(e.wa)*.4;dy = Math.sin(e.wa)*.4;e.an = e.wa;}}
  // 群れの分離
  for (const q of a.mobs){if (q === e) continue;const X = e.x-q.x, Y = e.y-q.y, l = Math.abs(X)+Math.abs(Y);if (l < 1.2){const s = Math.hypot(X,Y) || .1, m = (e.r+q.r)*.95;if (s < m){dx += X/s*.7;dy += Y/s*.7;}}}
  const ox = e.x, oy = e.y;e.mv = dx || dy;if (dx || dy) moveBody(a,e,dx*sp*dt,dy*sp*dt,Math.min(.42,e.r*.75));
  if (T && T.d > 1 && Math.hypot(e.x-ox,e.y-oy) < sp*dt*.2) e.stuck = (e.stuck || 0)+dt;else e.stuck = Math.max(0,(e.stuck || 0)-dt);
}
// 弾が届くか(地形に加えて、弾を防ぐ壁も調べる)
function shotClear(a,x0,y0,x1,y1){if (!losClear(a,x0,y0,x1,y1)) return false;const n = Math.ceil(dist(x0,y0,x1,y1)*3);for (let k = 1; k < n; k++){const w = wallAt(a,Math.floor(lerp(x0,x1,k/n)),Math.floor(lerp(y0,y1,k/n)));if (w && !w.d.low) return false;}return true;}
function mobStrike(a,e,d){
  const p = G.pl, T = e.T;e.tm = .35;e.cd = d.ai === 'swarm' ? .8 : d.ai === 'ranged' ? 1.9 : 1.3;sfx('swing');
  if (d.ai === 'charge' && T.k === 'p'){e.st = 'dash';e.tm = .42;e.hitD = 0;e.cd = 2.4;return;}
  if (d.ai === 'ranged'){const an = T.k === 'p' ? Math.atan2(p.y-e.y,p.x-e.x) : e.an;a.shots.push({x:e.x,y:e.y-.2,vx:Math.cos(an)*6.5,vy:Math.sin(an)*6.5,dmg:e.atk,own:'e',k:d.el === 'ice' ? 'shard' : d.el === 'fire' ? 'ember' : 'thorn',el:d.el,life:1.5,r:.2});return;}
  const x = e.x+Math.cos(e.an)*(e.r+.35), y = e.y+Math.sin(e.an)*(e.r+.35);fx('claw',x,y,{an:e.an});
  if (T.k === 'm') hurtEnt(a,T.m,e.atk*(d.ai === 'breaker' ? 2.2 : 1)*(e.raid ? 1 : .32));else if (T.k === 'g') T.g.hp -= e.atk;
  if (dist(x,y,p.x,p.y) < .75) hurtPl(e.atk,d.el);
}
/* ---------- ボス ---------- */
function summonBoss(a){if (a.bossOn) return 'すでに戦闘中';const t = AREAS[a.i].boss, l = a.altar;const b = areaMob(a,t,l.x+.5,l.y-1.5,{boss:1,k:(AREAS[a.i].lay ? G.done[a.i] : G.st.boss[t]) ? 1.4 : 1});b.cd = 2;b.seen = 1;a.mobs.push(b);a.bossOn = b;note(`${MOBS[t].n}が姿を現した`,'bad');sfx('roar');fx('roar',b.x,b.y);return null;}
function bossTick(a,e,dt){
  const p = G.pl, d = MOBS[e.t], pd = dist(e.x,e.y,p.x,p.y);e.phz = e.hp < e.mhp*.33 ? 3 : e.hp < e.mhp*.66 ? 2 : 1;
  if (e.phz !== e.ph0){if (e.ph0){fx('roar',e.x,e.y);sfx('roar');note(`${d.n}の様子が変わった`,'bad');for (let k = 0; k < 3+e.phz; k++){const an = k*1.3;a.mobs.push(areaMob(a,d.sum,e.x+Math.cos(an)*2.2,e.y+Math.sin(an)*2.2,{minion:1,seen:1}));}}e.ph0 = e.phz;}
  if (p.dead || pd > 24){e.idle = (e.idle || 0)+dt;if (e.idle > 6){e.dead = 1;e.hp = 0;a.bossOn = null;a.tele.length = 0;note(`${d.n}は祭壇へ戻っていった`);for (const m of a.mobs) if (m.minion) m.dead = 1;}return;}e.idle = 0;
  const T = {x:p.x,y:p.y};
  if (e.st === 'wind'){e.tm -= dt;if (e.tm <= 0){e.st = 'rec';e.tm = .5;e.act && e.act();e.act = null;}return;}
  if (e.st === 'dash'){e.tm -= dt;const b = moveBody(a,e,Math.cos(e.an)*11*dt,Math.sin(e.an)*11*dt,.8);if (!e.hitD && pd < e.r+.4){e.hitD = 1;hurtPl(e.atk*1.3,d.el);}if (b || e.tm <= 0){e.st = 'rec';e.tm = b ? 1.3 : .6;if (b) fx('slam',e.x,e.y,{k:'c',r:1.5});}return;}
  if (e.st === 'rec'){e.tm -= dt;if (e.tm <= 0) e.st = 'move';return;}
  e.an = Math.atan2(T.y-e.y,T.x-e.x);
  const c0 = cellAt(e.x,e.y), brk = fPl[c0] === 65535 && fPx[c0] < 65535;e.wb = (e.wb || 0)-dt;if (brk && e.wb <= 0){const w = stepWall(a,fPx,e.x,e.y);if (w){e.wb = .7;hurtEnt(a,w,e.atk*4);fx('claw',w.x+.5,w.y+.5,{an:e.an});}}
  if (pd > e.r+.9){const f = pd > 3 || brk ? flowDir(brk ? fPx : fPl,e.x,e.y) : null, s = e.sp*(1+.15*e.phz)*dt;moveBody(a,e,(f ? f[0] : Math.cos(e.an))*s,(f ? f[1] : Math.sin(e.an))*s,.48);e.mv = 1;}else e.mv = 0;
  if (e.cd > 0) return;e.cd = [0,2.4,1.9,1.4][e.phz];
  const w = (t,f) => {e.st = 'wind';e.tm = e.w0 = t;e.act = f;}, r = Math.random(), el = d.el, big = 1;
  const ring = (n,k,sp) => {const o = Math.random();for (let i = 0; i < n; i++){const an = (i+o)/n*6.283;a.shots.push({x:e.x,y:e.y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,dmg:e.atk*.7,own:'e',k,el,life:2.6,r:.24});}};
  if (pd < e.r+1.6 && r < .55){tele(a,{k:'c',x:e.x,y:e.y,r:e.r+1.9,dur:.8,dmg:e.atk*1.3,el,big});w(.8);return;}
  if (d.f === 'boss1'){
    if (r < .45){tele(a,{k:'line',x:e.x,y:e.y,an:e.an,len:7,w:2,dur:.75,dmg:0,ghost:1});w(.75,() => {e.st = 'dash';e.tm = .65;e.hitD = 0;});}
    else if (r < .75){for (let k = 0; k < 2+e.phz*2; k++) tele(a,{k:'c',x:p.x+(k ? (Math.random()-.5)*6 : 0),y:p.y+(k ? (Math.random()-.5)*6 : 0),r:1.15,dur:.9+k*.12,dmg:e.atk,vis:'root'});w(.7);}
    else w(.5,() => ring(8+e.phz*3,'thorn',5));
  } else if (d.f === 'boss2'){
    if (r < .35){tele(a,{k:'cone',x:e.x,y:e.y,an:e.an,len:7,w:.55,dur:.95,dmg:e.atk*1.2,el});w(.95);}
    else if (r < .7){for (let k = 0; k < 4+e.phz*2; k++) tele(a,{k:'c',x:e.x+Math.cos(e.an)*(1.6+k*1.25),y:e.y+Math.sin(e.an)*(1.6+k*1.25),r:.95,dur:.55+k*.13,dmg:e.atk,el,vis:'ice'});w(.8);}
    else w(.6,() => {ring(12+e.phz*4,'shard',5.5);if (e.phz > 2) setT(a,.4,() => ring(16,'shard',4));});
  } else {
    if (r < .3){tele(a,{k:'line',x:e.x,y:e.y,an:e.an,len:10,w:2.2,dur:.9,dmg:e.atk*1.4,el,big});w(.9);}
    else if (r < .5){tele(a,{k:'line',x:e.x,y:e.y,an:e.an,len:8,w:2.2,dur:.7,dmg:0,ghost:1});w(.7,() => {e.st = 'dash';e.tm = .7;e.hitD = 0;});}
    else if (r < .8){for (let k = 0; k < 4+e.phz*3; k++) tele(a,{k:'c',x:p.x+(k ? (Math.random()-.5)*9 : 0),y:p.y+(k ? (Math.random()-.5)*8 : 0),r:1.35,dur:.95+k*.14,dmg:e.atk,el,vis:'fire'});w(.8);}
    else w(.6,() => {ring(16,'ember',6);for (let q = 1; q < e.phz; q++) setT(a,q*.35,() => ring(16,'ember',5));});
  }
}
const timers = [];const setT = (a,t,f) => timers.push({t,f});

/* ---------- 弾 ---------- */
function shotTick(a,dt){
  for (const s of a.shots){
    s.px = s.x;s.py = s.y;s.life -= dt;if (s.home){let b = null, bd = 6;for (const e of a.mobs) if (e.hp > 0){const q = dist(e.x,e.y,s.x,s.y);if (q < bd){bd = q;b = e;}}if (b){const an = Math.atan2(b.y-s.y,b.x-s.x), v = Math.hypot(s.vx,s.vy);s.vx = lerp(s.vx,Math.cos(an)*v,dt*7);s.vy = lerp(s.vy,Math.sin(an)*v,dt*7);}}
    const st = Math.ceil(Math.hypot(s.vx,s.vy)*dt/.3);
    for (let k = 0; k < st && s.life > 0; k++){
      s.x += s.vx*dt/st;s.y += s.vy*dt/st;const cx = Math.floor(s.x), cy = Math.floor(s.y);if (!inb(cx,cy)){s.life = 0;break;}
      const o = a.obj[idx(cx,cy)];if (o === O_WALL || o === O_CLIFF || (o === O_ROCK && s.own !== 't')){s.life = 0;fx('spark',s.x,s.y,s);break;}
      if (s.own === 'e'){if (dist(s.x,s.y,G.pl.x,G.pl.y-.2) < s.r+.32){hurtPl(s.dmg,s.el);s.life = 0;}else {const m = a.ent[idx(cx,cy)];if (m && !m.belt && m.hp > 0 && !m.core && !m.d.low){hurtEnt(a,m,s.dmg);s.life = 0;}for (const g of a.gol) if (dist(g.x,g.y,s.x,s.y) < .6){g.hp -= s.dmg;s.life = 0;}}}
      else for (const e of a.mobs) if (e.hp > 0 && dist(s.x,s.y,e.x,e.y) < s.r+e.r){
        if (s.aoe){for (const q of a.mobs) if (q.hp > 0 && dist(q.x,q.y,s.x,s.y) < s.aoe+q.r) hurtMob(a,q,s.dmg,s);fx('burst',s.x,s.y,{r:s.aoe,k:s.k});}else hurtMob(a,e,s.dmg,s);s.life = 0;fx('spark',s.x,s.y,s);break;}
    }
  }
  a.shots = a.shots.filter(s => s.life > 0);
}
/* ---------- 砲台・ゴーレム ---------- */
function mobThreat(a,e){return e.raid || (e.st === 'wind' && e.T && e.T.k === 'm');}
function pickTarget(a,m){
  const cx = m.x+m.d.s/2, cy = m.y+m.d.s/2;let R = m.rng;if (a.ms.some(s => s.t === 'sensor' && s.run && s.hp > 0 && near(s,m,s.d.range))) R *= 1.2;m.effR = R;
  let b = null, bv = -1e9;const o = m.set.tgt;
  for (const e of a.mobs){if (e.hp <= 0) continue;const d = dist(cx,cy,e.x,e.y);if (d > R+e.r) continue;if (m.t !== 'cannon' && m.t !== 'tesla' && !losClear(a,cx,cy,e.x,e.y)) continue;
    let v = -d;if (o === 'far') v = d;else if (o === 'strong') v = e.hp;else if (o === 'weak') v = -e.hp;else if (o === 'threat') v = (mobThreat(a,e) ? 100 : 0)-d;else if (o === 'boss') v = (e.boss ? 1e6 : 0)-d;if (v > bv){bv = v;b = e;}}
  return b;
}
function turretTick(a,m,dt){
  const e = m.tg, cx = m.x+m.d.s/2, cy = m.y+m.d.s/2;if (!e || e.hp <= 0) return;
  const an = Math.atan2(e.y-cy,e.x-cx);let da = ((an-m.ang+Math.PI*3)%(Math.PI*2))-Math.PI;const tr = 9*dt;m.ang += clamp(da,-tr,tr);m.cool -= dt*m.speed;if (Math.abs(da) > .25 || m.cool > 0) return;
  m.cool = m.d.cd;m.rec0 = 1;const mx = cx+Math.cos(an)*m.d.s*.5, my = cy-.45+Math.sin(an)*m.d.s*.4, d = m.dmg, el = m.d.el, sh = m.d.shot;
  const sp = m.splash ? {aoe:Math.max(1,m.d.aoe || 0)+.4} : {aoe:m.d.aoe || 0};
  if (sh === 'bolt' || sh === 'mana'){a.shots.push({x:mx,y:my,vx:Math.cos(an)*(sh === 'bolt' ? 16 : 11),vy:Math.sin(an)*(sh === 'bolt' ? 16 : 11),dmg:d,own:'t',k:sh,life:1.2,r:.18,...sp});sfx(sh === 'bolt' ? 'bolt' : 'cannon');fx('muzzle',mx,my,{an,k:sh});}
  else if (sh === 'flame'){for (const q of a.mobs) if (q.hp > 0 && dist(cx,cy,q.x,q.y) < m.effR+q.r && Math.abs(((Math.atan2(q.y-cy,q.x-cx)-an+Math.PI*3)%(Math.PI*2))-Math.PI) < .45) hurtMob(a,q,d,{el});fx('flame',mx,my,{an,len:m.effR});sfx('flame');}
  else if (sh === 'arc'){let c = e, px = cx, py = cy-1;const seen = new Set();for (let k = 0; k <= m.d.chain && c; k++){fx('arc',px,py,{x2:c.x,y2:c.y});hurtMob(a,c,d*Math.pow(.85,k),{el});seen.add(c);px = c.x;py = c.y;let b = null, bd = 3.2;for (const q of a.mobs) if (q.hp > 0 && !seen.has(q)){const w = dist(px,py,q.x,q.y);if (w < bd){bd = w;b = q;}}c = b;}sfx('arc');}
  else {const L = m.effR+1, q = {k:'line',x:cx,y:cy,an,len:L,w:.7};for (const o of a.mobs) if (o.hp > 0 && inTele(q,o.x,o.y,o.r) && losClear(a,cx,cy,o.x,o.y)) hurtMob(a,o,d,{});fx('laser',mx,my,{an,len:L});sfx('laser');}
}
function golemTick(a,m,dt){let g = a.gol.find(q => q.h === m.id);if (!g){m.pg += dt/12*m.speed;if (m.pg >= 1 || !m.once){m.pg = 0;m.once = 1;const mh = 900*(1+(m.lv-1)*.3);a.gol.push(g = {h:m.id,x:m.x+1,y:m.y+2.4,px:m.x+1,py:m.y+2.4,hp:mh,mhp:mh,an:Math.PI/2,ph:0,cd:0,at:0});}}}
function golTick(a,dt){for (const g of a.gol){const m = a.ms.find(q => q.id === g.h);g.px = g.x;g.py = g.y;g.cd -= dt;g.at = Math.max(0,g.at-dt);if (!m || m.hp <= 0){g.hp = 0;continue;}
  let b = null, bd = m.rng;for (const e of a.mobs) if (e.hp > 0){const q = dist(e.x,e.y,m.x+1,m.y+1);if (q < bd){bd = q;b = e;}}
  const tx = b ? b.x : m.x+1, ty = b ? b.y : m.y+2.5, d = dist(g.x,g.y,tx,ty);g.mv = 0;if (!b) g.hp = Math.min(g.mhp,g.hp+15*dt);
  if (d > (b ? b.r+.7 : .3)){g.an = Math.atan2(ty-g.y,tx-g.x);moveBody(a,g,Math.cos(g.an)*2.6*dt,Math.sin(g.an)*2.6*dt,.4);g.mv = 1;g.ph += dt;}
  else if (b && g.cd <= 0 && m.run){g.cd = m.d.cd/m.speed;g.at = .3;g.an = Math.atan2(b.y-g.y,b.x-g.x);for (const e of a.mobs) if (e.hp > 0 && dist(e.x,e.y,b.x,b.y) < 1) hurtMob(a,e,m.dmg,{kb:[Math.cos(g.an)*4,Math.sin(g.an)*4]});fx('slam',b.x,b.y,{k:'c',r:.8});}}
  for (const g of a.gol) if (g.hp <= 0) fx('die',g.x,g.y,{c:['#aaa','#666','#333'],r:.6});a.gol = a.gol.filter(g => g.hp > 0);}

/* ---------- プレイヤー(毎フレーム) ---------- */
function plUpdate(dt){
  const p = G.pl, a = cur();p.t = (p.t || 0)+dt;for (const k of ['iv','hurtT','slow','cool','dashC']) p[k] = Math.max(0,(p[k] || 0)-dt);for (const s of SKILLS) p.scd[s.id] = Math.max(0,(p.scd[s.id] || 0)-dt);
  if (p.dead){p.dead -= dt;if (p.dead <= 0){p.dead = 0;p.hp = p.mhp;p.x = BASE.x;p.y = BASE.y+3;p.iv = 2;p.burn = p.slow = 0;fx('warp',p.x,p.y);}return;}
  p.mp = Math.min(p.mmp,p.mp+(2+p.sp.mreg*.5+EFF.mreg)*dt);if (p.burn > 0){p.burn -= dt;p.hp -= 3*dt*(1+(AREAS[a.i].g || a.i));if (p.hp < 1) p.hp = 1;}if (G.t-(p.lastC || 0) > 6 && dist(p.x,p.y,BASE.x,BASE.y) < 7) p.hp = Math.min(p.mhp,p.hp+p.mhp*.06*dt);if (p.hurtT) p.lastC = G.t;
  let sp = 4.4*(1+p.sp.spd*.02)*(p.slow > 0 ? .6 : 1), mx = inp.mx, my = inp.my;const l = Math.hypot(mx,my);if (l > 1){mx /= l;my /= l;}
  const aim = Math.atan2(inp.ay,inp.ax);p.an = aim;
  p.vx = lerp(p.vx || 0,mx*sp,1-Math.exp(-dt*22));p.vy = lerp(p.vy || 0,my*sp,1-Math.exp(-dt*22));let vx = p.vx, vy = p.vy;
  if (p.dash > 0){p.dash -= dt;vx = p.dx*15;vy = p.dy*15;if (Math.random() < dt*50) fx('dust',p.x,p.y+.3);}
  if (p.atk && !WEAPONS[p.w].shot){vx *= .55;vy *= .55;}
  p.mov = Math.hypot(vx,vy) > .4;if (p.mov) p.ph = (p.ph || 0)+dt*Math.hypot(vx,vy)*1.7;moveBody(a,p,vx*dt,vy*dt,.28);
  if (p.mov && !p.atk && !inp.atk && !inp.mouse) p.face = Math.atan2(vy,vx);else if (inp.atk || p.atk || inp.mouse) p.face = aim;if (p.face === undefined) p.face = Math.PI/2;
  // 武器
  const w = WEAPONS[p.w];
  if (inp.atk && !p.atk && p.cool <= 0){if ((w.mp || 0) <= p.mp){p.mp -= w.mp || 0;p.atk = {t:0,an:p.face,hit:0};p.cool = w.cd;p.combo = 1-(p.combo || 0);sfx(w.shot ? (w.k === 'bow' ? 'bow' : 'bolt') : w.k === 'great' ? 'heavy' : 'swing');}else if (!p.nomp || G.t-p.nomp > 2){p.nomp = G.t;note('魔力が足りない');}}
  if (p.atk){p.atk.t += dt;if (!p.atk.hit && p.atk.t >= w.w){p.atk.hit = 1;strike(a,p,w,p.atk.an);}if (p.atk.t >= Math.min(w.cd,.34)+w.w*.5) p.atk = null;}
  // 回収
  const pr = 1.6+p.sp.pick*.4+EFF.pick;if (bagN() < bagCap()) for (const d of a.drops){if (d.age < .35) continue;const q = dist(d.x,d.y,p.x,p.y);if (q < .55){const n = give(d.id,d.n);d.n -= n;if (n){fx('pick',p.x,p.y,{id:d.id,n});sfx('pick');}}else if (q < pr){const s = Math.min(q,dt*(4+(pr-q)*4));d.x += (p.x-d.x)/q*s;d.y += (p.y-d.y)/q*s;}}
  else if (a.drops.some(d => dist(d.x,d.y,p.x,p.y) < .7) && G.t-(p.fullT || -9) > 5){p.fullT = G.t;note('所持品がいっぱい。拠点で売るか倉庫へ預けよう。','bad');}
  if (a.drops.length) a.drops = a.drops.filter(d => d.n > 0);
}
const atkMul = () => 1+G.pl.sp.atk*.04+EFF.atk+(G.pl.lv-1)*.03;
function strike(a,p,w,an){
  const d = w.dmg*atkMul()*(1+(G.wl[p.w] || 0)*.12), pl = 1, o = {el:w.el,pl,jump:w.el === 'bolt' ? 2 : 0,kb:[Math.cos(an)*(w.kb ? 7 : 2.5),Math.sin(an)*(w.kb ? 7 : 2.5)]};
  if (w.deploy){a.deco.push({k:'dep',x:p.x+Math.cos(an),y:p.y+Math.sin(an),t:20,cd:0,ang:an,dmg:d,r:w.r});sfx('build');return;}
  if (w.shot){const s = w.k === 'gun' ? (Math.random()-.5)*.09 : 0;a.shots.push({x:p.x+Math.cos(an)*.6,y:p.y-.3+Math.sin(an)*.5,vx:Math.cos(an+s)*w.sp,vy:Math.sin(an+s)*w.sp,dmg:d,own:'p',k:w.shot,life:w.r/w.sp,r:.2,aoe:w.aoe,pl});fx('muzzle',p.x+Math.cos(an)*.7,p.y-.3+Math.sin(an)*.6,{an,k:w.shot});return;}
  fx('slash',p.x,p.y-.25,{an,r:w.r,arc:w.arc,el:w.el,dir:p.combo,k:w.k});let h = 0;
  for (const e of a.mobs){if (e.hp <= 0) continue;const q = dist(e.x,e.y,p.x,p.y);if (q > w.r+e.r) continue;const da = Math.abs(((Math.atan2(e.y-p.y,e.x-p.x)-an+Math.PI*3)%(Math.PI*2))-Math.PI);if (da > w.arc/2+Math.atan2(e.r,Math.max(q,.3))) continue;hurtMob(a,e,d,o);h = 1;}
  if (h && w.k === 'great') fx('shake',0,0,{n:3});
}
function skill(i){const s = SKILLS[i], p = G.pl, a = cur();if (p.dead || p.lv < s.lv) return p.lv < s.lv ? `レベル${s.lv}で使える` : '';if (p.scd[s.id] > 0) return '';if (p.mp < s.mp) return '魔力が足りない';p.mp -= s.mp;p.scd[s.id] = s.cd;const D = Math.max(12,WEAPONS[p.w].dmg)*atkMul();
  if (s.id === 'spin'){fx('spin',p.x,p.y,{r:2.8});sfx('heavy');for (const e of a.mobs) if (e.hp > 0 && dist(e.x,e.y,p.x,p.y) < 2.8+e.r){const an = Math.atan2(e.y-p.y,e.x-p.x);hurtMob(a,e,D*2.2,{pl:1,kb:[Math.cos(an)*6,Math.sin(an)*6]});}}
  if (s.id === 'volley'){for (let k = 0; k < 6; k++){const an = p.face+(k-2.5)*.35;a.shots.push({x:p.x,y:p.y-.3,vx:Math.cos(an)*9,vy:Math.sin(an)*9,dmg:D*.9+8,own:'p',k:'orb',life:1.6,r:.22,home:1,pl:1});}sfx('cannon');}
  if (s.id === 'mend'){p.hp = Math.min(p.mhp,p.hp+p.mhp*.4);p.burn = p.slow = 0;for (const l of [a.ms,a.belts]) for (const m of l) if (m.hp < m.mhp && dist(m.x,m.y,p.x,p.y) < 6){if (m.hp <= 0) a.dirty = true;m.hp = Math.min(m.mhp,m.hp+m.mhp*.25);}fx('heal',p.x,p.y,{r:6});sfx('heal');}
  return null;}
function dodge(){const p = G.pl;if (p.dead || p.dashC > 0) return;const l = Math.hypot(inp.mx,inp.my);p.dx = l > .2 ? inp.mx/l : Math.cos(p.face);p.dy = l > .2 ? inp.my/l : Math.sin(p.face);p.dash = .17;p.iv = Math.max(p.iv,.28);p.dashC = .8;sfx('dash');}
function useItem(id){const p = G.pl;if (!(G.inv[id] > 0) || p.dead) return `${ITEMS[id].n}がない`;const a = cur();
  if (id === 'potion'){if (p.hp >= p.mhp) return 'HPは満タン';p.hp = Math.min(p.mhp,p.hp+60+p.mhp*.15);fx('heal',p.x,p.y,{r:1});}
  if (id === 'mpotion'){if (p.mp >= p.mmp) return '魔力は満タン';p.mp = Math.min(p.mmp,p.mp+60);fx('heal',p.x,p.y,{r:1,m:1});}
  if (id === 'kit'){let n = 0;for (const l of [a.ms,a.belts]) for (const m of l) if (m.hp < m.mhp && dist(m.x,m.y,p.x,p.y) < 6){if (m.hp <= 0) a.dirty = true;m.hp = Math.min(m.mhp,m.hp+m.mhp*.5);n++;}if (!n) return '近くに損傷した設備がない';fx('heal',p.x,p.y,{r:6});}
  take(G.inv,id,1);sfx('heal');return null;}
// 近くで行える行動
function interact(){const p = G.pl, a = cur();if (p.dead) return null;
  for (const c of a.chests) if (!c.o && dist(c.x,c.y,p.x,p.y) < 1.5) return {k:'chest',c,n:'宝箱を開ける'};
  if (!a.bossOn && dist(a.altar.x+.5,a.altar.y+.5,p.x,p.y) < 2) return {k:'altar',n:`${MOBS[AREAS[a.i].boss].n}を呼び出す`};
  const fxx = Math.floor(p.x+Math.cos(p.face)*.9), fy = Math.floor(p.y+Math.sin(p.face)*.9);
  for (const [X,Y] of [[fxx,fy],[Math.floor(p.x),Math.floor(p.y)]]) if (inb(X,Y)){const i = idx(X,Y), m = a.ent[i];if (m && !m.belt && !m.core && m.hp < m.mhp && (m.hp <= 0 || !a.vt[i])) return {k:'fix',m,n:`${m.d.n}を修理 (${fmt(repairCost(m))})`};}
  const v = digTarget(a);if (v >= 0) return {k:'dig',i:v,n:`${ITEMS[a.vt[v]].n}を掘る`};
  if (dist(BASE.x,BASE.y,p.x,p.y) < 3.6) return {k:'base',n:'拠点を開く'};return null;}
function openChest(a,c){c.o = 1;const r = Math.random, tier = AREAS[a.i].lay ? AREAS[a.i].g-1 : a.i, k = AREAS[a.i].lay ? AREAS[a.i].P : [1,5,20][a.i];const g = Math.round((60+r()*120)*k);G.money += g;note(`宝箱から資金${fmt(g)}を得た`,'good');const st = [['green',6],['purple',3],['gold',1]][tier];dropAt(a,st[0],st[1]+Math.floor(r()*3),c.x,c.y+.6);if (c.g || r() < .35) dropAt(a,'relic',1,c.x,c.y+.6);if (c.g && r() < .6) dropAt(a,'blueprint',1,c.x,c.y+.6);dropAt(a,r() < .5 ? 'potion' : 'kit',1+Math.floor(r()*2),c.x,c.y+.6);sfx('done');G.saveSoon = 1;}
const DIG_REACH = 2.6;
const canDig = (a,i,r = DIG_REACH) => i >= 0 && a.vt[i] && a.va[i] > 0 && !a.ent[i] && dist((i%N)+.5,((i/N)|0)+.5,G.pl.x,G.pl.y) < r;
// 手の届く範囲で、向いている側を優先して最も近い鉱脈
function digTarget(a){const p = G.pl, cx = Math.floor(p.x), cy = Math.floor(p.y);let b = -1, bd = 9;
  for (let y = cy-2; y <= cy+2; y++) for (let x = cx-2; x <= cx+2; x++){if (!inb(x,y) || !canDig(a,idx(x,y),1.7)) continue;const d = dist(x+.5,y+.5,p.x+Math.cos(p.face)*.5,p.y+Math.sin(p.face)*.5);if (d < bd){bd = d;b = idx(x,y);}}
  return b;}
function dig(a,i,dt){const p = G.pl;if (!canDig(a,i)) return;if (p.digI !== i){p.digI = i;p.digP = 0;}
  p.digP = (p.digP || 0)+dt*(1+p.sp.dig*.15+EFF.dig)/(VEIN_TIER[a.vt[i]]*1.1);p.digT = .15;if (p.digP < 1) return;
  p.digP = 0;const x = (i%N)+.5, y = ((i/N)|0)+.5, k = Math.min(1,1.1/(dist(x,y,p.x,p.y) || 1)); // 離れた鉱脈の分も拾える位置に落とす
  dropAt(a,qid(a.vt[i],rollQ(.05+p.sp.dig*.03+EFF.fine)),1,p.x+(x-p.x)*k,p.y+(y-p.y)*k);sfx('dig');fx('dig',x,y,{id:a.vt[i]});if (bagN() >= bagCap()) note('所持品がいっぱい。拠点で売るか倉庫に預けよう','bad');}
function nearVein(a,id){let b = null, bd = 1e9;for (let i = 0; i < N*N; i++) if (a.vt[i] === id && a.va[i] > 0 && !a.ent[i]){const d = dist((i%N)+.5,((i/N)|0)+.5,G.pl.x,G.pl.y);if (d < bd){bd = d;b = [(i%N)+.5,((i/N)|0)+.5];}}return b;}
const bagHas = id => nOf(G.inv,id), fmtN = n => Math.ceil(n).toLocaleString('ja-JP');
// 現在の目標のヒント。場所があれば方角と距離を添える
// つなぎ方の間違いを見つけたら、目標のヒントより先に知らせる
function fixHint(a){
  for (const m of a.ms) if (m.hp > 0 && findTurn(a,m) >= 0) return {s:`${m.d.n}の矢印が搬送路のほうを向いていない。${m.d.n}を押して「搬送路に向ける」を押そう。`,xy:[m.x+m.d.s/2,m.y+m.d.s/2],n:m.d.n};
  for (const c of a.belts){const e = deadEnd(a,c);if (e) return {s:e.core ? '拠点は搬送路の荷物を受け取れない。搬送路の終点を少し消し、そこに小型倉庫か売却装置を置こう。' : e.d.ins || e.d.kind === 'store' ? `${e.d.n}のこの面からは荷物が入らない。${e.d.n}を押して「回転」し、矢印を搬送路と別の向きにしよう。` : `${e.d.n}は搬送路の荷物を受け取れない。搬送路の行き先を変えよう。`,xy:[c.x+.5,c.y+.5],n:'搬送路の終点'};}
  for (const c of a.belts){const j = jam(a,c);if (j) return {s:j.s,xy:j.m ? [j.m.x+j.m.d.s/2,j.m.y+j.m.d.s/2] : [c.x+.5,c.y+.5],n:j.m ? j.m.d.n : '止まっている場所'};}
  return null;}
function questHint(touch){const q = QUESTS[G.q], a = cur(), p = G.pl, x = fixHint(a);if (!q && !x) return null;const h = x || q.h(G,touch);let at = x ? x.xy : null;
  if (h.at === 'base') at = [BASE.x,BASE.y];else if (h.at === 'altar') at = [a.altar.x+.5,a.altar.y+.5];else if (h.at) at = nearVein(a,h.at);
  if (!at) return {s:h.s};const d = dist(at[0],at[1],p.x,p.y), dir = ['東','南東','南','南西','西','北西','北','北東'][Math.round(Math.atan2(at[1]-p.y,at[0]-p.x)/(Math.PI/4)+8)%8];
  return {s:h.s,at,w:`${x ? x.n : h.at === 'base' ? '拠点' : h.at === 'altar' ? '祭壇' : ITEMS[h.at].n}: ${d < 3 ? 'すぐ近く' : `${dir}へ${Math.round(d)}マス`}`};}

/* ---------- イベント・襲撃 ---------- */
function startRaid(a){const f = works(a);let ang = Math.random()*6.283, pos = null;for (let k = 0; k < 40 && !pos; k++){const an = ang+k*.7, x = Math.floor(BASE.x+Math.cos(an)*24), y = Math.floor(BASE.y+Math.sin(an)*24);if (inb(x,y) && !solidAt(a,x,y) && fMx[idx(x,y)] < 65535) pos = [x+.5,y+.5];}if (!pos) return false;
  const n = clamp(3+Math.floor(f/4)+(G.st.raids || 0),3,22), ps = pool(a.i);for (let k = 0; k < n; k++){const t = ps[weighted([.4,.22,.08,.18,.12])];a.mobs.push(areaMob(a,t,pos[0]+(Math.random()-.5)*3,pos[1]+(Math.random()-.5)*3,{raid:1}));}G.st.raids = (G.st.raids || 0)+1;return pos;}
function startEvent(id){const a = cur();let pos = null;
  if (id === 'raid'){fields(a);pos = startRaid(a);if (!pos) return;sfx('alarm');}
  if (id === 'meteor'){for (let k = 0; k < 60; k++){const x = Math.floor(G.pl.x+(Math.random()-.5)*24), y = Math.floor(G.pl.y+(Math.random()-.5)*24);if (!inb(x,y) || x < 6 || y < 6 || x > N-7 || y > N-7) continue;let ok = 1;for (let Y = y-1; Y <= y+1; Y++) for (let X = x-1; X <= x+1; X++){const i = idx(X,Y);if (a.ent[i] || a.obj[i] || a.vt[i] || a.ter[i] === a.liq || a.ter[i] === T_FLOOR) ok = 0;}if (!ok || fPx[idx(x,y)] === 65535) continue;
    pos = [x+.5,y+.5];fx('meteor',x+.5,y+.5);setT(a,.9,() => {fx('slam',x+.5,y+.5,{k:'c',r:2,big:1,el:'fire'});for (let q = 0; q < 10; q++) dropAt(a,'green',10,x+.5+Math.cos(q*.628)*.9,y+.5+Math.sin(q*.628)*.9);});break;}if (!pos) return;}
  G.ev = {id,t:EVENTS[id].t,pos};note(`${EVENTS[id].n}: ${EVENTS[id].d}`,id === 'raid' ? 'bad' : 'good',pos ? {x:pos[0],y:pos[1]} : null);}
function eventTick(dt){if (G.ev){G.ev.t -= dt;if (G.ev.id === 'raid' && !cur().mobs.some(m => m.raid)){note('襲撃を退けた','good');const g = 100*(1+(G.st.raids || 1))*(AREAS[G.cur].lay ? Math.pow(AREAS[G.cur].P,.92) : [1,4,15][G.cur]);earn(g);G.st.repelled = (G.st.repelled || 0)+1;G.ev = null;}else if (G.ev.t <= 0) G.ev = null;return;}
  G.evT -= dt;if (G.evT <= 0){G.evT = 150+Math.random()*90;const o = ['meteor','trader','bounty'];if (works(cur()) >= 6) o.push('raid','raid');if (G.areas.some(a => a.ms.some(m => m.t === 'manafurnace'))) o.push('storm');if (!cur().bossOn) startEvent(o[Math.floor(Math.random()*o.length)]);}}
// 遠方エリアへの襲撃は防衛力との比較で集計する
function remoteRaid(a){a.raidT -= 1;if (a.raidT > 0 || works(a) < 6) return;a.raidT = 300+Math.random()*200;let def = 0;for (const m of a.ms) if (m.hp > 0 && (m.d.kind === 'turret' || m.d.kind === 'golem') && m.net && m.net.cap >= m.d.e) def += m.dmg/m.d.cd*(m.d.aoe || m.d.chain ? 2 : 1);else if (m.hp > 0 && m.d.kind === 'wall') def += m.hp/1200;
  const th = (12+works(a)*1.2)*(AREAS[a.i].lay ? Math.pow(AREAS[a.i].P,.84) : [1,4,12][a.i])*(.7+Math.random()*.6);if (def >= th){note(`${AREAS[a.i].n}の襲撃を防衛設備が退けた`,'good');return;}const k = 1-def/th, l = a.ms.filter(m => m.hp > 0);let n = Math.ceil(l.length*.18*k);while (n-- > 0 && l.length){const m = l.splice(Math.floor(Math.random()*l.length),1)[0];hurtEnt(a,m,m.mhp*(.3+k*.6));}a.dirty = true;note(`${AREAS[a.i].n}が襲撃を受け、設備が損傷した`,'bad');}
function mcGoals(a){const s = [];for (const m of a.ms) if (m.hp > 0 && m.d.kind !== 'wall') for (let y = m.y; y < m.y+m.d.s; y++) for (let x = m.x; x < m.x+m.d.s; x++) s.push(idx(x,y));if (!s.length) s.push(idx(BASE.x,BASE.y+3));return s;}

// 経路の更新。柵や壁がないときは2種類の経路が同じになるので写すだけにする
function fields(a){const w = a.ms.some(m => m.d.kind === 'wall' && m.hp > 0), P = [cellAt(G.pl.x,G.pl.y)], M_ = mcGoals(a);flowField(a,P,fPl);flowField(a,M_,fMc);if (w){flowField(a,P,fPx,true);flowField(a,M_,fMx,true);}else {fPx.set(fPl);fMx.set(fMc);}a.hn = 0;for (const e of a.mobs) if (e.hunt && e.hp > 0) a.hn++;}
/* ---------- 固定更新(20回/秒) ---------- */
let tk = 0;
function tickSim(dt){
  tk++;G.t += dt;const a = cur();
  tickBelts(a,dt);if (tk%2 === 0) tickMachines(a,dt*2);
  fT -= dt;if (fT <= 0){fT = .35;fields(a);}
  spawnTick(a,dt);for (const e of a.mobs) if (!e.dead) mobTick(a,e,dt);a.mobs = a.mobs.filter(e => !e.dead);teleTick(a,dt);shotTick(a,dt);golTick(a,dt);
  for (const d of a.drops){d.age += dt;if (d.z > 0 || d.vz > 0){d.vz -= 14*dt;d.z += d.vz*dt;if (!solidAt(a,Math.floor(d.x+d.vx*dt),Math.floor(d.y+d.vy*dt),true)){d.x += d.vx*dt;d.y += d.vy*dt;}if (d.z <= 0){d.z = 0;if (d.vz < -1.5){d.vz *= -.35;d.vx *= .5;d.vy *= .5;}else {d.vz = 0;}}}}
  for (const d of a.deco){d.t -= dt;d.cd -= dt;let b = null, bd = d.r;for (const e of a.mobs) if (e.hp > 0){const q = dist(e.x,e.y,d.x,d.y);if (q < bd){bd = q;b = e;}}if (b){d.ang = Math.atan2(b.y-d.y,b.x-d.x);if (d.cd <= 0){d.cd = .45;a.shots.push({x:d.x,y:d.y-.4,vx:Math.cos(d.ang)*13,vy:Math.sin(d.ang)*13,dmg:d.dmg,own:'p',k:'mana',life:.7,r:.2,aoe:.8});sfx('bolt');}}}a.deco = a.deco.filter(d => d.t > 0);
  for (let i = timers.length-1; i >= 0; i--){timers[i].t -= dt;if (timers[i].t <= 0){const f = timers[i].f;timers.splice(i,1);f();}}
  tickRes(dt);eventTick(dt);
  // 発見範囲
  if (tk%5 === 0){const X = Math.floor(G.pl.x), Y = Math.floor(G.pl.y);for (let y = -10; y <= 10; y++) for (let x = -13; x <= 13; x++) if (inb(X+x,Y+y) && x*x*.6+y*y < 100) a.seen[idx(X+x,Y+y)] = 1;}
  if (tk%20 === 0){ // 遠方エリアは1秒ごとに同じ計算をまとめて実行
    for (const r of G.areas) if (r !== a && r.ms.length){remoteStep(r,1);remoteRaid(r);}
    questTick();if (tk%200 === 0){G.hist.push([Math.round(G.st.minIn),Math.round(G.st.minOut)]);if (G.hist.length > 30) G.hist.shift();G.st.minIn = G.st.minOut = 0;for (const k in G.rate){G.last[k] = G.rate[k];G.rate[k] = {};}}
  }
}
function remoteStep(a,sec){const n = 5;for (let i = 0; i < n; i++){tickBelts(a,sec/n);tickMachines(a,sec/n);}}
function questTick(){if (G.q >= QUESTS.length) return;const q = QUESTS[G.q], [v,t] = q.c(G);if (v >= t){const r = q.r;if (r.g) earn(r.g);if (r.rp) G.rp += r.rp;for (const k in r.i || {}){const g = give(k,r.i[k]);dropAt(cur(),k,r.i[k]-g,G.pl.x,G.pl.y+1);}note(`目標達成: ${q.n}(報酬 ${fmt(r.g || 0)}${r.rp ? `・研究P ${r.rp}` : ''}${r.i ? '・' + Object.keys(r.i).map(k => `${ITEMS[k].n}×${r.i[k]}`).join('・') : ''})`,'good');sfx('done');G.q++;G.saveSoon = 1;if (G.q === HUNT_Q) note('魔物が設備を狙い始めた。柵や防壁、弩砲で守ろう。','bad');if (G.q === QUESTS.length) G.won = 1;}}
function travel(i){if (!AREAS[i] || !isOpen(i) || i === G.cur) return;const o = cur();o.shots = [];o.tele = [];o.mobs = [];o.bossOn = null;timers.length = 0;if (G.ev && G.ev.id === 'raid') G.ev = null;G.cur = i;area(i);G.visited[i] = 1;G.pl.x = BASE.x;G.pl.y = BASE.y+3;fT = 0;G.saveSoon = 1;}
// 追加マップの開拓。条件を満たさないときは理由を返す
function openWhy(i){const A = AREAS[i], b = REG_BOSS[A.g];return isOpen(i) ? '開拓済み' : !G.st.boss[b] ? `${MOBS[b].n}を倒すと開拓できる` : G.money < A.cost ? `資金が${fmt(A.cost-G.money)}足りない` : null;}
function openArea(i){const w = openWhy(i);if (w) return w;pay(AREAS[i].cost);G.open[i] = 1;note(`${AREAS[i].n}への道が開いた`,'good');sfx('done');G.saveSoon = 1;return null;}
function unlockArea(){const i = G.unl;if (i >= 3) return;const k = AREAS[i].key;if (!(G.inv[k] > 0)) return `${ITEMS[k].n}が必要`;take(G.inv,k,1);if (i === 1) {} else dropAt(cur(),k,1,G.pl.x,G.pl.y+1);G.unl++;note(`${AREAS[i].n}への道が開いた`,'good');sfx('done');return null;}

/* ---------- 新規・保存・復元 ---------- */
function blank(seed){return {v:1,seed,t:0,money:250,rp:0,cur:0,unl:1,visited:{0:1},open:{},done:{},inv:{},parts:{},seenItems:{},res:{},act:null,q:0,ev:null,evT:200,codex:{},wl:{},own:{sword:1,a0:1},hist:[],
  rate:{prod:{},cons:{},sold:{}},last:{prod:{},cons:{},sold:{}},st:{kills:0,soldN:0,mined:0,moved:0,sent:0,earned:0,spent:0,autoSold:0,rpMade:0,minIn:0,minOut:0,prod:{},cons:{},sold:{},made:{},boss:{}},
  pl:{x:BASE.x,y:BASE.y+3,hp:106,mp:60,lv:1,xp:0,pts:0,sp:{atk:0,def:0,hp:0,spd:0,dig:0,pick:0,mp:0,mreg:0},w:'sword',bar:['sword',null,null,null],eq:{armor:'a0',charm:null},scd:{},iv:0,cool:0,face:Math.PI/2},areas:[]};}
const CORE = {core:1,x:47,y:47,hp:1,d:{n:'拠点施設',s:3,kind:'core'}};
function addCore(a){for (let y = 46; y < 49; y++) for (let x = 47; x < 50; x++) a.ent[idx(x,y)] = CORE;CORE.y = 46;}
function newGame(seed){G = blank(seed);for (let i = 0; i < 3; i++){const a = genArea(i,seed);addCore(a);G.areas.push(a);}G.pl.x = BASE.x+.5;G.pl.y = BASE.y+2.6;recalc();G.pl.hp = G.pl.mhp;G.pl.mp = G.pl.mmp;return G;}
const pack = o => {const k = {};for (const f of o) k[f] = 1;return f => k[f];};
function saveData(){
  const g = {...G};delete g.areas;delete g.saveSoon;g.pl = {...G.pl,atk:null,dead:0};if (G.pl.dead){g.pl.hp = G.pl.mhp;g.pl.x = BASE.x+.5;g.pl.y = BASE.y+2.6;}
  g.A = G.areas.map(a => {const o = {i:a.i,fnd:[],obj:Object.keys(a.diff.obj).map(Number),ter:a.diff.ter,vein:Object.keys(a.diff.vein).map(i => [+i,a.vt[i],Math.round(a.va[i]*100)/100]),chests:a.chests.map(c => c.o),raidT:a.raidT,drops:a.drops.map(d => [d.id,d.n,+d.x.toFixed(2),+d.y.toFixed(2)])};
    a.fnd.forEach((f,i) => {if (f) o.fnd.push([i,f]);});let s = '', b = 0;for (let i = 0; i < NN; i++){b = b*2+(a.seen[i] ? 1 : 0);if (i%4 === 3){s += b.toString(16);b = 0;}}o.seen = s.replace(/0{8,}/g,m => `z${m.length.toString(36)}.`).replace(/f{8,}/g,m => `y${m.length.toString(36)}.`);
    o.belts = a.belts.map(c => [c.t,c.x,c.y,c.dir,Math.round(c.hp),c.items.map(i => [i.id,+i.p.toFixed(3),i.from,i.out]),c.set || 0,c.sr]);
    o.ms = a.ms.map(m => ({t:m.t,x:m.x,y:m.y,dir:m.dir,hp:+m.hp.toFixed(1),lv:m.lv,mods:m.mods,inp:m.inp,out:m.out,rec:m.rec,busy:m.busy,bq:m.bq,busyI:m.busyI,pg:+m.pg.toFixed(4),on:m.on,pri:m.pri,set:m.set,fuel:+m.fuel.toFixed(2),store:m.store,sh:m.sh,sold:m.sold,carry:m.dr && m.dr.c,gateOk:m.gateOk,nm:m.nm}));
    o.mobs = a.mobs.filter(m => !m.boss && !m.minion).map(m => [m.t,+m.x.toFixed(1),+m.y.toFixed(1),Math.round(m.hp),m.raid ? 1 : 0]);return o;});
  return g;
}
function loadData(g){
  const n = blank(g.seed);G = {...n,...g,st:{...n.st,...g.st},pl:{...n.pl,...g.pl,sp:{...n.pl.sp,...g.pl.sp}}};delete G.A;G.areas = [];uid = 1;
  g.A.forEach((o,n) => {const i = o.i ?? n;if (!AREAS[i]) return;const a = genArea(i,g.seed);addCore(a);G.areas.push(a);
    for (const j of o.obj){a.obj[j] = 0;a.diff.obj[j] = 0;}for (const j in o.ter){a.ter[j] = o.ter[j];a.diff.ter[j] = o.ter[j];}for (const [j,t,v] of o.vein){a.vt[j] = t;a.va[j] = v > 0 ? v : a.va[j] || 60;a.diff.vein[j] = 1;}for (const [j,f] of o.fnd) a.fnd[j] = f;o.chests.forEach((c,k) => a.chests[k] && (a.chests[k].o = c));a.raidT = o.raidT;
    const s = o.seen.replace(/z(\w+)\./g,(_,n) => '0'.repeat(parseInt(n,36))).replace(/y(\w+)\./g,(_,n) => 'f'.repeat(parseInt(n,36)));for (let q = 0; q < s.length; q++){const b = parseInt(s[q],16);for (let w = 0; w < 4; w++) a.seen[q*4+w] = b>>(3-w)&1;}
    for (const d of o.drops) a.drops.push({id:d[0],n:d[1],x:d[2],y:d[3],z:0,vx:0,vy:0,vz:0,age:1});
    const put = m => {for (let y = m.y; y < m.y+m.d.s; y++) for (let x = m.x; x < m.x+m.d.s; x++) a.ent[idx(x,y)] = m;(m.belt ? a.belts : a.ms).push(m);};
    for (const b of o.belts){if (!M[b[0]]) continue;const m = mkEnt(b[0],b[1],b[2],b[3]);m.hp = b[4];m.items = b[5].map(q => ({id:q[0],p:q[1],from:q[2],out:q[3],v:0}));if (b[6]) m.set = b[6];m.sr = b[7] || 0;put(m);}
    for (const q of o.ms){if (!M[q.t]) continue;const m = mkEnt(q.t,q.x,q.y,q.dir);if (q.carry) m.dr = {x:q.x+1,y:q.y+1,c:q.carry};delete q.carry;Object.assign(m,q);put(m);}
    for (const c of a.belts) linkCell(a,c);for (const m of a.ms) linkMachine(a,m);
    for (const m of o.mobs) if (MOBS[m[0]]){const e = areaMob(a,m[0],m[1],m[2],m[4] ? {raid:1} : {});e.hp = m[3];a.mobs.push(e);}a.dirty = true;});
  recalc();return G;
}
