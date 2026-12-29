// 実行: node tests/sim.test.js  (描画なしで仕様書の受け入れテストを確認する)
const fs = require('fs'), path = require('path');
const src = ['data','world','factory','combat'].map(f => fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
let pass = 0, fail = 0;
const T = `
const ok = (id,n,c,x) => {if (c) __p();else __f();console.log((c?'OK  ':'NG  ')+id+' '+n+(c?'':'  -> '+JSON.stringify(x)));};
function arena(){newGame(7);G.money = 1e7;for (const r in RESEARCH) G.res[r] = 1;recalc();for (const a of G.areas){a.obj.fill(0);a.ter.fill(0);a.vt.fill(null);a.chests = [];a.camps = [];}G.evT = 1e9;G.pl.x = 5;G.pl.y = 90;G.cur = 0;const a = cur();a.spT = 1e9;for (const k in ITEMS) G.inv[k] = 0;return a;}
const P = (a,t,x,y,d=0) => {const w = build(a,t,x,y,d,true);if (w) throw new Error(t+' '+x+','+y+': '+w);return a.ent[idx(x,y)];};
const run = s => {for (let i = 0; i < s*20; i++){for (const a of G.areas) a.spT = 1e9;tickSim(.05);}};
const line = (a,x,y,n,d,t='belt1') => {for (let i = 0; i < n; i++) P(a,t,x+DX[d]*i,y+DY[d]*i,d);};
const power = (a,x,y) => {const g = P(a,'tower',x,y);g.inp.purified = 10;return g;};
const total = (a,id) => {let n = 0;for (const m of [...a.ms,...a.belts]) n += nOf(contents(m),id);for (const d of a.drops) if (baseOf(d.id)===id) n += d.n;return n;};
{let a = arena();ok('T-01','サイズの違う設備を配置',!build(a,'wall',10,10,0,true)&&!build(a,'crusher',12,10,1,true)&&!build(a,'alloy',15,10,2,true)&&a.ent[idx(17,12)].t==='alloy'&&a.ent[idx(13,11)].t==='crusher');
 a.ter[idx(20,20)] = T_WATER;a.obj[idx(24,20)] = O_ROCK;ok('T-02','不正配置を拒否',canPlace(a,'storage_s',19,19,0)&&canPlace(a,'wall',24,20,0)&&canPlace(a,'wall',16,11,0)&&canPlace(a,'miner_s',30,30,0));
 ok('T-02b','水上基礎の上に設置',!build(a,'f_water',20,20,0,true)&&!canPlace(a,'wall',20,20,0));}
{let a = arena();const c = P(a,'belt1',20,20,1);const m0 = c.mask;P(a,'belt1',19,20,1);const s = c.inMask;P(a,'belt1',20,19,2);const t = c.inMask;P(a,'belt1',20,21,0);const x = c.mask;detach(a,a.ent[idx(20,21)]);detach(a,a.ent[idx(19,20)]);const cv = c.mask;
 ok('T-03','直線→T字→十字→曲線',m0===2&&s===8&&t===9&&x===15&&cv===3,[m0,s,t,x,cv]);}
{let a = arena();power(a,30,30);line(a,30,28,5,1);const h = P(a,'belt1',35,28,3);pushItem(a.ent[idx(30,28)],'blue',3,0);run(6);ok('T-04','逆向きへ流れず先端で止まる',a.ent[idx(34,28)].items.length===1&&!h.items.length&&beltWhy(a.ent[idx(34,28)])[1].includes('逆向き'));}
{let a = arena();power(a,30,30);const src = P(a,'storage_l',20,27,1);src.out.blue = 300;P(a,'belt2',23,28,1);const sp = P(a,'splitter',24,28,1);const o = [];[[25,28,1],[24,27,0],[24,29,2]].forEach(([x,y,d]) => {line(a,x,y,2,d);const ex = x+DX[d]*2, ey = y+DY[d]*2;o.push(P(a,'storage_s',ex,d===0?ey-1:ey,d));});
 run(40);const n = o.map(m => m.out.blue||0);ok('T-05','均等に分配',Math.min(...n)>40&&Math.max(...n)-Math.min(...n)<=2,n);}
{let a = arena();power(a,30,31);const mg = P(a,'merger',25,28,1);const S = [[22,28,1],[24,25,2],[24,30,0]].map(([x,y,d],i) => {const s = P(a,'storage_s',x+(d===1?-1:0),y+(d===1?-1:d===2?-1:0),d);s.out[['blue','red','ice'][i]] = 150;return s;});
 for (const s of S){const [x,y] = outCell(s);let X=x,Y=y;while(!(X===25&&Y===28)){let d = s.dir;if (s.dir!==1&&X<25&&(Y===28-1||Y===28+1)) d = 1;if (X===25&&Y!==28) d = Y<28?2:0;if (s.dir===1&&Y!==28) d = Y<28?2:0;P(a,'belt2',X,Y,d);X+=DX[d];Y+=DY[d];if (X>27) break;}}
 line(a,26,28,3,1,'belt2');const e = P(a,'storage_l',29,27,0);run(25);const v = ['blue','red','ice'].map(k => e.out[k]||0);ok('T-05b','合流が公平',Math.min(...v)>10&&Math.max(...v)-Math.min(...v)<=3,v);}
{let a = arena();power(a,30,31);const s = P(a,'storage_s',20,27,1);s.out = {blue:20,red:20,iron:20};const [x,y] = outCell(s);P(a,'belt1',x,y,1);const q = P(a,'sorter',x+1,y,1);q.set.f[3] = ['red'];q.set.f[1] = ['#金属'];const A = P(a,'storage_s',x+2,y,1), B = P(a,'storage_s',x+1,y-2,0), C = P(a,'storage_s',x,y+1,2);P(a,'relay',x+4,y+2);run(40);ok('T-06','仕分け',A.out.blue===20&&!A.out.red&&B.out.red===20&&sum(B.out)===20&&C.out.iron===20,[A.out,B.out,C.out]);}
{let a = arena();power(a,30,31);const s = P(a,'storage_s',20,27,1);s.out.blue = 100;const [x,y] = outCell(s);line(a,x,y,6,1);run(20);const full = a.belts.every(c => c.items.length===4);ok('T-07','詰まっても消失しない',full&&total(a,'blue')===100,[total(a,'blue'),a.belts.map(c=>c.items.length)]);
 line(a,x+6,y,4,1);const e = P(a,'storage_l',x+10,y-1,0);run(60);ok('T-07b','解消すると全量届く',e.out.blue===100,e.out);}
{let a = arena();power(a,30,31);const f = P(a,'furnace',28,28,0);f.speed = 1;f.rec = 'f_iron';f.inp.iron_ore = 6;run(4.3);const one = nOf(f.out,'iron');run(8.3);ok('T-08','鉄精錬 2→1 / 4秒',one===1&&nOf(f.out,'iron')===3&&!f.inp.iron_ore,[one,f.out,f.inp]);}
{let a = arena();const g = P(a,'steam',28,31,0), f = P(a,'furnace',28,28,0);f.rec = 'f_iron';f.inp.iron_ore = 6;run(1);const s1 = f.st;g.inp.coal = 1;run(2);const s2 = f.st, pg = f.pg;g.fuel = 0;g.inp = {};run(1);const s3 = f.st, p3 = f.pg;g.inp.coal = 2;run(12);ok('T-09','電力不足で停止・復旧',s1==='power_missing'&&s2==='working'&&s3==='power_missing'&&p3>=pg&&nOf(f.out,'iron')===3,[s1,s2,s3,pg,p3,f.out]);}
{let a = arena();G.pl.x = 42;G.pl.y = 36;power(a,30,31);const t = P(a,'ballista',30,28);t.set.tgt = 'strong';const w = mkMob('slime_b',31,26), s = mkMob('golem_r',33,25);w.sp = s.sp = 0;a.mobs.push(w,s);run(1);ok('T-10','最も強い敵を優先',t.tg===s&&s.hp<s.mhp);a.obj[idx(31,27)] = a.obj[idx(32,26)] = a.obj[idx(31,26)] = a.obj[idx(32,27)] = O_WALL;run(.3);ok('T-10b','射線が遮られると撃たない',t.tg!==s);}
{let a = arena();G.pl.x = 42;G.pl.y = 36;power(a,30,31);const b = P(a,'storage_s',28,24);const e = mkMob('mole',27,24.5);a.mobs.push(e);run(6);const h = b.hp;e.dead = 1;const r = P(a,'repair',29,28);r.inp.iron = 5;run(15);ok('T-11','攻撃と修理',h<b.mhp&&b.hp===b.mhp,[h,b.hp,b.mhp]);}
{let a = arena();power(a,30,31);const s = P(a,'storage_s',20,27,1);s.out.blue = 60;const [x,y] = outCell(s);line(a,x,y,7,1);const f = P(a,'furnace',x+7,y-1,1);setRecipe(f,'f_mana');run(9);
 const A = saveData(), j = JSON.stringify(A), before = [total(a,'blue'),f.pg,f.out.mana_crystal||0,a.belts.map(c=>c.items.length).join()];const seed = G.seed;loadData(JSON.parse(j));const b = cur();
 const f2 = b.ms.find(m => m.t==='furnace'), af = [total(b,'blue'),f2.pg,f2.out.mana_crystal||0,b.belts.map(c=>c.items.length).join()];ok('T-12','保存復元で在庫・搬送中・進捗が一致',before[0]===af[0]&&Math.abs(before[1]-af[1])<1e-3&&before[2]===af[2]&&before[3]===af[3],[before,af]);}
{const mk = rem => {let a = arena();if (rem) a = G.areas[1];power(a,30,31);const s = P(a,'storage_l',18,27,1);s.out.blue = 400;const [x,y] = outCell(s);line(a,x,y,7,1);const f = P(a,'furnace',x+7,y-1,1);setRecipe(f,'f_mana');const [fx_,fy_] = outCell(f);line(a,fx_,fy_,3,1);const e = P(a,'storage_s',fx_+3,fy_-1,1);if (rem) G.cur = 0;return [a,e];};
 const [a1,e1] = mk(false);run(120);const n = nOf(e1.out,'mana_crystal'), tn = total(a1,'blue')+5*total(a1,'mana_crystal');const [a2,e2] = mk(true);run(120);const r = nOf(e2.out,'mana_crystal'), tr = total(a2,'blue')+5*total(a2,'mana_crystal');ok('T-13','遠方計算が通常計算とほぼ一致し総量も保存',Math.abs(n-r)<=1&&n>8&&tn===400&&tr===400,[n,r,tn,tr]);}
{let a = arena();power(a,2,80);for (let q=0;q<9;q++) power(a,6+q*3,80);let n=0;for (let y=4;y<76;y+=3){for (let x=4;x<90;x++){if (a.ent[idx(x,y)]) continue;P(a,'belt3',x,y,1);n++;}for (let x=4;x<88;x+=3){if (canPlace(a,'storage_s',x,y+1,0)) continue;P(a,'storage_s',x,y+1,0).out.blue = 150;n++;}}const t = Date.now();run(10);const ms = (Date.now()-t)/200;ok('T-14',n+'設備で1更新あたり '+ms.toFixed(2)+'ms (上限50ms)',ms<15,ms);}
{let a = arena();G.res = {};recalc();const m0 = G.money;power;G.res.e1 = 1;build(a,'seller',30,28,0);const c = m0-G.money;const g = P(a,'steam',30,31);g.inp.coal = 5;const s = a.ent[idx(30,28)];s.inp.blue = 10;s.set.rule = {};const m1 = G.money;run(8);ok('T-15','購入額と売却額',c===1000&&G.money-m1===100,[c,G.money-m1]);
 const st = P(a,'storage_s',28,28,0);st.out.green = 30;s.set.rule = {green:{on:true,keep:12,max:0,pr:0}};run(20);ok('T-15b','最低保管数を守る',st.out.green===12,st.out);}
{let a = arena();power(a,30,31);const c = P(a,'cross',30,28);line(a,27,28,3,1);line(a,31,28,3,1);line(a,30,25,3,2);const h1 = P(a,'storage_s',34,28,0);P(a,'belt1',30,29,1);
 for (let i=0;i<3;i++){pushItem(a.ent[idx(27,28)],'blue',3,.9-i*.3);pushItem(a.ent[idx(30,25)],'red',0,.9-i*.3);}run(10);ok('X-01','交差で混線しない',(h1.out.blue===3||total(a,'blue')===3)&&!a.belts.some(b=>b.x>30&&b.y===28&&b.items.some(i=>i.id==='red')),h1.out);}
{let a = arena();power(a,30,31);power(G.areas[1],30,31);const s = P(a,'transfer',30,27);s.inp.blue = 10;const r = P(G.areas[1],'transfer',30,27);r.set.mode = 'recv';run(14);ok('X-02','エリア間転送',r.out.blue===10&&!s.inp.blue,[s.st,s.why,r.out]);}
{let a = arena();const s = P(a,'storage_s',30,27);s.out.blue = 80;hurtEnt(a,s,9999);const t = total(a,'blue');demolish(a,s);ok('X-03','破壊・撤去で全損しない',t===80&&(G.inv.blue||0)+total(a,'blue')===80,[t,G.inv.blue]);}
{const c = {m:Object.keys(M).length,r:Object.keys(RECIPES).length,q:Object.keys(RESEARCH).length,w:Object.keys(WEAPONS).length,e:Object.values(MOBS).filter(m=>m.ai!=='boss').length,b:Object.values(MOBS).filter(m=>m.ai==='boss').length,v:Object.keys(EVENTS).length};ok('14章','コンテンツ数 '+JSON.stringify(c),c.m>=25&&c.r>=30&&c.q===40&&c.w===12&&c.e===15&&c.b===3&&c.v===5);
 const bad=[];for (const r of Object.values(RECIPES)) for (const k in {...r.i,...r.o}) if(!ITEMS[k]) bad.push(k);for (const m of Object.values(M)){for (const k in m.mat||{}) if(!ITEMS[k]) bad.push(k);if(m.res&&!RESEARCH[m.res]) bad.push(m.res);}for (const r of Object.values(RESEARCH)){for(const k in r.it) if(!ITEMS[k]) bad.push(k);for(const p of r.pre) if(!RESEARCH[p]) bad.push(p);}ok('data','参照の整合',!bad.length,bad);
 for (const r of Object.values(RECIPES)){const v=o=>Object.entries(o).reduce((s,[k,n])=>s+ITEMS[k].p*n,0);if (v(r.o)<v(r.i)) ok('econ',r.n+' 赤字',false,[v(r.i),v(r.o)]);}}
{const a = arena(), g = P(a,'steam',12,10), m = P(a,'crusher',10,10,0), st = P(a,'storage_s',30,30,0);line(a,8,12,6,1);P(a,'belt1',30,29,2);const d = findTurn(a,m);moveEnt(a,m,10,10,2);
 ok('fix','向きの間違いと行き止まりの検出',d===2&&!!m.outBelt&&findTurn(a,m)===-1&&deadEnd(a,a.ent[idx(30,29)])===st&&(moveEnt(a,st,30,30,2),!deadEnd(a,a.ent[idx(30,29)])),[d,!!m.outBelt]);}
// ---- 品質
{const a = arena();const c = P(a,'crusher',10,10,1), g = P(a,'steam',10,13);g.inp.coal = 10;c.inp['iron_ore+2'] = 2;c.rec = Object.values(RECIPES).find(r => r.m==='crusher'&&r.i.iron_ore).id;c.inp['iron_ore+2'] = RECIPES[c.rec].i.iron_ore;run(20);const o = Object.keys(c.out);
 ok('Q-1','極上の材料から極上の製品',o.length===1&&qOf(o[0])===2,c.out);
 let n = [0,0,0];for (let i = 0; i < 20000; i++) n[rollQ(.24)]++;ok('Q-2','確率どおりに上質になる',Math.abs(n[1]/20000-.24)<.02&&n[2]===0,n);
 ok('Q-3','上質は高く売れる',Math.abs(price('blue+1')/price('blue')-1.5)<1e-6&&Math.abs(price('blue+2')/price('blue')-2.5)<1e-6);
 G.inv = {iron:3,'iron+1':4,'iron+2':5};consume({iron:5});ok('Q-4','建築では低い品質から使う',!G.inv.iron&&G.inv['iron+1']===2&&G.inv['iron+2']===5&&lackOf({iron:8})!==null&&lackOf({iron:7})===null,G.inv);}
{const a = arena();G.inv = {};line(a,20,20,2,1);const s = P(a,'sorter',22,20,1);line(a,23,20,2,1);line(a,22,19,2,0);line(a,22,21,2,2);const e = [P(a,'storage_s',25,20,1),P(a,'storage_s',22,16,0),P(a,'storage_s',22,23,2)];power(a,16,20);
 s.set = {f:{0:[],1:['@2'],3:['@1']},def:0};const src = a.ent[idx(20,20)];for (const id of ['blue','blue+1','blue+2','iron+1','iron']){pushItem(src,id,3,0);run(4);}run(15);
 ok('Q-5','品質で仕分ける',e[0].out.blue===1&&e[0].out.iron===1&&e[1].out['blue+1']===1&&e[1].out['iron+1']===1&&e[2].out['blue+2']===1,e.map(x=>x.out));
 const st = e[2];const d = JSON.parse(JSON.stringify(saveData()));loadData(d);ok('Q-6','保存しても品質が残る',cur().ent[idx(22,23)].out['blue+2']===1);}
// ---- 柵・壁と魔物
{const T = (t,q,raid,kind) => {const a = arena();G.q = q;a.mobs = [];G.pl.x = 50;G.pl.y = 52;const m = P(a,'storage_s',50,30,0);if (kind) for (let i = -2; i <= 3; i++) for (const [x,y] of [[50+i,28],[50+i,33],[48,30+i],[53,30+i]]) if (!a.ent[idx(x,y)]) P(a,kind,x,y);const e = mkMob(t,43,31,raid ? {raid:1} : {});e.hp = e.mhp = 1e6;e.atk *= 3;a.mobs.push(e);let first = null;
  for (let i = 0; i < 20*70; i++){a.spT = 1e9;tickSim(.05);if (!first){const w = a.ms.find(x => x.hp < x.mhp);if (w) first = w.t;}}return {first,hp:m.hp,mhp:m.mhp,broke:a.ms.filter(x => x.d.kind==='wall'&&x.hp<=0).length};};
 let r = T('slime_b',HUNT_Q);ok('W-1','野生の魔物が設備を攻撃する',r.hp<r.mhp,r);r = T('slime_b',0);ok('W-2','序盤の目標中は狙わない',r.hp===r.mhp,r);
 r = T('wolf',HUNT_Q,0,'fence');ok('W-3','囲うと先に柵を壊し、破ると設備へ向かう',r.first==='fence'&&r.broke>0&&r.hp<r.mhp,r);r = T('slime_b',HUNT_Q,1,'wall2');ok('W-4','鋼の防壁は襲撃を止める',r.first==='wall2'&&r.hp===r.mhp,r);
 r = T('thorn',HUNT_Q,0,'wall');ok('W-5','遠距離の魔物の弾を壁が防ぐ',r.first==='wall',r);}
{const a = arena();for (const [x,y] of [[29,29],[30,29],[31,29],[29,30],[31,30],[29,31],[30,31],[31,31]]) P(a,'fence',x,y);G.pl.x = 30.5;G.pl.y = 30.5;inp.mx = 1;for (let i = 0; i < 60; i++) plUpdate(.03);const x1 = G.pl.x;hurtEnt(a,a.ent[idx(31,30)],1e5);for (let i = 0; i < 60; i++) plUpdate(.03);inp.mx = 0;ok('W-6','プレイヤーも通れず、壊れると通れる',x1<31&&G.pl.x>32,[x1,G.pl.x]);
 fields(a);G.pl.x = 40.5;const P0 = P(a,'storage_s',60,60,0);for (let i = 0; i < 6; i++) for (const [x,y] of [[58+i,58],[58+i,63],[58,58+i],[63,58+i]]) if (!a.ent[idx(x,y)]) P(a,'wall',x,y);fields(a);ok('W-7','全部囲っても襲撃は起きる',!!startRaid(a));}
// ---- 中央倉庫
{const a = arena();a.obj[idx(22,22)] = O_TREE;a.obj[idx(25,25)] = O_ROCK;G.money = 20000;G.inv = {iron:119,copper:60};const w0 = build(a,'depot',20,20,0);G.inv.iron = 120;G.pl.x = 40.5;G.pl.y = 24;const w1 = build(a,'depot',20,20,0), m = a.ent[idx(27,27)];
 ok('D-1','資金と精錬した金属で8×8に建ち、木と岩は片づく',!!w0&&!w1&&m&&m.t==='depot'&&G.money===8000&&!G.inv.iron&&!G.inv.copper&&!a.obj[idx(22,22)]&&G.inv.wood>0,[w0,w1,G.money,G.inv]);
 G.inv = {blue:200,'iron+1':30};const far = depotPut(m,'blue',10);G.pl.x = 29;const n1 = depotPut(m,'blue',1e9)+depotPut(m,'iron+1',10);m.out.blue += 1e6;const over = depotPut(m,'iron+1',10);m.out.blue = 5000;const got = depotTake(m,'blue',1e9);
 ok('D-2','近くでだけ、容量と所持枠の範囲で出し入れできる',far===0&&n1===210&&over===0&&got===bagCap()-20&&m.out.blue===5000-got&&bagN()===bagCap(),[far,n1,over,got]);
 line(a,17,23,3,1);const s = a.ent[idx(17,23)];pushItem(s,'blue',3,0);line(a,28,23,3,1);const b4 = m.out.blue;run(8);ok('D-3','搬送路では出し入れできない',m.out.blue===b4&&a.belts.reduce((n,c) => n+c.items.length,0)===1);
 G.inv = {};m.out = {iron:500};ok('D-4','中の資源は建築に自動で使われない',!!lackOf({iron:1}));loadData(JSON.parse(JSON.stringify(saveData())));const q = cur().ent[idx(24,24)];ok('D-5','保存しても中身が残る',q.t==='depot'&&q.out.iron===500&&q.cap===100000);}
// ---- 詰まりの案内
{const a = arena();power(a,16,20);line(a,20,20,3,1);const g = P(a,'merger',23,20,1);for (let i = 0; i < 3; i++){pushItem(a.ent[idx(20,20)],'blue',3,0);run(2);}run(5);const j = jam(a,g);
 ok('J-1','出口に何もない合流機を知らせる',j&&j.k==='open'&&fixHint(a).s===j.s,j);const s = P(a,'storage_s',24,20,0);run(4);ok('J-2','つなぐと流れて案内が消える',!jam(a,g)&&!fixHint(a)&&s.out.blue===3,s.out);
 s.out.blue = s.cap;pushItem(a.ent[idx(20,20)],'blue',3,0);run(8);const f = jam(a,g);ok('J-3','満杯の倉庫を知らせる',f&&f.k==='full'&&f.m===s,f&&f.k);s.out = {};run(4);ok('J-4','取り出すと再び流れる',!jam(a,g)&&s.out.blue===1);}
// ---- 尽きない鉱脈と隕石
{const a = arena();power(a,16,20);for (let y = 20; y < 22; y++) for (let x = 20; x < 22; x++){a.vt[idx(x,y)] = 'blue';a.va[idx(x,y)] = 1;}const m = P(a,'miner_s',20,20,0);let n = 0;for (let i = 0; i < 20; i++){run(10);n += sum(m.out);m.out = {};}
 a.vt[idx(30,30)] = 'green';a.va[idx(30,30)] = 1;G.pl.x = 31.2;G.pl.y = 30.5;for (let i = 0; i < 400; i++) dig(a,idx(30,30),.1);const g = a.drops.reduce((s,d) => s+(baseOf(d.id) === 'green' ? d.n : 0),0);ok('V-1','採掘機でも手掘りでも鉱脈は減らない',n>20&&g>10&&a.va[idx(20,20)]===1&&a.va[idx(30,30)]===1,[n,g]);
 a.diff.vein[idx(30,30)] = 1;const d = JSON.parse(JSON.stringify(saveData()));d.A[0].vein.forEach(v => {v[2] = 0;});loadData(d);ok('V-2','掘り尽くした鉱脈は読み込むと戻る',cur().vt[idx(30,30)]==='green'&&cur().va[idx(30,30)]>0);}
{const a = arena();G.res = {};recalc();const m = mkEnt('miner_s',5,5,0), b0 = qBonus(m);G.res.m6 = 1;recalc();ok('V-4','研究で採掘の品質確率が上がる',Math.abs(b0-.04)<1e-9&&Math.abs(qBonus(m)-.12)<1e-9&&Object.values(RESEARCH).every(r => Object.keys(r.eff).every(k => k in EFF)),[b0,qBonus(m)]);}
{let good = 0;for (let s = 0; s < 6; s++){const a = arena();a.drops = [];fields(a);const v0 = a.vt.filter(Boolean).length;startEvent('meteor');if (!G.ev) continue;run(2);const n = a.drops.reduce((q,d) => q+(d.id === 'green' ? d.n : 0),0)+(G.inv.green||0);if (n===100&&a.vt.filter(Boolean).length===v0) good++;}ok('V-3','隕石は緑魔石100個を落とし、鉱脈は作らない',good===6,good);}
// ---- 門
{const a = arena();for (const [x,y] of [[29,29],[30,29],[31,29],[29,30],[31,30],[29,31],[30,31],[31,31]]) P(a,'fence',x,y);G.money = 1000;const w = build(a,'gate',31,30,0), g = a.ent[idx(31,30)];
 ok('G-1','柵の上に置くと門に差し替わる',!w&&g.t==='gate'&&G.money===1000-80+15&&a.ms.filter(m => m.x===31&&m.y===30).length===1&&!!canPlace(a,'fence',31,30,0)&&!!canPlace(a,'gate',31,30,0),[w,G.money]);
 ok('G-2','移動では差し替えない',!!moveEnt(a,g,29,29,0)&&a.ent[idx(29,29)].t==='fence');
 const walk = (dx,n) => {inp.mx = dx;for (let i = 0; i < n; i++) plUpdate(.03);inp.mx = 0;};G.pl.x = 30.5;G.pl.y = 30.5;walk(1,60);const x1 = G.pl.x;walk(-1,60);ok('G-3','プレイヤーは門を出入りできる',x1>32&&G.pl.x<31,[x1,G.pl.x]);
 const e = mkMob('slime_b',33.5,30.5,{});for (let i = 0; i < 200; i++) moveBody(a,e,-.03,0,.35);ok('G-4','魔物は門を通れない',e.x>32,e.x);
 loadData(JSON.parse(JSON.stringify(saveData())));ok('G-5','保存しても門が残る',cur().ent[idx(31,30)].t==='gate');}
{const a = arena();G.q = HUNT_Q;a.mobs = [];G.pl.x = 30.5;G.pl.y = 30.5;for (const [x,y] of [[29,29],[30,29],[31,29],[29,30],[29,31],[30,31],[31,31]]) P(a,'wall2',x,y);P(a,'gate',31,30);const e = mkMob('slime_b',36,30.5,{});e.seen = 1;e.hp = 1e6;e.atk *= 6;a.mobs.push(e);const g = a.ent[idx(31,30)];let inside = 0, hit = 0;
 for (let i = 0; i < 1200; i++){a.spT = 1e9;G.pl.hp = G.pl.mhp;tickSim(.05);if (g.hp < g.mhp) hit = 1;if (g.hp > 0 && e.x < 32) inside = 1;}ok('G-6','囲いの中を狙う魔物は門を壊すまで入れない',hit&&!inside&&g.hp<=0,[hit,inside,g.hp]);}
for (let s=1;s<=12;s++){newGame(s*977);for (const a of G.areas){flowField(a,[idx(BASE.x,BASE.y+3)],fPl);const r = [...a.chests.map(c=>[c.x,c.y,'chest']),[a.altar.x,a.altar.y,'altar']].filter(([x,y])=>fPl[idx(Math.floor(x),Math.floor(y))]===65535);const nv = AREAS[a.i].veins.filter(v=>!a.vt.includes(v));if (r.length||nv.length) ok('gen','seed'+s+' area'+a.i,false,[r,nv]);}}
{newGame(5);for (let i=0;i<20*60*4;i++) {inp.atk = true;plUpdate(.05);tickSim(.05);}for (let i = 0; i < 3; i++){G.cur = i;G.unl = 3;const a = cur();G.pl.x = a.altar.x;G.pl.y = a.altar.y+4;summonBoss(a);for (let k = 0; k < 1200; k++){G.pl.hp = 9999;G.pl.dead = 0;plUpdate(.05);tickSim(.05);}}ok('soak','戦闘・ボス戦を連続実行',isFinite(G.pl.x));}
`;
new Function('__p','__f','require',src+T)(() => pass++,() => fail++,require);
console.log(`\n${pass} 件合格 / ${fail} 件失敗`);process.exit(fail ? 1 : 0);
