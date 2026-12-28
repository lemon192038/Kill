'use strict';
/* 起動・入力・保存・メインループ */
const KEY = 'mi_save', KEYB = 'mi_save_b';let playing = false, lastSave = 0, savedAt = null;
const ls = {get:k => {try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v) => {try{localStorage.setItem(k,v);return true;}catch(e){return false;}}};
try{Object.assign(CFG,JSON.parse(ls.get('mi_cfg') || '{}'));}catch(e){}
const hasSave = () => !!(ls.get(KEY) || ls.get(KEYB));
function save(){if (!playing) return null;const s = JSON.stringify(saveData()), old = ls.get(KEY);if (old) ls.set(KEYB,old);lastSave = 0;if (!ls.set(KEY,s)) return 'このブラウザに保存できない。設定の保存コードを控えておこう。';savedAt = new Date();return null;}
const saveInfo = () => savedAt ? `最後の保存 ${savedAt.getHours()}:${String(savedAt.getMinutes()).padStart(2,'0')}` : 'この起動ではまだ保存していない。';
function startWith(f){f();playing = true;document.body.classList.remove('title');closePanel();setTool(null);undo.length = 0;cam.x = G.pl.x;cam.y = G.pl.y;cam.free = null;cam.tz = innerWidth < 800 ? 1.35 : 1.7;shown = G.money;for (const k in HT) delete HT[k];P_ = [];F_ = [];TX = [];chArea = -1;audioOn();}
function continueGame(){for (const k of [KEY,KEYB]){const s = ls.get(k);if (!s) continue;try{const d = JSON.parse(s);startWith(() => loadData(d));if (k === KEYB) note('保存データが壊れていたため、一つ前から復元した','bad');return;}catch(e){console.warn('load failed',k,e);}}say('保存データを読み込めなかった');toTitle();}
function freshGame(){startWith(() => newGame((Math.random()*1e9)|0));save();note('ようこそ、開拓者。左の目標に沿って進めよう。','good');}
function toTitle(){playing = false;document.body.classList.add('title');closePanel();setTool(null);demo();const h = hasSave();$('title').innerHTML = `<h1>MAGIC<br>INDUSTRY</h1><p>魔物を倒して魔石を集め、採掘機と搬送路をつなぎ、未開の地に工場網を築く。</p><div class="btns">${h ? '<button class="pri" data-a="cont">続きから</button>' : ''}<button class="${h ? '' : 'pri'}" data-a="newg">新しく始める</button><button data-a="help">遊び方</button><button data-a="paste">保存コード</button></div>`;}
/* タイトルの背景は、同じエンジンで動く小さな工場 */
function demo(){
  newGame(20261228);const a = cur();for (let y = 34; y < 62; y++) for (let x = 30; x < 72; x++){const i = idx(x,y);if (dist(x,y,48,48) < 15){a.obj[i] = 0;if (a.ter[i] >= 2) a.ter[i] = 0;a.vt[i] = null;}}
  for (const k in RESEARCH) G.res[k] = 1;recalc();G.money = 1e8;for (const k in ITEMS) G.inv[k] = 500;G.pl.x = 53.5;G.pl.y = 52.2;G.pl.face = 2.6;G.pl.eq.armor = 'a1';G.evT = 1e9;
  const P = (t,x,y,d = 0,f) => {if (M[t].kind === 'mine') for (let Y = y; Y < y+M[t].s; Y++) for (let X = x; X < x+M[t].s; X++){a.vt[idx(X,Y)] = f;a.va[idx(X,Y)] = 9999;}build(a,t,x,y,d,true);return a.ent[idx(x,y)];}, L = (t,x,y,n,d) => {for (let i = 0; i < n; i++) P(t,x+DX[d]*i,y+DY[d]*i,d);};
  for (const [X,Y,v] of [[39,40,'blue'],[42,38,'iron_ore'],[38,45,'coal'],[59,38,'copper_ore']]) for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) if (hash2(X+x,Y+y,3) < .75){a.vt[idx(X+x,Y+y)] = v;a.va[idx(X+x,Y+y)] = 9999;}
  P('miner_m',42,38,2,'iron_ore');P('miner_l',38,40,1,'blue').d = {...M.miner_l,rate:.42};L('belt2',43,40,1,2);L('belt2',43,41,9,1);L('belt2',41,41,2,1);
  P('sorter',52,41,1).set.f = {0:['iron_ore'],1:['blue'],3:[]};{const q = P('furnace',53,40,1);q.lv = 3;mstat(q);}L('belt2',55,40,3,1);P('storage_s',58,39,1);P('seller',60,39,0);L('belt2',52,42,2,2);const f = P('furnace',52,44,1);setRecipe(f,'f_mana');f.lv = 3;mstat(f);L('belt4',54,44,3,1);P('storage_l',57,43,1);
  P('managen',47,43,0).inp.red = 10;P('steam',43,43,0).inp.coal = 10;P('lab',56,48,0);P('cannon',36,45,3);P('ballista',37,43,3);P('ballista',37,48,3);P('tesla',61,46,1);P('relay',54,47);P('relay',41,46);P('battery',46,44);P('tower',40,49,0).inp.mana_crystal = 10;P('manafurnace',44,49,0).inp.blue = 10;P('synth',60,50,3);for (let i = 0; i < 5; i++) P('wall',35,41+i+(i > 2 ? 3 : 0));
  for (let i = 0; i < 700; i++){for (const m of a.ms) if (m.d.kind === 'gen' || m.d.kind === 'mgen') m.fuel = 50;tickBelts(a,.05);if (i%2) tickMachines(a,.1);}
  cam.x = 48;cam.y = 45;cam.free = null;chArea = -1;
}
/* ---------- 入力 ---------- */
const keys = {}, ptr = new Map();let mouse = {x:0,y:0,over:false}, pinch = null, pan = null, lastTouch = 0;
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
addEventListener('keydown',e => {if (typing(e) || e.ctrlKey || e.metaKey) return;const k = e.code;if (!$('modal').hidden){if (k === 'Escape') A.mclose();return;}if (!playing) return;if (keys[k]) return;keys[k] = 1;audioOn();document.body.classList.remove('touch');
  const m = {KeyB:'build',KeyT:'research',KeyI:'bag',KeyU:'gear',KeyP:'stats',KeyM:'map',KeyJ:'book',KeyO:'set'}[k];if (m) openPanel(m);
  if (/^Digit[1-4]$/.test(k)) A.weapon(+k[5]-1);if (k === 'KeyQ') A.skill(0);if (k === 'KeyF') A.skill(1);if (k === 'KeyC') A.skill(2);if (k === 'KeyZ') A.use('potion');if (k === 'KeyX') A.use('mpotion');if (k === 'KeyV') A.use('kit');
  if (k === 'Space'){dodge();e.preventDefault();}if (k === 'KeyR' && ui.tool && ui.tool.dir !== undefined) A.rot();else if (k === 'KeyR' && ui.sel) A.mrot();if (k === 'KeyE'){if (ui.act && ui.act.k === 'dig') digDown();else doAct();}if (k === 'Escape'){if (ui.tool) setTool(null);else if (ui.panel) closePanel();}if (k === 'Tab') e.preventDefault();});
