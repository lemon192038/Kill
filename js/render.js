'use strict';
/* 地形・カメラ・エフェクト・描画順。論理座標(1マス=32px)と実ピクセルは分離する */
const cv = document.getElementById('game'), cx = cv.getContext('2d',{alpha:false});
const cam = {x:48,y:50,z:1.7,tz:1.7,ox:0,oy:0,shake:0,free:null};let VW = 0, VH = 0, DPR = 1;
const CFG = {quality:2,shake:1,vol:.5,flash:1,ui:1,hint:1};
function resize(){DPR = Math.min(window.devicePixelRatio || 1,[1,1.5,2][CFG.quality]);VW = innerWidth;VH = innerHeight;cv.width = Math.round(VW*DPR);cv.height = Math.round(VH*DPR);cv.style.width = VW+'px';cv.style.height = VH+'px';}
const scr = (x,y) => [(x-cam.x)*TILE*cam.z+VW/2,(y-cam.y)*TILE*cam.z+VH/2], wld = (x,y) => [(x-VW/2)/(TILE*cam.z)+cam.x,(y-VH/2)/(TILE*cam.z)+cam.y];

/* ---------- 地面 ---------- */
const NS = 256, NZ = (() => {const o = [];for (const [f,s] of [[4,1],[8,2],[16,3],[32,4],[64,5]]){const a = new Float32Array(NS*NS);for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++){const X = x/NS*f, Y = y/NS*f, xi = X|0, yi = Y|0;let fx = X-xi, fy = Y-yi;fx = fx*fx*(3-2*fx);fy = fy*fy*(3-2*fy);const h = (p,q) => hash2(p%f,q%f,s);a[y*NS+x] = lerp(lerp(h(xi,yi),h(xi+1,yi),fx),lerp(h(xi,yi+1),h(xi+1,yi+1),fx),fy);}o.push(a);}return o;})();
const nz = (k,x,y) => NZ[k][((y|0)&255)*NS+((x|0)&255)];
const PAL = [
  {g:[[104,122,66],[126,142,80],[84,102,56]],s:[[134,110,78],[152,128,92],[108,88,62]],r:[[128,122,108],[150,144,130],[98,93,82]],f:[[126,120,104],[142,136,120],[104,98,84]],w:[[58,108,122],[84,140,148],[34,70,90]],k:[116,100,72]},
  {g:[[212,222,226],[232,239,241],[184,200,208]],s:[[158,160,158],[178,180,178],[130,133,134]],r:[[134,148,158],[160,174,183],[102,116,128]],f:[[150,164,172],[170,183,190],[124,138,148]],w:[[84,132,152],[128,172,188],[50,92,116]],k:[150,168,176]},
  {g:[[84,74,70],[100,88,83],[66,57,55]],s:[[100,82,72],[118,97,84],[78,63,57]],r:[[72,64,64],[90,80,79],[54,47,48]],f:[[94,84,82],[110,99,96],[74,65,64]],w:[[190,72,30],[242,150,58],[62,34,30]],k:[52,38,36]},
  {g:[[210,178,122],[247,211,146],[168,142,98]],s:[[187,148,92],[221,176,112],[150,118,74]],r:[[165,132,92],[196,158,112],[132,106,74]],f:[[181,154,112],[214,183,135],[145,123,90]],w:[[74,154,156],[124,188,180],[44,106,114]],k:[156,124,80]},
  {g:[[94,110,74],[114,132,91],[75,88,59]],s:[[95,85,64],[115,104,80],[76,68,51]],r:[[98,102,90],[119,123,109],[78,82,72]],f:[[108,112,96],[130,135,116],[86,90,77]],w:[[86,104,74],[116,130,90],[50,63,48]],k:[70,68,47]},
  {g:[[143,166,104],[170,197,126],[114,133,83]],s:[[168,138,116],[199,165,139],[134,110,93]],r:[[148,138,140],[176,165,167],[118,110,112]],f:[[176,162,154],[208,192,183],[141,130,123]],w:[[106,159,176],[164,200,204],[64,111,134]],k:[138,114,100]},
  {g:[[110,102,140],[132,123,167],[88,82,112]],s:[[98,88,122],[119,107,146],[78,70,98]],r:[[86,78,114],[105,96,137],[69,62,91]],f:[[122,114,152],[146,137,181],[98,91,122]],w:[[92,108,180],[140,156,220],[52,60,120]],k:[74,66,100]},
  {g:[[169,178,119],[200,211,143],[135,142,95]],s:[[220,200,150],[255,236,178],[176,160,120]],r:[[164,156,136],[195,185,162],[131,125,109]],f:[[192,180,148],[227,213,176],[154,144,118]],w:[[56,160,168],[120,202,196],[30,108,136]],k:[200,176,128]},
  {g:[[176,129,74],[208,154,91],[141,103,59]],s:[[148,104,63],[176,126,78],[118,83,50]],r:[[133,119,106],[159,143,128],[106,95,85]],f:[[154,132,104],[183,158,126],[123,106,83]],w:[[76,124,136],[124,164,164],[44,80,98]],k:[116,83,47]},
  {g:[[72,96,94],[89,116,114],[58,77,75]],s:[[84,80,90],[103,98,109],[67,64,72]],r:[[80,90,100],[98,109,121],[64,72,80]],f:[[102,112,110],[123,135,132],[82,90,88]],w:[[44,124,140],[76,180,176],[24,74,98]],k:[48,62,68]},
  {g:[[122,112,88],[146,135,107],[98,90,70]],s:[[112,90,72],[135,109,89],[90,72,58]],r:[[108,104,100],[130,126,121],[86,83,80]],f:[[124,116,108],[149,139,130],[99,93,86]],w:[[106,100,56],[140,132,70],[60,56,36]],k:[76,64,52]}
];
// 地面の飾り: gr=草の色 fl=花の色
const LOOK = {0:{gr:['#5d7438','#7f9750','#96ab62','#4c6230'],fl:['#e6dfc6','#d6bd63','#b9a3c8'],n:7},3:{gr:['#a88a4e','#c4a866','#8d7a44','#b39a5c'],n:.6},4:{gr:['#46573a','#6b7d4c','#7f8f5a','#38472f'],fl:['#c9d0a4','#b48cb4'],n:6},5:{gr:['#6f8a48','#8fa85c','#a9bd74','#5b743c'],fl:['#f4c6d4','#f0a8c0','#fbe6ec'],n:6,pt:['rgba(246,196,212,.8)','rgba(236,160,186,.7)']},6:{gr:['#a48cd8','#7f6cb0','#c0b0ea','#5d4f8c'],n:.5},7:{gr:['#7f8f4c','#a0ae62','#b9c27a','#6b7a40'],fl:['#f4ede0','#eeb49c'],n:3},8:{gr:['#9a6a34','#c08a48','#a8783c','#7c5428'],n:3,pt:['rgba(200,84,44,.8)','rgba(224,160,60,.8)','rgba(160,58,36,.75)']},9:{gr:['#3c7a74','#58a094','#76c4b0','#2c5a5a'],fl:['#a8f0dc','#d49ad0'],n:4},10:{gr:['#6c6a44','#86825a','#58563a','#7a6a48'],n:2,pt:['rgba(150,84,46,.6)','rgba(60,56,54,.55)']}};
const CH = 16, CPX = CH*TILE;let chunks = new Map(), chArea = -1;
function paintChunk(a,cxi,cyi){
  const c = mkC(CPX*1.5,CPX*1.5), g = c.getContext('2d'), S = 384, im = new ImageData(S,S), D = im.data, P = PAL[a.b], LK = LOOK[a.b], hot2 = !!BIOMES[a.b].lava, sc = CPX/S, x0 = cxi*CPX, y0 = cyi*CPX, sd = a.i*61;
  const T = (x,y) => {x = clamp(x,0,N-1);y = clamp(y,0,N-1);return a.ter[y*N+x];};const W = new Float32Array(6);
  for (let py = 0; py < S; py++) for (let px = 0; px < S; px++){
    const X = x0+px*sc, Y = y0+py*sc, n0 = nz(2,X*.9+sd,Y*.9), n1 = nz(3,X*.8,Y*.8+sd), n2 = nz(4,X*1.7+sd,Y*1.7), big = nz(1,X*.22,Y*.22+sd);
    const wx = X/TILE-.5+(n0-.5)*.62+(n2-.5)*.14, wy = Y/TILE-.5+(n1-.5)*.62-(n2-.5)*.14, xi = Math.floor(wx), yi = Math.floor(wy), fx = wx-xi, fy = wy-yi;
    W.fill(0);W[T(xi,yi)] += (1-fx)*(1-fy);W[T(xi+1,yi)] += fx*(1-fy);W[T(xi,yi+1)] += (1-fx)*fy;W[T(xi+1,yi+1)] += fx*fy;
    const lq = W[3]+W[4];let r, gg, b;const tone = (C,t) => {const q = t < .5 ? 2 : 1, k = Math.abs(t-.5)*1.7;r = C[0][0]+(C[q][0]-C[0][0])*k;gg = C[0][1]+(C[q][1]-C[0][1])*k;b = C[0][2]+(C[q][2]-C[0][2])*k;};
    const t = big*.45+n0*.25+n1*.15+n2*.15;
    if (lq > .5){ // 液体: 岸から深みへ
      const dp = clamp((lq-.5)*2.4,0,1), C = P.w;
      if (hot2){const cr = Math.abs(nz(2,X*.5+30,Y*.5)-.5)+Math.abs(n1-.5)*.35, hot = clamp(1-cr*7,0,1), q = hot*(.55+.45*dp);r = C[2][0]+(C[1][0]-C[2][0])*q+n2*12;gg = C[2][1]+(C[1][1]-C[2][1])*q*q+n2*8;b = C[2][2]+(C[1][2]-C[2][2])*q*q*q+n2*6;}
      else {r = C[1][0]+(C[2][0]-C[1][0])*dp*.9+(n1-.5)*12;gg = C[1][1]+(C[2][1]-C[1][1])*dp*.9+(n1-.5)*12;b = C[1][2]+(C[2][2]-C[1][2])*dp*.9+(n1-.5)*12;if (lq < .56){r += 46;gg += 44;b += 38;}}
    } else {
      const S1 = W[1]+(n0-.5)*.3, R1 = W[2]+(n1-.5)*.26, F1 = W[5];
      if (F1 > .5){tone(P.f,t);const gx = ((X%16)+16)%16, gy = ((Y%16)+16)%16, od = ((Math.floor(Y/16)%2)*8), jx = (((X+od)%16)+16)%16;if (jx < 1.5 || gy < 1.5){r *= .66;gg *= .66;b *= .66;}else if (jx < 3 || gy < 3){r *= 1.08;gg *= 1.08;b *= 1.08;}const v = hash2(Math.floor((X+od)/16),Math.floor(Y/16),7);r *= .92+v*.14;gg *= .92+v*.14;b *= .92+v*.14;}
      else if (R1 > .5){tone(P.r,t);const h = nz(3,X*1.4,Y*1.4)-nz(3,X*1.4+3,Y*1.4+3);const fn = (nz(4,X*3.1,Y*3.1)-.5)*16;r += h*52+fn;gg += h*50+fn;b += h*46+fn;const cr = Math.abs(nz(2,X*1.3+9,Y*1.3)-.5);if (cr < .022){r *= .66;gg *= .66;b *= .66;}}
      else if (S1 > .5 || (a.b === 0 && big*.6+n1*.4 < .3)){tone(P.s,t);const h = n2-nz(4,X*1.7+sd+2,Y*1.7+2);const fn = (nz(4,X*3.3,Y*3.3)-.5)*13;r += h*13+fn;gg += h*12+fn;b += h*10+fn;}
      else {tone(P.g,t);const h = nz(4,X*2.6,Y*1.5)-nz(4,X*2.6+2,Y*1.5+3);const k = a.b === 1 ? 14 : 30;r += h*k;gg += h*k;b += h*k*.7;}
      if (lq > .2){const k = clamp((lq-.2)/.3,0,1);r += (P.k[0]-r)*k*.75;gg += (P.k[1]-gg)*k*.75;b += (P.k[2]-b)*k*.75;if (hot2 && k > .6){r += (k-.6)*150;gg += (k-.6)*50;}}
    }
    const o = (py*S+px)*4;D[o] = r;D[o+1] = gg;D[o+2] = b;D[o+3] = 255;
  }
  const tmp = mkC(S,S);tmp.getContext('2d').putImageData(im,0,0);g.imageSmoothingQuality = 'high';g.drawImage(tmp,0,0,c.width,c.height);g.scale(1.5,1.5);g.translate(-x0,-y0);
  // 草むら・小石・落ち葉など(シード固定)
  for (let y = cyi*CH-1; y <= cyi*CH+CH; y++) for (let x = cxi*CH-1; x <= cxi*CH+CH; x++){
    if (!inb(x,y)) continue;const i = idx(x,y), tr = a.ter[i], r = rng((x*7349+y*9151+sd)|0), X = x*TILE, Y = y*TILE;
    if (a.fnd[i]){g.save();g.translate(X+16,Y+16);foundTile(g,a.fnd[i]);g.restore();continue;}
    if (tr === T_WATER || tr === T_LAVA) continue;
    if (tr === T_GRASS){const n = a.b === 0 ? 7+r()*8 : LK ? LK.n*(1+r()) : 3;for (let k = 0; k < n; k++){const px = X+r()*32, py = Y+r()*32, h = 2.5+r()*4;
        if (LK){const cl = LK.gr[r()*4|0];g.strokeStyle = cl;g.lineWidth = .9;g.beginPath();for (let q = -1; q <= 1; q++){g.moveTo(px+q,py);g.quadraticCurveTo(px+q*1.6,py-h*.6,px+q*2.6+(r()-.5)*2,py-h);}g.stroke();}
        else if (a.b === 1){g.fillStyle = r() < .5 ? 'rgba(255,255,255,.6)' : 'rgba(150,176,190,.35)';g.beginPath();g.ellipse(px,py,3+r()*5,1+r()*1.4,-.2,0,7);g.fill();}
        else {g.strokeStyle = r() < .5 ? 'rgba(34,26,26,.45)' : 'rgba(150,128,118,.3)';g.lineWidth = .8;g.beginPath();g.moveTo(px,py);g.lineTo(px+4-r()*8,py+3);g.lineTo(px+6-r()*10,py+6);g.stroke();}}
      if (LK && LK.pt && r() < .5) for (let k = 0; k < 4; k++){g.fillStyle = LK.pt[r()*LK.pt.length|0];g.beginPath();g.ellipse(X+r()*32,Y+r()*32,1.7,.9,r()*3,0,7);g.fill();}
      if (LK && LK.fl && r() < .1){const px = X+6+r()*20, py = Y+6+r()*20, cl = LK.fl[r()*LK.fl.length|0];for (let q = 0; q < 3; q++){const u = px+(r()-.5)*9, v = py+(r()-.5)*7;g.fillStyle = 'rgba(40,52,24,.5)';g.fillRect(u-.4,v,1,3);g.fillStyle = cl;for (let w = 0; w < 5; w++){g.beginPath();g.arc(u+Math.cos(w*1.257)*1.4,v+Math.sin(w*1.257)*1.2,.9,0,7);g.fill();}g.fillStyle = '#8a6a2a';g.fillRect(u-.5,v-.5,1,1);}}}
    const st = tr === T_ROCK ? 3 : tr === T_FLOOR ? .6 : r() < .3 ? 2 : 0;for (let k = 0; k < st; k++){const px = X+r()*32, py = Y+r()*32, s = .8+r()*2.2, c0 = P.r;g.fillStyle = 'rgba(20,16,12,.3)';g.beginPath();g.ellipse(px+.8,py+.7,s*1.2,s*.8,0,0,7);g.fill();g.fillStyle = `rgb(${c0[2].map(v => v*.95|0)})`;g.beginPath();g.ellipse(px,py,s*1.2,s*.85,0,0,7);g.fill();g.fillStyle = `rgb(${c0[1]})`;g.beginPath();g.ellipse(px-s*.25,py-s*.25,s*.7,s*.42,0,0,7);g.fill();}
    if (tr === T_SOIL && r() < .16){g.strokeStyle = 'rgba(50,38,26,.16)';g.lineWidth = 1.6;g.beginPath();const px = X+r()*20, py = Y+r()*30;g.moveTo(px,py);g.quadraticCurveTo(px+9,py-2,px+18,py+2);g.moveTo(px,py+5);g.quadraticCurveTo(px+9,py+3,px+18,py+7);g.stroke();}
    if (tr === T_FLOOR && a.b === 0 && r() < .3){g.fillStyle = 'rgba(92,112,58,.4)';g.beginPath();g.ellipse(X+r()*32,Y+r()*32,4+r()*5,2+r()*3,r()*3,0,7);g.fill();}
  }
  return {c,t:performance.now()};
}
function ground(a,x0,y0,x1,y1){
  if (chArea !== a){chunks = new Map();chArea = a;a.repaint = (x,y) => {for (const dx of [-1,0,1]) for (const dy of [-1,0,1]) chunks.delete(`${Math.floor((x+dx)/CH)},${Math.floor((y+dy)/CH)}`);};}
  let made = 0;const now = performance.now(), need = (X,Y) => X >= 0 && Y >= 0 && X < N/CH && Y < N/CH;
  const X0 = Math.floor(x0/CH), X1 = Math.floor(x1/CH), Y0 = Math.floor(y0/CH), Y1 = Math.floor(y1/CH);
  for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++){if (!need(X,Y)) continue;const k = X+','+Y;let q = chunks.get(k);if (!q){q = paintChunk(a,X,Y);chunks.set(k,q);made++;}q.t = now;cx.drawImage(q.c,X*CPX,Y*CPX,CPX+.6,CPX+.6);}
  if (!made){out:for (let r = 1; r < 2; r++) for (let Y = Y0-r; Y <= Y1+r; Y++) for (let X = X0-r; X <= X1+r; X++) if (need(X,Y) && !chunks.has(X+','+Y)){chunks.set(X+','+Y,paintChunk(a,X,Y));break out;}}
  // 1エリアは36枚で収まるので全て保持する(上限を設けると広い表示で描き直しが繰り返される)
}
/* ---------- エフェクト ---------- */
let P_ = [], F_ = [], TX = [];
const part = o => {if (P_.length < [120,260,480][CFG.quality]) P_.push({t:0,vz:0,z:0,...o});};
const onScr = (x,y) => Math.abs(x-cam.x) < VW/2/TILE/cam.z+2 && Math.abs(y-cam.y) < VH/2/TILE/cam.z+2;
const EC = {fire:['#ffcf86','#dd6a30'],ice:['#f0fbff','#8cc3d8'],bolt:['#f1ecff','#a79bdc']};
fx = (k,x,y,o = {}) => {
  if (k === 'shake'){if (CFG.shake) cam.shake = Math.max(cam.shake,o.n);return;}if (!onScr(x,y)) return;const r = Math.random;
  const puff = (n,cl,s,v,l) => {for (let i = 0; i < n; i++){const a = r()*6.283, q = r()*v;part({k:'puff',x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,s:s*(.6+r()*.7),l:l*(.7+r()*.5),c:cl});}}, chips = (n,cs,v) => {for (let i = 0; i < n; i++){const a = r()*6.283, q = v*(.4+r()*.8);part({k:'chip',x,y,z:.3,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.7,vz:2+r()*3,s:1.2+r()*2,l:.5+r()*.4,c:cs[r()*cs.length|0],a:r()*6});}};
  switch (k){
    case 'hit':if (o.pl) TX.push({x:x+(r()-.5)*.4,y:y-o.r-.4,t:0,s:Math.round(o.n),c:o.el ? EC[o.el][0] : '#f5efdf'});for (let i = 0; i < 3; i++){const a = r()*6.283;part({k:'line',x,y:y-.3,vx:Math.cos(a)*5,vy:Math.sin(a)*4,s:1.4,l:.16,c:o.el ? EC[o.el][0] : '#f7ead0'});}break;
    case 'phit':TX.push({x,y:y-1,t:0,s:Math.round(o.n),c:'#e8806c'});break;
    case 'die':chips(o.boss ? 40 : 9,o.c,o.boss ? 5 : 2.6);puff(o.boss ? 18 : 5,mix(o.c[1],'#8a8478',.5),o.boss ? 12 : 6,o.boss ? 3 : 1.2,.6);if (o.boss) fx('shake',0,0,{n:6});break;
    case 'slash':F_.push({k,x,y,...o,t:0,l:.2});break;case 'spin':F_.push({k,x,y,...o,t:0,l:.36});puff(8,'#a89c84',6,4,.4);break;
    case 'claw':F_.push({k,x,y,...o,t:0,l:.18});break;case 'arc':F_.push({k,x,y,...o,t:0,l:.16,s:r()*99|0});break;case 'laser':F_.push({k,x,y,...o,t:0,l:.26});break;
    case 'flame':for (let i = 0; i < 3; i++){const a = o.an+(r()-.5)*.6, v = o.len*(1.6+r()*.7);part({k:'fire',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:4+r()*4,l:.42});}break;
    case 'muzzle':for (let i = 0; i < 4; i++){const a = o.an+(r()-.5)*.7;part({k:'line',x,y,vx:Math.cos(a)*6,vy:Math.sin(a)*6,s:1.4,l:.12,c:o.k === 'bolt' || o.k === 'arrow' ? '#e8dfcb' : '#b9def5'});}break;
    case 'spark':for (let i = 0; i < 5; i++){const a = r()*6.283;part({k:'line',x,y,vx:Math.cos(a)*4,vy:Math.sin(a)*4,s:1.2,l:.16,c:o.el ? EC[o.el][0] : o.k === 'thorn' ? '#b9ce73' : '#e8dfcb'});}break;
    case 'burst':F_.push({k,x,y,r:o.r,t:0,l:.26});chips(5,['#cfe6f7','#6fa9d8'],3);break;
    case 'slam':{const R = o.r || 1.4;if (o.k === 'line' || o.k === 'cone'){const n = o.dmg ? 26 : 0;for (let i = 0; i < n; i++){const l = r()*o.len, w = o.k === 'cone' ? (r()-.5)*2*o.w : 0, a = o.an+w, q = o.k === 'line' ? (r()-.5)*o.w : 0;const X = x+Math.cos(a)*l-Math.sin(o.an)*q, Y = y+Math.sin(a)*l+Math.cos(o.an)*q;part({k:o.el === 'fire' ? 'fire' : 'puff',x:X,y:Y,vx:Math.cos(a)*2,vy:Math.sin(a)*2-.4,s:8+r()*6,l:.5,c:o.el === 'ice' ? '#d6eaf2' : '#8d8371'});}}
      else {F_.push({k:o.vis === 'ice' ? 'spike' : o.vis === 'root' ? 'root' : 'ring',x,y,r:R,t:0,l:o.vis === 'ice' || o.vis === 'root' ? .5 : .3,el:o.el,s:r()*99|0});for (let i = 0; i < 10; i++){const a = r()*6.283;part({k:o.el === 'fire' ? 'fire' : 'puff',x:x+Math.cos(a)*R*.6,y:y+Math.sin(a)*R*.6,vx:Math.cos(a)*2.4,vy:Math.sin(a)*2.4,s:5+r()*6,l:.45,c:o.el === 'ice' ? '#d6eaf2' : '#8d8371'});}}if (o.big) fx('shake',0,0,{n:5});break;}
    case 'break':chips(16*o.s,['#7d8489','#4b5257','#8a6642'],4);puff(7*o.s,'#57534b',9,1.6,.9);break;case 'mhit':chips(2,['#c9ced1','#7d8489'],2);break;
    case 'dust':puff(1,'#a39a86',5,.5,.35);break;case 'dig':chips(6,ITEMS[o.id].c,2.4);break;case 'shield':F_.push({k:'ring',x,y,r:.8,t:0,l:.2,el:'grn'});break;
    case 'pick':TX.push({x:x+.3,y:y-1,t:0,s:`+${o.n}`,id:o.id,c:'#e8dfcb'});break;case 'level':F_.push({k:'ring',x,y,r:2.2,t:0,l:.6,el:'gold'});break;
    case 'heal':F_.push({k:'ring',x,y,r:o.r,t:0,l:.5,el:o.m ? 'ice' : 'grn'});break;case 'warp':F_.push({k:'ring',x,y,r:1.4,t:0,l:.5,el:'ice'});break;case 'roar':F_.push({k:'ring',x,y,r:5,t:0,l:.7});fx('shake',0,0,{n:5});break;case 'meteor':F_.push({k,x,y,t:0,l:.9});break;
  }
};
function fxTick(dt){for (const p of P_){p.t += dt;p.x += p.vx*dt;p.y += p.vy*dt;if (p.k === 'chip'){p.vz -= 13*dt;p.z += p.vz*dt;if (p.z < 0){p.z = 0;p.vz *= -.3;p.vx *= .5;p.vy *= .5;}}else {const q = Math.exp(-dt*(p.k === 'line' ? 6 : 3));p.vx *= q;p.vy *= q;if (p.k !== 'line') p.y -= dt*.5;}}P_ = P_.filter(p => p.t < p.l);for (const f of F_) f.t += dt;F_ = F_.filter(f => f.t < f.l);for (const t of TX) t.t += dt;TX = TX.filter(t => t.t < .8);cam.shake = Math.max(0,cam.shake-dt*18);}
function drawFx(c){
  for (const p of P_){const k = p.t/p.l, X = p.x*TILE, Y = (p.y-p.z)*TILE;
    if (p.k === 'puff'){c.fillStyle = rgba(p.c,.42*(1-k));c.beginPath();c.arc(X,Y,p.s*(.6+k*.9),0,7);c.fill();}
    else if (p.k === 'fire'){c.fillStyle = k < .3 ? `rgba(255,216,140,${.9-k})` : k < .65 ? `rgba(226,112,44,${.85-k*.6})` : `rgba(80,58,52,${.6*(1-k)})`;c.beginPath();c.arc(X,Y,p.s*(.5+k),0,7);c.fill();}
    else if (p.k === 'chip'){c.save();c.translate(X,Y);c.rotate(p.a+p.t*6);c.globalAlpha = Math.min(1,(1-k)*3);c.fillStyle = p.c;c.fillRect(-p.s/2,-p.s/2,p.s*1.3,p.s);c.restore();}
    else {c.strokeStyle = p.c;c.globalAlpha = 1-k;c.lineWidth = p.s;c.beginPath();c.moveTo(X,Y);c.lineTo(X-p.vx*1.5,Y-p.vy*1.5);c.stroke();c.globalAlpha = 1;}}
  for (const f of F_){const k = f.t/f.l, X = f.x*TILE, Y = f.y*TILE;c.save();c.translate(X,Y);
    const col = f.el === 'fire' ? '#f09a4e' : f.el === 'ice' ? '#c4e6f2' : f.el === 'bolt' ? '#cfc4f2' : f.el === 'grn' ? '#a9cf8a' : f.el === 'gold' ? '#e2c26a' : '#f2ead6';
    if (f.k === 'slash'){const R = f.r*TILE;if (f.k === 'spear' || WEAPONS[G.pl.w].k === 'spear'){c.rotate(f.an);c.fillStyle = rgba(col,.75*(1-k));c.beginPath();c.moveTo(R*.2,-3);c.lineTo(R*(.6+k*.45),0);c.lineTo(R*.2,3);c.fill();}else {const d = f.dir ? 1 : -1, e = Math.min(1,k*1.7), a0 = f.an-d*f.arc/2, a1 = a0+d*f.arc*e, am = a0+d*f.arc*Math.max(0,e-.75);c.fillStyle = rgba(col,.62*(1-k));c.beginPath();c.arc(0,0,R,am,a1,d < 0);c.arc(d*0,0,R*(.55+.25*k),a1,am,d > 0);c.closePath();c.fill();c.strokeStyle = rgba('#ffffff',.7*(1-k));c.lineWidth = 1.4;c.beginPath();c.arc(0,0,R,am,a1,d < 0);c.stroke();}}
    else if (f.k === 'spin'){const R = f.r*TILE, a = k*9;c.fillStyle = `rgba(242,234,214,${.5*(1-k)})`;for (const q of [0,3.14]){c.beginPath();c.arc(0,0,R,a+q,a+q+2);c.arc(0,0,R*.62,a+q+2,a+q,true);c.fill();}}
    else if (f.k === 'claw'){c.rotate(f.an);c.strokeStyle = rgba('#f2e2d0',.9*(1-k));c.lineWidth = 2;for (const o of [-5,0,5]){c.beginPath();c.moveTo(-5,o-7+k*8);c.quadraticCurveTo(4,o-2+k*6,-3,o+7+k*2);c.stroke();}}
    else if (f.k === 'ring' || f.k === 'burst'){const R = f.r*TILE*(.35+.65*Math.sqrt(k));c.strokeStyle = rgba(f.k === 'burst' ? '#b9def5' : col,.8*(1-k));c.lineWidth = 1+5*(1-k);c.beginPath();c.ellipse(0,0,R,R*.86,0,0,7);c.stroke();}
    else if (f.k === 'spike' || f.k === 'root'){const r = rng(f.s), up = k < .2 ? k*5 : 1-(k-.2)*.9;for (let i = 0; i < 7; i++){const a = r()*6.28, d = r()*f.r*TILE*.7, x = Math.cos(a)*d, y = Math.sin(a)*d*.8, h = (16+r()*14)*up;blob(c,[[x-4,y],[x+(r()-.5)*6,y-h],[x+4,y]],f.k === 'root' ? '#6a553a' : '#c3dfea','rgba(30,40,48,.6)');blob(c,[[x-3,y],[x,y-h*.8],[x-1,y]],f.k === 'root' ? '#a08560' : '#f3fbff',0);}}
    else if (f.k === 'arc'){const dx = (f.x2-f.x)*TILE, dy = (f.y2-f.y)*TILE, r = rng(f.s+(f.t*40|0)), n = 7;for (const [w,cl] of [[3.4,`rgba(140,124,205,${.5*(1-k)})`],[1.3,`rgba(245,240,255,${1-k*.6})`]]){const q = rng(f.s+(f.t*40|0));c.strokeStyle = cl;c.lineWidth = w;c.beginPath();c.moveTo(0,0);for (let i = 1; i < n; i++) c.lineTo(dx*i/n+(q()-.5)*13,dy*i/n+(q()-.5)*13);c.lineTo(dx,dy);c.stroke();}}
    else if (f.k === 'laser'){c.rotate(f.an);const L = f.len*TILE;c.fillStyle = `rgba(150,190,226,${.35*(1-k)})`;c.fillRect(0,-7*(1-k),L,14*(1-k));c.fillStyle = `rgba(246,252,255,${.95*(1-k)})`;c.fillRect(0,-2.4*(1-k),L,4.8*(1-k));}
    else if (f.k === 'meteor'){const q = 1-k;c.translate(q*150,-q*330);c.rotate(-1.15);c.fillStyle = 'rgba(240,160,80,.55)';blob(c,[[0,-9],[90,0],[0,9]],'rgba(236,140,66,.55)',0);oreLump(c,0,0,12,['#b8a090','#6b564c','#33282a'],rng(4));}
    c.restore();}
}
/* ---------- 本体 ---------- */
function drawShot(c,s,al){const X = lerp(s.px ?? s.x,s.x,al)*TILE, Y = lerp(s.py ?? s.y,s.y,al)*TILE, a = Math.atan2(s.vy,s.vx);c.save();c.translate(X,Y);c.fillStyle = 'rgba(14,12,10,.25)';c.beginPath();c.ellipse(2,9,4,2,0,0,7);c.fill();c.rotate(a);
  if (s.k === 'arrow' || s.k === 'bolt'){c.fillStyle = '#7a5c3c';c.fillRect(-9,-.8,14,1.6);blob(c,[[4,-2.2],[10,0],[4,2.2]],'#cfd5d8','#4b5257');c.fillStyle = '#d9cfb4';c.fillRect(-10,-2.2,3.4,4.4);}
  else if (s.k === 'thorn') blob(c,[[-7,-2.2],[9,0],[-7,2.2],[-4,0]],'#9bb35c','#2d4a27');else if (s.k === 'shard'){blob(c,[[-8,0],[-1,-3.4],[9,0],[-1,3.4]],'#a9d3e2','#3f6a7c');blob(c,[[-6,-.4],[-1,-2.6],[7,-.2]],'#f4fcff',0);}
  else {const e = s.k === 'ember';const g = c.createRadialGradient(0,0,0,0,0,8);g.addColorStop(0,e ? 'rgba(255,226,150,1)' : 'rgba(236,248,255,1)');g.addColorStop(.4,e ? 'rgba(232,112,42,.9)' : 'rgba(96,162,216,.9)');g.addColorStop(1,'rgba(40,40,60,0)');c.fillStyle = g;c.beginPath();c.ellipse(-3,0,s.k === 'mbolt' ? 11 : 10,s.k === 'mbolt' ? 3.4 : 7,0,0,7);c.fill();}
  c.restore();}
