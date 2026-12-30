'use strict';
/* 地形生成・グリッド・共通関数 */
const N = 96, NN = N * N, TILE = 32;
const DX = [0,1,0,-1], DY = [-1,0,1,0];
const T_GRASS = 0, T_SOIL = 1, T_ROCK = 2, T_WATER = 3, T_LAVA = 4, T_FLOOR = 5;
const O_NONE = 0, O_TREE = 1, O_ROCK = 2, O_WALL = 3, O_CLIFF = 4;
const idx = (x,y) => y * N + x;
const inb = (x,y) => x >= 0 && y >= 0 && x < N && y < N;
const clamp = (v,a,b) => v < a ? a : v > b ? b : v;
const lerp = (a,b,t) => a + (b - a) * t;
const dist = (a,b,c,d) => Math.hypot(a - c, b - d);
const fmt = v => Math.floor(v).toLocaleString('ja-JP');
const BASE = {x:48,y:48};

function rng(seed){let s = seed >>> 0;return () => {s = (s + 0x6D2B79F5) >>> 0;let t = Math.imul(s ^ (s >>> 15), 1 | s);t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};}
function hash2(x,y,s){let h = Math.imul(x,374761393) + Math.imul(y,668265263) + Math.imul(s,1274126177) | 0;h = Math.imul(h ^ (h >>> 13), 1274126177);return ((h ^ (h >>> 16)) >>> 0) / 4294967296;}
function vnoise(x,y,s){const xi = Math.floor(x), yi = Math.floor(y);let fx = x - xi, fy = y - yi;fx = fx*fx*(3-2*fx);fy = fy*fy*(3-2*fy);
  return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),fx),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),fx),fy);}
const fbm = (x,y,s) => vnoise(x,y,s)*.55 + vnoise(x*2.1,y*2.1,s+7)*.3 + vnoise(x*4.3,y*4.3,s+13)*.15;