addEventListener('keyup',e => {keys[e.code] = 0;if (e.code === 'KeyE') digUp();});addEventListener('blur',() => {for (const k in keys) keys[k] = 0;inp.atk = false;ptr.clear();pinch = pan = null;});
function doAct(){const a = ui.act;if (!a) return;if (a.k === 'chest') openChest(cur(),a.c);if (a.k === 'altar') modal(`<h2>${MOBS[AREAS[G.cur].boss].n}を呼び出す</h2><p>強力なボスが現れる。赤い範囲は攻撃の予兆なので、踏まないように動こう。離れすぎると祭壇へ戻る。</p><div class="btns"><button data-a="mclose">やめる</button><button class="pri" data-a="mok">呼び出す</button></div>`,() => say(summonBoss(cur())));if (a.k === 'fix') say(repairEnt(cur(),a.m));if (a.k === 'base') openPanel('bag',1);}
// 採掘: 短く押すと自動で掘り続け、もう一度押すか移動すると止まる。長押しは押している間だけ掘る
let digAuto = -1, digT0 = 0, digWas = false;
const digDown = () => {digWas = digAuto >= 0;digAuto = -1;digT0 = performance.now();keys.act = 1;}, digUp = () => {if (!keys.act) return;keys.act = 0;if (!digWas && performance.now()-digT0 < 400 && ui.act && ui.act.k === 'dig') digAuto = ui.act.i;};
$('act').addEventListener('pointerdown',e => {e.preventDefault();audioOn();try{$('act').setPointerCapture(e.pointerId);}catch(_){}if (ui.act && ui.act.k === 'dig') digDown();else doAct();});for (const t of ['pointerup','pointercancel']) $('act').addEventListener(t,digUp);
// 鉱脈は1マスより大きく見えるので、押した場所のまわりも調べる
function veinAt(wx,wy){const a = cur(), x = Math.floor(wx), y = Math.floor(wy);let b = -1, bd = 1.3;for (let Y = y-1; Y <= y+1; Y++) for (let X = x-1; X <= x+1; X++) if (inb(X,Y) && a.vt[idx(X,Y)] && a.va[idx(X,Y)] > 0 && !a.ent[idx(X,Y)]){const d = dist(X+.5,Y+.3,wx,wy);if (d < bd){bd = d;b = idx(X,Y);}}return b;}
function tapVein(wx,wy){const i = veinAt(wx,wy);if (i < 0) return false;if (canDig(cur(),i)) digAuto = i;else {const t = digTarget(cur());if (t >= 0 && cur().vt[t] === cur().vt[i]) digAuto = t;else note('もう少し近づくと掘れる');}return true;}
const foeNear = r => cur().mobs.some(e => e.hp > 0 && dist(e.x,e.y,G.pl.x,G.pl.y) < r);
function digFrame(dt){const a = cur(), t = ui.act && ui.act.k === 'dig' ? ui.act.i : -1;
  if (digAuto >= 0){if (Math.hypot(inp.mx,inp.my) > .2 || inp.atk || ui.tool || G.pl.dead) digAuto = -1;else if (!canDig(a,digAuto)) digAuto = digTarget(a);}
  const i = digAuto >= 0 ? digAuto : keys.act || keys.tdig ? t : -1;if (i >= 0) dig(a,i,dt);$('act').style.setProperty('--p',i >= 0 ? G.pl.digP || 0 : 0);ui.digging = digAuto >= 0;}