function drawTele(c,q){const k = clamp(q.t/q.dur,0,1), X = q.x*TILE, Y = q.y*TILE, a = q.t > q.dur ? .5*(1-(q.t-q.dur)/.25) : 1;c.save();c.globalAlpha = a;c.translate(X,Y);c.fillStyle = 'rgba(168,52,38,.2)';c.strokeStyle = 'rgba(214,92,70,.9)';c.lineWidth = 1.6;const f = 'rgba(196,66,46,.34)';
  if (q.k === 'c'){const R = q.r*TILE;c.beginPath();c.arc(0,0,R,0,7);c.fill();c.stroke();c.fillStyle = f;c.beginPath();c.arc(0,0,R*k,0,7);c.fill();}
  else {c.rotate(q.an);const L = q.len*TILE;if (q.k === 'cone'){c.beginPath();c.moveTo(0,0);c.arc(0,0,L,-q.w,q.w);c.closePath();c.fill();c.stroke();c.fillStyle = f;c.beginPath();c.moveTo(0,0);c.arc(0,0,L*k,-q.w,q.w);c.fill();}else {const w = q.w*TILE;c.fillRect(0,-w/2,L,w);c.strokeRect(0,-w/2,L,w);c.fillStyle = f;c.fillRect(0,-w/2,L*k,w);}}c.restore();}