function genArea(ai, seed){
  const A = AREAS[ai], L = LAYOUT[A.lay], r = rng(seed + ai * 7919), s = (seed + ai * 101) | 0;
  const a = {i:ai, b:A.b, ter:new Uint8Array(NN), obj:new Uint8Array(NN), vt:new Array(NN).fill(null), va:new Float32Array(NN),
    fnd:new Uint8Array(NN), ent:new Array(NN).fill(null), seen:new Uint8Array(NN), ms:[], belts:[], mobs:[], drops:[], shots:[], tele:[], deco:[],
    chests:[], camps:[], altar:null, diff:{obj:{},ter:{},vein:{}}, dirty:true, nets:[], raidT:300, gol:[]};
  const {ter,obj} = a, liquid = BIOMES[A.b].lava ? T_LAVA : T_WATER;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){
    const i = idx(x,y), e = fbm(x/15,y/15,s), k = fbm(x/11,y/11,s+50), d = dist(x,y,BASE.x,BASE.y);
    let t = fbm(x/7,y/7,s+90) > .58 ? T_SOIL : T_GRASS;
    if (k > (L ? L.rock : .6)) t = T_ROCK;
    if (e < (L ? L.liq : ai === 2 ? .37 : .33) && d > 13) t = liquid;
    let rid = 0;if (L && d > 14 && (L.river || L.ridge)){const q = Math.abs(fbm(x/20,y/20,s+200)-.5);if (q < L.river) t = liquid;else if (q < L.ridge){t = T_ROCK;rid = 1;}}
    if (d < 5) t = T_SOIL; else if (d < 9 && t === T_ROCK) t = T_GRASS;
    ter[i] = t;
    if (d > 9 && t !== liquid){
      const f = fbm(x/9,y/9,s+30), h = hash2(x,y,s+3);
      if (t === T_ROCK){ if (h < (rid ? .8 : .13)) obj[i] = O_ROCK; }
      else if (f > (L ? L.tf : .55) && h < (L ? L.th : ai === 2 ? .14 : .3)) obj[i] = O_TREE;
      else if (h < .018) obj[i] = O_ROCK;
    }
    const edge = Math.min(x,y,N-1-x,N-1-y);
    if (edge < 2 + fbm(x/4,y/4,s+70) * 3){obj[i] = O_CLIFF; ter[i] = T_ROCK;}
  }
  const clear = (cx,cy,rad,tt) => {for (let y = Math.floor(cy-rad); y <= cy+rad; y++) for (let x = Math.floor(cx-rad); x <= cx+rad; x++)
    if (inb(x,y) && dist(x,y,cx,cy) <= rad && obj[idx(x,y)] !== O_CLIFF){obj[idx(x,y)] = 0; const c = ter[idx(x,y)]; if (tt !== undefined) ter[idx(x,y)] = tt; else if (c === liquid) ter[idx(x,y)] = T_SOIL;}};
  const path = (x0,y0,x1,y1) => {let x = x0, y = y0, w = 0;for (let n = 0; n < 400 && dist(x,y,x1,y1) > 1; n++){w += (r() - .5) * .5; w *= .9;const an = Math.atan2(y1-y,x1-x) + w;x += Math.cos(an) * .8;y += Math.sin(an) * .8;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){const X = Math.round(x+dx*.6), Y = Math.round(y+dy*.6);if (inb(X,Y)){const i = idx(X,Y);if (obj[i] !== O_CLIFF && obj[i] !== O_WALL && ter[i] !== T_FLOOR){obj[i] = 0;if (ter[i] !== T_ROCK || r() < .7) ter[i] = T_SOIL;}}}}};
  const used = [];
  const spot = (dmin,dmax,gap) => {for (let k = 0; k < 400; k++){const an = r()*6.283, d = dmin + r()*(dmax-dmin), x = Math.round(BASE.x + Math.cos(an)*d), y = Math.round(BASE.y + Math.sin(an)*d);
    if (x < 8 || y < 8 || x > N-9 || y > N-9) continue;if (used.every(u => dist(u.x,u.y,x,y) > gap + u.r)){return {x,y};}}return {x:12+Math.floor(r()*70),y:12+Math.floor(r()*70)};};
  // 祭壇(ボス)
  const al = spot(33,38,8); used.push({...al,r:8}); a.altar = al;
  clear(al.x,al.y,6.5,T_FLOOR);path(BASE.x,BASE.y,al.x,al.y);clear(al.x,al.y,6.5,T_FLOOR);
  for (let k = 0; k < 10; k++){const an = k/10*6.283, x = Math.round(al.x+Math.cos(an)*6.4), y = Math.round(al.y+Math.sin(an)*6.4); if (k % 5) obj[idx(x,y)] = O_WALL;}
  // 遺跡
  for (let k = 0; k < 3; k++){
    const p = spot(22,37,7); used.push({...p,r:6});
    path(BASE.x + (p.x-BASE.x)*.3, BASE.y + (p.y-BASE.y)*.3, p.x, p.y);
    const w = 5 + (k % 2), h = 4;
    for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++){const X = p.x+x, Y = p.y+y; if (!inb(X,Y)) continue; const i = idx(X,Y);
      ter[i] = T_FLOOR; obj[i] = 0; const e = Math.abs(x) === w || Math.abs(y) === h; if (e && !(Math.abs(x) < 2) && !(Math.abs(y) < 1 && k) && r() < .88) obj[i] = O_WALL;
      if (!e && x === 0 && Math.abs(y) === 1 && r() < .6) obj[i] = O_WALL;}
    a.chests.push({x:p.x-w+1.5,y:p.y-h+1.5,g:1,o:0},{x:p.x+w-1.5,y:p.y+h-1.5,g:1,o:0});
    a.camps.push({x:p.x,y:p.y,n:5,g:1});
  }
  // 野外の宝箱
  for (let k = 0; k < 5; k++){const p = spot(18,40,3); used.push({...p,r:1}); clear(p.x,p.y,1.6); a.chests.push({x:p.x,y:p.y,g:0,o:0});}
  // 鉱脈
  const vein = (id,cx,cy,rad) => {for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++){const X = cx+x, Y = cy+y;if (!inb(X,Y)) continue;const i = idx(X,Y);
    if (Math.hypot(x,y) + (hash2(X,Y,s+5)-.5)*1.3 < rad && obj[i] !== O_CLIFF && obj[i] !== O_WALL && ter[i] !== T_FLOOR && !a.vt[i]){obj[i] = 0;if (ter[i] !== T_ROCK) ter[i] = T_SOIL;a.vt[i] = id;a.va[i] = Math.round(VEIN_AMT[id]*(.8+hash2(X,Y,s+6)*.5));}}};
  const a0 = r()*6.283;
  A.near.forEach((id,k) => {const an = a0 + k/A.near.length*6.283, d = 10.5 + r()*1.5, x = Math.round(BASE.x+Math.cos(an)*d), y = Math.round(BASE.y+Math.sin(an)*d);clear(x,y,4.2);vein(id,x,y,2.3);used.push({x,y,r:3});});
  A.veins.forEach((id,k) => {const rare = id === 'gold' || (id === 'purple' && ai === 1);for (let q = 0; q < (rare ? 2 : 3); q++){const p = spot(rare ? 26 : 16, 40, 5);used.push({...p,r:3});clear(p.x,p.y,3.5);vein(id,p.x,p.y,rare ? 1.7 : 1.9 + r()*.9);
    if (q === 0) path(BASE.x+(p.x-BASE.x)*.25,BASE.y+(p.y-BASE.y)*.25,p.x,p.y);}});
  for (let k = 0; k < 14; k++){const p = spot(14,41,3);a.camps.push({x:p.x,y:p.y,n:2+Math.floor(r()*3),g:0});}
  clear(BASE.x,BASE.y,6,T_SOIL);
  a.liq = liquid;
  // 到達できない宝箱・鉱脈には道を通す
  const f = new Uint16Array(NN), goals = [...a.chests,...used.filter(u => u.r === 3)];
  for (const c of goals){flowField(a,[idx(BASE.x,BASE.y+3)],f);if (f[idx(Math.floor(c.x),Math.floor(c.y))] === 65535) path(BASE.x,BASE.y,Math.floor(c.x),Math.floor(c.y));}
  // 遺跡どうしが重なって閉ざされた場所は、壁に穴をあける(追加マップのみ。最初の3エリアの地形は変えない)
  if (L) for (const c of goals){flowField(a,[idx(BASE.x,BASE.y+3)],f);if (f[idx(Math.floor(c.x),Math.floor(c.y))] < 65535) continue;
    let x = c.x, y = c.y;for (let n = 0; n < 90 && f[idx(Math.floor(x),Math.floor(y))] === 65535; n++){for (const [dx,dy] of [[0,0],[1,0],[0,1]]){const i = idx(Math.floor(x)+dx,Math.floor(y)+dy);if (obj[i] !== O_CLIFF) obj[i] = 0;if (ter[i] === liquid) ter[i] = T_SOIL;}const d = dist(x,y,BASE.x,BASE.y) || 1;x += (BASE.x-x)/d*.7;y += (BASE.y-y)/d*.7;}}
  return a;
}
// 歩行可否。w=true は設備も障害物とみなす
const gateAt = (a,x,y) => {const e = inb(x,y) && a.ent[idx(x,y)];return !!(e && !e.belt && e.d.gate);};
function solidAt(a,x,y,ghost){
  if (!inb(x,y)) return true;const i = idx(x,y);
  if (a.obj[i]) return true;
  const t = a.ter[i];if ((t === T_WATER || t === T_LAVA) && !a.fnd[i]) return true;
  if (ghost) return false;
  const e = a.ent[i];return !!e && !e.belt && !(e.hp <= 0 && e.d.kind === 'wall');
}
function moveBody(a,o,dx,dy,r){
  const hit = (x,y) => {for (let Y = Math.floor(y-r); Y <= Math.floor(y+r); Y++) for (let X = Math.floor(x-r); X <= Math.floor(x+r); X++) if (solidAt(a,X,Y) && !(o === G.pl && gateAt(a,X,Y))) return true;return false;}; // 門はプレイヤーだけ通れる
  if (hit(o.x,o.y)){ // 埋まった場合は最寄りの空きへ
    for (let d = 1; d < 9; d++) for (let k = 0; k < 16; k++){const x = o.x+Math.cos(k*.3927)*d*.5, y = o.y+Math.sin(k*.3927)*d*.5;if (!hit(x,y)){o.x = x;o.y = y;return true;}}
  }
  let b = false;
  if (!hit(o.x+dx,o.y)) o.x += dx; else b = true;
  if (!hit(o.x,o.y+dy)) o.y += dy; else b = true;
  return b;
}
function losClear(a,x0,y0,x1,y1){const d = dist(x0,y0,x1,y1), n = Math.ceil(d*3);for (let k = 1; k < n; k++){const x = Math.floor(lerp(x0,x1,k/n)), y = Math.floor(lerp(y0,y1,k/n));if (inb(x,y)){const o = a.obj[idx(x,y)];if (o === O_WALL || o === O_CLIFF) return false;}}return true;}
const wallAt = (a,x,y) => {if (!inb(x,y)) return null;const e = a.ent[idx(x,y)];return e && !e.belt && e.hp > 0 && e.d.kind === 'wall' ? e : null;};
// 目標群からの幅優先距離場。thru=true は柵・壁を通れるものとして数える(壊して進む経路)
function flowField(a,starts,out,thru){
  out.fill(65535);const q = new Int32Array(NN);let h = 0, t = 0;
  for (const i of starts){if (out[i] !== 0){out[i] = 0;q[t++] = i;}}
  while (h < t){const i = q[h++], x = i % N, y = (i / N) | 0, v = out[i] + 1;
    for (let d = 0; d < 4; d++){const X = x+DX[d], Y = y+DY[d];if (!inb(X,Y)) continue;const j = idx(X,Y);if (out[j] <= v || (solidAt(a,X,Y) && !(thru && wallAt(a,X,Y)))) continue;out[j] = v;q[t++] = j;}}
}
function flowDir(f,x,y){const cx = Math.floor(x), cy = Math.floor(y);let b = inb(cx,cy) ? f[idx(cx,cy)] : 65535, bx = 0, by = 0;
  if (b === 0) return null;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){if (!dx && !dy) continue;const X = cx+dx, Y = cy+dy;if (!inb(X,Y)) continue;
    if (dx && dy && (f[idx(cx+dx,cy)] === 65535 || f[idx(cx,cy+dy)] === 65535)) continue;const v = f[idx(X,Y)];if (v < b){b = v;bx = X+.5-x;by = Y+.5-y;}}
  const l = Math.hypot(bx,by);return l ? [bx/l,by/l] : null;}