const cellOf = e => wld(e.clientX,e.clientY);
const entAt = (wx,wy) => {const x = Math.floor(wx), y = Math.floor(wy);if (!inb(x,y)) return null;const a = cur();let m = a.ent[idx(x,y)];if (!m && inb(x,y+1) && wy%1 > .55){const q = a.ent[idx(x,y+1)];if (q && !q.belt) m = q;}return m;};
function updGhost(e){if (!ui.tool) return;const [x,y] = cellOf(e), g = ghostXY(x,y);if (ui.tool.k === 'move' && !ui.tool.m){const m = entAt(x,y);ui.ghost = m ? {x:m.x,y:m.y} : g;}else ui.ghost = g;}
cv.addEventListener('pointerdown',e => {audioOn();if (!playing) return;if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();const touch = e.pointerType !== 'mouse';document.body.classList.toggle('touch',touch);try{cv.setPointerCapture(e.pointerId);}catch(_){}
  ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),touch});if (touch) lastTouch = performance.now();
  if (ptr.size === 2){const [p,q] = [...ptr.values()];pinch = {d:Math.hypot(p.x-q.x,p.y-q.y),z:cam.tz,mx:(p.x+q.x)/2,my:(p.y+q.y)/2};ui.path = ui.ops = null;inp.atk = false;pan = null;return;}
  if (e.button === 2 || e.button === 1){pan = {x:e.clientX,y:e.clientY,id:e.pointerId,mv:0};return;}
  const [wx,wy] = cellOf(e), t = ui.tool;updGhost(e);
  if (t){if (t.k === 'place' && ['belt','wall'].includes(M[t.t].kind) && !M[t.t].gate){ui.path = [[Math.floor(wx),Math.floor(wy)]];planPath();}else if (!touch) toolClick(wx,wy);toolBar();return;}
  mouse.x = e.clientX;mouse.y = e.clientY;const m = entAt(wx,wy), foe = cur().mobs.some(q => dist(q.x,q.y-q.r*.5,wx,wy) < q.r+.5);
  if (!touch){if (m && !foe && !m.core){ui.sel = m;openPanel('machine',1);}else if (m && m.core && !foe) openPanel('bag',1);else if (!foe && !foeNear(5) && veinAt(wx,wy) >= 0 && tapVein(wx,wy)){}else {inp.atk = true;if (ui.panel === 'machine') closePanel();}}
});
function toolClick(wx,wy){const t = ui.tool, m = entAt(wx,wy);if (t.k === 'place'){doPlace();ui.paint = t.t;}else if (t.k === 'del') askDel({x:Math.floor(wx),y:Math.floor(wy)});else if (t.k === 'copy'){if (m) copyOf(m);}else if (t.k === 'move'){if (t.m) doPlace();else if (m && !m.core){t.m = m;t.dir = m.dir;}}toolBar();}
cv.addEventListener('pointermove',e => {if (!playing) return;const p = ptr.get(e.pointerId);if (e.pointerType === 'mouse'){mouse = {x:e.clientX,y:e.clientY,over:true};if (performance.now()-lastTouch > 800) document.body.classList.remove('touch');}if (p){p.x = e.clientX;p.y = e.clientY;}
  if (pinch && ptr.size >= 2){const [q,r] = [...ptr.values()], d = Math.hypot(q.x-r.x,q.y-r.y), mx = (q.x+r.x)/2, my = (q.y+r.y)/2;cam.tz = clamp(pinch.z*d/pinch.d,.6,3);const f = cam.free || {x:cam.x,y:cam.y};cam.free = {x:f.x-(mx-pinch.mx)/TILE/cam.z,y:f.y-(my-pinch.my)/TILE/cam.z,hard:1};pinch.mx = mx;pinch.my = my;return;}
  if (pan && pan.id === e.pointerId){const f = cam.free || {x:cam.x,y:cam.y};cam.free = {x:f.x-(e.clientX-pan.x)/TILE/cam.z,y:f.y-(e.clientY-pan.y)/TILE/cam.z,hard:1};pan.mv += Math.abs(e.clientX-pan.x)+Math.abs(e.clientY-pan.y);pan.x = e.clientX;pan.y = e.clientY;return;}
  if (ui.tool){const o = ui.ghost;updGhost(e);if (ui.path && p){const [x,y] = cellOf(e);if (inb(Math.floor(x),Math.floor(y))) extendPath(Math.floor(x),Math.floor(y));}else if (p && !p.touch && ui.paint === ui.tool.t && o && (o.x !== ui.ghost.x || o.y !== ui.ghost.y) && !placeWhy(ui.tool.t,ui.ghost.x,ui.ghost.y,ui.tool.dir)) doPlace();else if (p && !p.touch && ui.tool.k === 'del' && o && (o.x !== ui.ghost.x || o.y !== ui.ghost.y)){const m = inb(ui.ghost.x,ui.ghost.y) && cur().ent[idx(ui.ghost.x,ui.ghost.y)];if (m && m.belt) askDel(ui.ghost);}toolBar();return;}
  if (e.pointerType === 'mouse'){const [x,y] = cellOf(e);const m = entAt(x,y);ui.hover = m && !m.core && !inp.atk ? m : null;}
  else if (p && !p.stick && Math.hypot(p.x-p.sx,p.y-p.sy) > 10){if (p.sx < VW*.42){p.stick = 1;}else {const f = cam.free || {x:cam.x,y:cam.y};cam.free = {x:f.x-(e.movementX || 0)/TILE/cam.z,y:f.y-(e.movementY || 0)/TILE/cam.z,hard:1};p.pan = 1;}}
  if (p && p.stick) stickTo(p.x-p.sx,p.y-p.sy);
});
const upF = e => {const p = ptr.get(e.pointerId);ptr.delete(e.pointerId);if (pinch){if (ptr.size < 2) pinch = null;for (const q of ptr.values()) q.pan = 1;return;}if (pan && pan.id === e.pointerId){if (pan.mv < 5 && ui.tool) setTool(null);pan = null;return;}ui.paint = null;inp.atk = false;if (!p || !playing) return;if (p.stick) stickTo(0,0);
  if (ui.path){if (e.type === 'pointerup') commitPath();ui.path = ui.ops = null;toolBar();return;}
  if (p.touch && e.type === 'pointerup' && !p.stick && !p.pan && Math.hypot(p.x-p.sx,p.y-p.sy) < 12){const [x,y] = wld(p.x,p.y);if (ui.tool){if (ui.tool.k !== 'place' && !(ui.tool.k === 'move' && ui.tool.m)) toolClick(x,y);return;}const m = entAt(x,y);if (m && !m.core){ui.sel = m;openPanel('machine',1);}else if (m) openPanel('bag',1);else {if (ui.panel) closePanel();tapVein(x,y);}}};