function bar(c,x,y,w,k,col){c.fillStyle = 'rgba(18,18,20,.8)';c.fillRect(x-w/2-1,y-1,w+2,5);c.fillStyle = col;c.fillRect(x-w/2,y,w*clamp(k,0,1),3);}
/* 状態札: 色と形の両方で示す */
function badge(c,x,y,st){c.save();c.translate(x,y);c.fillStyle = '#212427';rr(c,-8,-8,16,16,3);c.fill();c.strokeStyle = st === 'broken' ? '#d0604a' : st === 'disabled' ? '#8d9296' : '#d3a548';c.lineWidth = 1.4;c.stroke();c.strokeStyle = c.fillStyle = '#ece4d0';c.lineWidth = 1.6;c.lineCap = 'round';c.lineJoin = 'round';c.beginPath();
  if (st === 'power_missing'){c.moveTo(1.6,-5);c.lineTo(-2.6,.8);c.lineTo(2.2,.2);c.lineTo(-1.4,5);c.stroke();}else if (st === 'mana_missing'){c.moveTo(0,-5);c.lineTo(3.4,0);c.lineTo(0,5);c.lineTo(-3.4,0);c.closePath();c.stroke();}else if (st === 'output_blocked'){c.strokeRect(-4.4,-1,8.8,5);c.moveTo(-4,-4.4);c.lineTo(4,-4.4);c.stroke();}else if (st === 'input_missing'){c.setLineDash([2,2.6]);c.strokeRect(-4,-4,8,8);}else if (st === 'disabled'){c.fillRect(-3.4,-4,2.4,8);c.fillRect(1,-4,2.4,8);}else {c.moveTo(-3.6,-3.6);c.lineTo(3.6,3.6);c.moveTo(3.6,-3.6);c.lineTo(-3.6,3.6);c.stroke();}c.restore();}