cv.addEventListener('pointerup',upF);cv.addEventListener('pointercancel',upF);cv.addEventListener('contextmenu',e => e.preventDefault());document.addEventListener('contextmenu',e => {if (!typing(e)) e.preventDefault();});
cv.addEventListener('wheel',e => {e.preventDefault();cam.tz = clamp(cam.tz*Math.exp(-e.deltaY*.0012),.6,3);},{passive:false});for (const t of ['gesturestart','gesturechange']) document.addEventListener(t,e => e.preventDefault());document.addEventListener('dblclick',e => e.preventDefault());
let sv = [0,0];function stickTo(x,y){const l = Math.hypot(x,y), k = l > 48 ? 48/l : 1;sv = l < 7 ? [0,0] : [x*k/48,y*k/48];$('stick').firstElementChild.style.transform = `translate(${x*k}px,${y*k}px)`;}
{const s = $('stick');let id = null;const mv = e => {const r = s.getBoundingClientRect();stickTo(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);};s.addEventListener('pointerdown',e => {e.preventDefault();audioOn();id = e.pointerId;try{s.setPointerCapture(id);}catch(_){}mv(e);});s.addEventListener('pointermove',e => {if (e.pointerId === id) mv(e);});for (const t of ['pointerup','pointercancel']) s.addEventListener(t,e => {if (e.pointerId === id){id = null;stickTo(0,0);}});
  $('atk').innerHTML = ic('sword');$('dodge').innerHTML = ic('dash');$('atk').addEventListener('pointerdown',e => {e.preventDefault();audioOn();try{$('atk').setPointerCapture(e.pointerId);}catch(_){}keys.tatk = 1;});for (const t of ['pointerup','pointercancel']) $('atk').addEventListener(t,() => {keys.tatk = 0;});$('dodge').addEventListener('pointerdown',e => {e.preventDefault();dodge();});}
for (const k of ['act','atk','dodge','stick']) $(k).addEventListener('touchstart',e => e.preventDefault(),{passive:false}); // iPad の長押し動作で押下が途切れるのを防ぐ
// iPad は Mac と名乗るので、タッチ点数でも判定する。以後は最後に使った入力に合わせる
if (matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && !matchMedia('(any-pointer:fine)').matches)) document.body.classList.add('touch');
document.addEventListener('pointerdown',e => {const t = e.pointerType !== 'mouse';if (t) lastTouch = performance.now();document.body.classList.toggle('touch',t);},true);
$('mini').addEventListener('click',() => openPanel('map'));
function readInput(){let x = (keys.KeyD || keys.ArrowRight ? 1 : 0)-(keys.KeyA || keys.ArrowLeft ? 1 : 0), y = (keys.KeyS || keys.ArrowDown ? 1 : 0)-(keys.KeyW || keys.ArrowUp ? 1 : 0);x += sv[0];y += sv[1];inp.mx = x;inp.my = y;const p = G.pl, touch = document.body.classList.contains('touch');
  if ((x || y) && cam.free && !ui.path) cam.free = null;inp.mouse = false;
  keys.tdig = 0;if (touch){inp.atk = !!keys.tatk;let b = null, bd = Math.max(5,WEAPONS[p.w].r*1.2);for (const e of cur().mobs) if (e.hp > 0){const d = dist(e.x,e.y,p.x,p.y);if (d < bd){bd = d;b = e;}}if (b && (inp.atk || p.atk)){inp.ax = b.x-p.x;inp.ay = b.y-p.y;}else {if (Math.hypot(x,y) > .2){inp.ax = x;inp.ay = y;}if (!b && inp.atk && ui.act && ui.act.k === 'dig'){inp.atk = false;keys.tdig = 1;}}}
  else {const [wx,wy] = wld(mouse.x,mouse.y);inp.ax = wx-p.x;inp.ay = wy-(p.y-.3);}}