let ui = {tool:null,sel:null,hover:null};
function render(al,dt,tm){
  const a = cur(), p = G.pl, c = cx;const Z = cam.z*DPR;
  c.setTransform(1,0,0,1,0,0);c.fillStyle = ['#4d5a36','#a9b7bf','#2b2424'][a.b] || `rgb(${PAL[a.b].g[2]})`;c.fillRect(0,0,cv.width,cv.height);
  const sx = cam.shake ? (Math.random()-.5)*cam.shake : 0, sy = cam.shake ? (Math.random()-.5)*cam.shake : 0;
  c.setTransform(Z,0,0,Z,Math.round(cv.width/2-cam.x*TILE*Z+sx*DPR),Math.round(cv.height/2-cam.y*TILE*Z+sy*DPR));c.imageSmoothingEnabled = true;c.imageSmoothingQuality = 'medium';
  const hw = VW/2/TILE/cam.z, hh = VH/2/TILE/cam.z, x0 = Math.floor(cam.x-hw)-1, x1 = Math.ceil(cam.x+hw)+1, y0 = Math.floor(cam.y-hh)-1, y1 = Math.ceil(cam.y+hh)+2, vis = (x,y,m = 0) => x > x0-m && x < x1+m && y > y0-m && y < y1+m;
  ground(a,x0,y0,x1,y1);const far = cam.z < .85;
  const L = [];
  for (let y = Math.max(0,y0); y < Math.min(N,y1+2); y++) for (let x = Math.max(0,x0-1); x < Math.min(N,x1+1); x++){
    const i = idx(x,y), o = a.obj[i], tr = a.ter[i], h = hash2(x,y,9);
    if (tr === 3 && !a.fnd[i] && h < .5 && !far){const t = tm*.35+h*20, k = (t%1);if (x > 0 && a.ter[i-1] === 3 && a.ter[i+1] === 3){c.strokeStyle = `rgba(214,236,238,${.32*Math.sin(k*3.14)})`;c.lineWidth = 1;const X = x*TILE+h*30, Y = y*TILE+((h*97)%1)*28;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+6,Y-2-k*2,X+13,Y);c.stroke();}}
    if (tr === 4 && !a.fnd[i] && h < .2 && CFG.quality){const k = .5+.5*Math.sin(tm*1.3+h*60), g = spr('glow',64,64,32,32,q => {const w = q.createRadialGradient(0,0,0,0,0,31);w.addColorStop(0,'rgba(255,170,70,.55)');w.addColorStop(1,'rgba(220,80,20,0)');q.fillStyle = w;q.fillRect(-32,-32,64,64);},1);c.globalAlpha = .35+k*.4;put(c,g,(x+.5)*TILE,(y+.5)*TILE);c.globalAlpha = 1;}
    if (a.vt[i] && a.va[i] > 0 && !(a.ent[i] && !a.ent[i].belt && a.ent[i].d.kind !== 'mine')) put(c,veinSpr(a.vt[i],(h*8)|0),(x+.5)*TILE+(hash2(x,y,21)-.5)*13,(y+.5)*TILE+(hash2(x,y,22)-.5)*13);
    if (o === O_TREE) L.push([y+.8,0,x,y,h]);else if (o === O_ROCK) L.push([y+.75,1,x,y,h]);else if (o === O_WALL) L.push([y+.98,2,x,y,h]);else if (o === O_CLIFF) L.push([y+.9,3,x,y,h]);
  }
  // 搬送路
  const bf = Math.floor(tm*1000);
  for (const b of a.belts){if (!vis(b.x,b.y,1)) continue;const X = (b.x+.5)*TILE, Y = (b.y+.5)*TILE;
    if (b.d.kind === 'belt'){const f = b.run && b.items.length && b.blk < .5 && !far ? Math.floor(tm*b.d.sp*BELT_BASE*8)%4 : 0;put(c,beltSpr(b.t,b.dir,b.inMask,f),X,Y);}
    else {const it = b.items[0], arm = it && it.out >= 0 ? (((it.out-b.dir+4)%4) === 0 ? 0 : ((it.out-b.dir+4)%4) === 3 ? 1 : 2) : b.arm || 0;b.arm = arm;put(c,nodeSpr(b.d.kind,b.dir,15,b.d.kind === 'cross' || b.d.kind === 'merge' ? 0 : arm),X,Y);}
    if (b.hp < b.mhp){c.strokeStyle = 'rgba(22,18,16,.8)';c.lineWidth = 1.3;c.beginPath();c.moveTo(X-8,Y-6);c.lineTo(X-1,Y);c.lineTo(X-5,Y+6);if (b.hp <= 0){c.moveTo(X+9,Y-8);c.lineTo(X+2,Y+1);c.lineTo(X+8,Y+9);}c.stroke();if (b.hp <= 0) badge(c,X,Y-8,'broken');}}
  if (cam.z > .5) for (const b of a.belts){if (!b.items.length || !vis(b.x,b.y,1)) continue;const X = (b.x+.5)*TILE, Y = (b.y+.5)*TILE, n = b.items.length, step = n > 6 ? Math.ceil(n/6) : 1; // 表示だけ間引く。論理数量は変えない
    for (let k = 0; k < n; k += step){const it = b.items[k], pr = it.p-it.v*.05*(1-al), o = it.out < 0 ? b.dir : it.out, [u,v] = b.d.kind === 'belt' ? pathPos(it.from,o,pr) : pr < .5 ? [DX[it.from]*16*(1-pr*2),DY[it.from]*16*(1-pr*2)] : [DX[o]*16*(pr*2-1),DY[o]*16*(pr*2-1)];put(c,smallItem(it.id),X+u,Y+v-2);}}
  if (ui.over) ui.over(c,0);
  // 地面の予兆・ドロップ
  for (const q of a.tele) drawTele(c,q);
  for (const d of a.drops){if (!vis(d.x,d.y,1)) continue;const X = d.x*TILE, Y = d.y*TILE, z = d.z*TILE;c.fillStyle = 'rgba(12,10,8,.4)';c.beginPath();c.ellipse(X+1,Y+4,7,3.4,0,0,7);c.fill();c.strokeStyle = 'rgba(240,232,212,.45)';c.lineWidth = .9;c.beginPath();c.ellipse(X,Y+3.6,8.4,4.4,0,0,7);c.stroke();const s = itemSpr(d.id);c.drawImage(s.c,X-8.5,Y-9-z,17,17);if (d.n > 1 && cam.z > 1){c.font = '700 8px "Noto Sans JP",sans-serif';c.textAlign = 'left';c.lineWidth = 2.4;c.strokeStyle = '#1d1f21';c.strokeText(d.n,X+4,Y+7);c.fillStyle = '#f0e8d4';c.fillText(d.n,X+4,Y+7);}}
  // 高さのあるものは足元の順に描く
  L.push([BASE.y+.95,4]);L.push([a.altar.y+1,5]);for (const q of a.chests) if (vis(q.x,q.y,1)) L.push([q.y+.2,6,q]);
  for (const m of a.ms) if (vis(m.x+m.d.s/2,m.y+m.d.s/2,m.d.s/2+1)) L.push([m.y+m.d.s-.1,7,m]);
  for (const e of a.mobs) if (vis(e.x,e.y,3)) L.push([e.y,8,e]);for (const g of a.gol) L.push([g.y,9,g]);for (const d of a.deco) L.push([d.y,10,d]);L.push([p.y,11]);
  L.sort((u,v) => u[0]-v[0]);
  for (const o of L){switch (o[1]){
    case 0:{const X = (o[2]+.3+o[4]*.4)*TILE, Y = (o[3]+.8)*TILE, hid = Math.abs(p.x-o[2]-.5) < 1 && p.y < o[3]+.8 && p.y > o[3]-1.6;if (hid) c.globalAlpha = .45;put(c,treeSpr(a.b,(o[4]*6)|0),X,Y);c.globalAlpha = 1;break;}
    case 1:put(c,rockSpr(a.b,(o[4]*4)|0,0),(o[2]+.5)*TILE,(o[3]+.68)*TILE);break;
    case 2:put(c,ruinSpr(a.b,(o[4]*4)|0,0),(o[2]+.5)*TILE,(o[3]+.5)*TILE);break;
    case 3:put(c,rockSpr(a.b,(o[4]*4)|0,1),(o[2]+.5)*TILE,(o[3]+.75)*TILE);break;
    case 4:put(c,machineSpr('core',0,0,true),(BASE.x+.5)*TILE,(BASE.y-.5)*TILE);if (CFG.quality) smoke(BASE.x+.95,BASE.y-2.2,'core',tm,.7);break;
    case 5:drawAltar(c,a,tm);break;
    case 6:put(c,chestSpr(o[2].o ? 1 : 0),o[2].x*TILE,o[2].y*TILE);break;
    case 7:drawMachine(c,a,o[2],tm,dt);break;
    case 8:{const e = o[2], X = lerp(e.px,e.x,al)*TILE, Y = (lerp(e.py,e.y,al)+e.r*.4)*TILE;c.save();c.translate(X,Y);drawMob(c,e,tm);if (e.burn && Math.random() < .3) part({k:'fire',x:e.x+(Math.random()-.5)*e.r,y:e.y-.3,vx:0,vy:-1,s:3,l:.35});if (e.slow > 0){c.fillStyle = 'rgba(190,228,240,.35)';c.beginPath();c.ellipse(0,-e.r*20,e.r*30,e.r*34,0,0,7);c.fill();}if (e.hp < e.mhp && !e.boss) bar(c,0,-e.r*TILE*2.3-8,24,e.hp/e.mhp,'#c4553d');if (e.raid){c.fillStyle = '#d0604a';c.beginPath();c.moveTo(-4,-e.r*74-10);c.lineTo(4,-e.r*74-10);c.lineTo(0,-e.r*74-4);c.fill();}c.restore();break;}
    case 9:{const g = o[2];c.save();c.translate(lerp(g.px,g.x,al)*TILE,(lerp(g.py,g.y,al)+.2)*TILE);drawMob(c,{t:'golem_u',ph:g.ph,an:g.an,r:.52,mv:g.mv,at:g.at},tm);bar(c,0,-48,22,g.hp/g.mhp,'#8fb573');c.restore();break;}
    case 10:{const d = o[2];c.save();c.translate(d.x*TILE,d.y*TILE);shade(c,2,2,10,5);c.fillStyle = MAT.dark.f;for (const q of [-7,0,7]){c.fillRect(q-1,-3,2,6);}c.fillStyle = MAT.dark.t;rr(c,-7,-8,14,7,2);c.fill();c.scale(.6,.6);drawHead(c,'cannon',d.ang,d.cd > .3 ? .8 : 0);c.restore();break;}
    case 11:c.save();c.translate(p.x*TILE,(p.y+.28)*TILE);if (p.dash > 0) c.globalAlpha = .7;drawPlayer(c,p,tm);c.restore();break;
  }}
  // ドローン・修理光
  for (const m of a.ms){if (m.t === 'drone' && m.dr){const D = m.dr, X = lerp(D.px ?? D.x,D.x,al)*TILE, Y = lerp(D.py ?? D.y,D.y,al)*TILE, fl = m.run ? Math.sin(tm*5)*2+20 : 8;shade(c,X+4,Y+3,8,3.6,.25);c.save();c.translate(X,Y-fl);for (const s of [-1,1]){c.fillStyle = 'rgba(210,216,218,.4)';c.beginPath();c.ellipse(s*8,-3,6.4,m.run ? 1.8 : .8,0,0,7);c.fill();c.fillStyle = '#3a4045';c.fillRect(s*8-.8,-3.4,1.6,4);}c.fillStyle = MAT.dark.t;c.fillRect(-9,-.6,18,1.8);c.fillStyle = MAT.teal.t;rr(c,-5,-4,10,8,2);c.fill();c.strokeStyle = 'rgba(18,18,20,.7)';c.lineWidth = .8;c.stroke();c.fillStyle = MAT.teal.h;c.fillRect(-3.6,-3.2,7,1.2);c.fillStyle = '#d8c27e';c.fillRect(-1.4,.4,2.8,1.6);if (D.c) put(c,smallItem(D.c.id),0,8);c.restore();}
    if (m.t === 'repair' && m.job && m.run){const e = m.job, X = (e.x+e.d.s/2)*TILE, Y = (e.y+e.d.s/2)*TILE, x2 = (m.x+.5)*TILE, y2 = m.y*TILE;c.strokeStyle = `rgba(214,226,170,${.5+.3*Math.sin(tm*20)})`;c.lineWidth = 1.4;c.beginPath();c.moveTo(x2,y2);c.lineTo(X,Y-6);c.stroke();if (Math.random() < .2) part({k:'line',x:e.x+e.d.s/2,y:e.y+e.d.s/2-.2,vx:(Math.random()-.5)*6,vy:-3,s:1.2,l:.2,c:'#f3ead0'});}
    if (m.d.kind === 'barrier' && m.hp > 0 && m.sh > 0){m.flash = Math.max(0,(m.flash || 0)-dt);const R = (m.rng+1)*TILE;c.strokeStyle = `rgba(150,196,128,${.16+(m.flash || 0)*1.4})`;c.lineWidth = 1.6;c.beginPath();c.arc((m.x+1)*TILE,(m.y+1)*TILE,R,0,7);c.stroke();c.fillStyle = `rgba(150,196,128,${.025+(m.flash || 0)*.12})`;c.fill();}}
  for (const s of a.shots) if (vis(s.x,s.y,1)) drawShot(c,s,al);
  // その土地の空気の色
  if (AREAS[a.i].tint){c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle = AREAS[a.i].tint;c.fillRect(0,0,cv.width,cv.height);c.restore();}
  drawFx(c);
  if (ui.over) ui.over(c,1);
  if (cam.z > .55) for (const b of a.belts) if (vis(b.x,b.y,1) && (deadEnd(a,b) || jam(a,b))) badge(c,(b.x+.5)*TILE,(b.y+.5)*TILE-6,'output_blocked');
  for (const t of TX){const k = t.t/.8, X = t.x*TILE, Y = (t.y-k*.9)*TILE;c.globalAlpha = Math.min(1,(1-k)*2.5);c.font = '700 11px "Noto Sans JP",sans-serif';c.textAlign = 'center';c.lineWidth = 3;c.strokeStyle = '#1d1f21';c.strokeText(t.s,X,Y);c.fillStyle = t.c;c.fillText(t.s,X,Y);if (t.id) put(c,smallItem(t.id),X-15,Y-4);}c.globalAlpha = 1;
}
function smoke(x,y,k,tm,s = 1){for (let i = 0; i < 4; i++){const q = ((tm*.35+i/4)%1), X = (x+q*.35+Math.sin(tm+i*2)*.05)*TILE, Y = (y-q*1.1)*TILE;cx.fillStyle = `rgba(120,116,110,${.22*(1-q)*Math.min(1,q*6)})`;cx.beginPath();cx.arc(X,Y,(2.4+q*6)*s,0,7);cx.fill();}}
function drawAltar(c,a,tm){const A = AREAS[a.i];put(c,spr('al'+a.b+A.st,76,96,34,66,g => {const q = new Model(0,5), m = BMAT(a.b);q.box(0,2,52,40,0,5,m,{r:3});q.box(0,0,34,26,5,5,m,{r:2});for (const [x,y] of [[-20,-13],[20,-13],[-20,17],[20,17]]){q.cyl(x,y,3.6,5,17,m,{band:[.9]});}q.crystal(0,4,13,11,ITEMS[A.st].c,{on:1});q.draw(g);}),(a.altar.x+.5)*TILE,(a.altar.y+.5)*TILE);}
function drawMachine(c,a,m,tm,dt){
  const s = m.d.s, X = (m.x+s/2)*TILE, Y = (m.y+s/2)*TILE, on = m.run && m.hp > 0;
  if (m.d.kind === 'wall'){let k = 0;for (let d = 0; d < 4; d++){const e = inb(m.x+DX[d],m.y+DY[d]) && a.ent[idx(m.x+DX[d],m.y+DY[d])];if (e && e.d.kind === 'wall' && e.hp > 0) k |= 1<<d;}if (m.hp > 0) {put(c,wallSpr(k,m.hp < m.mhp*.6 ? 1 : 0,m.d.gate && a.i === G.cur && dist(G.pl.x,G.pl.y,m.x+.5,m.y+.5) < 1.35 ? m.t+'_o' : m.t),X,Y);if (m.hp < m.mhp){c.fillStyle = 'rgba(18,17,15,.8)';c.fillRect(X-12,Y+11,24,4);c.fillStyle = m.hp < m.mhp*.35 ? '#d0604a' : '#a4c283';c.fillRect(X-11,Y+12,22*m.hp/m.mhp,2);}}else {put(c,rockSpr(0,2,0),X,Y+5);}}
  else {
    const lit = m.d.kind === 'gen' || m.d.kind === 'mgen' ? (m.load || 0) > .01 : on || m.t === 'relay' || m.t === 'manarelay' || (m.d.kind === 'batt' && m.store > 1);
    let f = 0;if (lit) f = m.d.kind === 'mine' ? (m.anim*1.1)%1 : (m.d.kind === 'lab' || m.t === 'sensor') ? (m.anim*.4)%1 : (m.anim*.8)%1;else f = m.f0 || 0;m.f0 = f;
    if (m.hp <= 0) c.filter = 'none';put(c,machineSpr(m.t,m.dir,f,lit),X,Y);
    if (m.d.kind === 'turret'){m.rec0 = Math.max(0,(m.rec0 || 0)-dt*5);c.save();c.translate(X,Y);drawHead(c,m.t,m.ang,m.rec0);c.restore();if (m.t === 'tesla' && on){c.strokeStyle = `rgba(214,204,246,${.4+.4*Math.random()})`;c.lineWidth = 1;c.beginPath();const q = Math.random()*6;c.arc(X,Y-29,8,q,q+1.4);c.stroke();}}
    if (m.d.kind === 'repair'){const q = m.job && m.run ? Math.atan2(m.job.y-m.y,m.job.x-m.x) : -1, x2 = Math.cos(q)*8, y2 = Math.sin(q)*6;limb(c,X,Y-7,X+x2*.6,Y-15+y2*.3,2.4,MAT.steel.t,MAT.steel.h);limb(c,X+x2*.6,Y-15+y2*.3,X+x2*1.3,Y-9+y2,2,MAT.brass.t);}
    if (m.d.kind === 'golem'){const g = a.gol.some(q => q.h === m.id);if (!g){c.save();c.translate(X,Y+4);c.globalAlpha = .55;drawMob(c,{t:'golem_u',ph:0,an:1.57,r:.42},tm);c.restore();}}
    if (lit && CFG.quality && cam.z > .8){if (m.t === 'steam'){const [u,v] = rot(-5,-10,m.dir);smoke(X/TILE+u/TILE,Y/TILE+v/TILE-.65,m.id,tm+m.id);}if (m.t === 'furnace'){const [u,v] = rot(7,8,m.dir);smoke(X/TILE+u/TILE,Y/TILE+v/TILE-.8,m.id,tm+m.id,.8);}if (m.d.kind === 'mine' && Math.random() < dt*3) part({k:'puff',x:X/TILE+(Math.random()-.5)*.7,y:Y/TILE,vx:(Math.random()-.5),vy:-.3,s:3.4,l:.5,c:'#a08f78'});}
    if (m.hp <= 0){c.fillStyle = 'rgba(24,20,18,.5)';c.beginPath();c.ellipse(X,Y-4,s*13,s*10,0,0,7);c.fill();if (CFG.quality) smoke(X/TILE,Y/TILE-.3,m.id,tm*.8+m.id,1.3);}
    // 排出待ちは排出口に荷を見せる
    if (m.st === 'output_blocked' && m.d.out){const k = Object.keys(m.out)[0], [ox,oy] = outCell(m);if (k) put(c,smallItem(k),(ox+.5-DX[m.dir]*.72)*TILE,(oy+.5-DY[m.dir]*.72)*TILE-4);}
  }
  if (m.hitT > 0){m.hitT -= dt;c.fillStyle = 'rgba(255,240,214,.22)';c.fillRect(m.x*TILE+2,m.y*TILE-4,s*TILE-4,s*TILE);}
  if (m.hp < m.mhp && m.hp > 0) bar(c,X,Y-s*16-12,s*18,m.hp/m.mhp,m.hp < m.mhp*.35 ? '#c4553d' : '#c9a24e');
  if (cam.z > .55 && ['output_blocked','power_missing','mana_missing','broken','disabled','input_missing'].includes(m.st) && m.d.kind !== 'wall') badge(c,X+s*12,Y-s*13,m.st);
}