/* ---------- ループ ---------- */
// iPad の Safari で地図の canvas が消えて何も描けなくなったとき(透明になっていたら)、作り直す
function mapGuard(){const o = $('map');if (o.getContext('2d',{willReadFrequently:true}).getImageData(2,2,1,1).data[3]) return;const n = o.cloneNode();o.replaceWith(n);mapBase = mkC(N,N);paintMap();drawMap(n,false);}
let last = 0, acc = 0, hudT = 0, slow = 0;const STEP = .05;
function frame(now){
  requestAnimationFrame(frame);let dt = Math.min(.1,(now-last)/1000 || 0);last = now;const tm = now/1000, paused = !$('modal').hidden && playing;
  if (playing && !paused){readInput();const n = Math.ceil(dt/.034);for (let i = 0; i < n; i++) plUpdate(dt/n);
    digFrame(dt);
    acc += dt;let k = 0;while (acc >= STEP && k++ < 4){tickSim(STEP);acc -= STEP;}if (acc > STEP) acc = 0;fxTick(dt);factoryHum(dt);
    lastSave += dt;if (lastSave > 45 || (G.saveSoon && lastSave > 2)){G.saveSoon = 0;const w = save();if (w && !ui.warned){ui.warned = 1;note(w,'bad');}}
    if (G.q === QUESTS.length && G.won === 1){G.won = 2;modal('<h2>世界生産網が完成した</h2><p>三つのエリアが次元転送でつながり、開拓地はひとつの巨大な工場になった。このまま工場を育て続けられる。</p><div class="btns"><button class="pri" data-a="mclose">続ける</button></div>');}
  } else if (!playing){const a = cur();acc += dt;while (acc >= STEP){acc -= STEP;for (const m of a.ms){if (m.d.kind === 'gen' || m.d.kind === 'mgen') m.fuel = 50;if (m.d.kind === 'store' && sum(m.out) > m.cap*.7) m.out = {};}tickBelts(a,STEP);tickMachines(a,STEP);G.t += STEP;}fxTick(dt);}
  // カメラ
  const p = G.pl, f = playing ? cam.free : {x:48.5+Math.sin(tm*.12)*3.2,y:44.6+Math.cos(tm*.1)*1.2};cam.z = lerp(cam.z,playing ? cam.tz : clamp(VW/760,1.15,1.95),1-Math.exp(-dt*10));let tx = f ? f.x : p.x, ty = f ? f.y : p.y-.3;if (playing && ui.panel && VW > 900 && !f) tx += 210/TILE/cam.z*.6;const hw = VW/2/TILE/cam.z, hh = VH/2/TILE/cam.z;tx = hw*2 > N ? N/2 : clamp(tx,hw-2,N-hw+2);ty = hh*2 > N ? N/2 : clamp(ty,hh-2,N-hh+2);const k = f && f.hard ? 1 : 1-Math.exp(-dt*(f ? 7 : 9));cam.x = lerp(cam.x,tx,k);cam.y = lerp(cam.y,ty,k);if (f && f.hard){cam.free.x = cam.x;cam.free.y = cam.y;}
  render(paused ? 1 : clamp(acc/STEP,0,1),paused ? 0 : dt,tm);
  hudT += dt;if (playing && hudT > .08){hud(hudT);hudT = 0;mapT++;if (mapT%4 === 0){if (mapT%12 === 0) paintMap();drawMap($('map'),false);mapGuard();}if (mapT%4 === 1) drawPanel();if (ui.tool) toolBar();}
  // 端末が重いときは自動で品質を下げる
  if (playing && dt > .045) slow += dt;else slow = Math.max(0,slow-dt*.5);if (slow > 5 && CFG.quality > 0){CFG.quality--;slow = 0;applyCfg();note('動作を軽くするため描画品質を下げた');}
}
addEventListener('resize',resize);document.addEventListener('visibilitychange',() => {if (document.hidden) save();});addEventListener('pagehide',() => save());
applyCfg();toTitle();requestAnimationFrame(t => {last = t;frame(t);});
