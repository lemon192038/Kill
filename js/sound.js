'use strict';
/* 効果音はすべてその場で合成する。同時発音数と間隔を制限し、工場が増えても騒がしくしない */
let AC = null, master = null;const lastS = {};let voices = 0;
function audioOn(){if (AC){if (AC.state === 'suspended') AC.resume();return;}try{AC = new (window.AudioContext || window.webkitAudioContext)();master = AC.createGain();master.gain.value = CFG.vol*.5;master.connect(AC.destination);}catch(e){AC = null;}}
const SND = { // [種類, 周波数開始, 終了, 長さ, 音量]
  swing:[['n',2600,700,.1,.16]],heavy:[['n',1400,260,.2,.26]],hit:[['n',900,300,.06,.24],['triangle',190,90,.07,.25]],die:[['triangle',260,60,.18,.25],['n',700,200,.14,.14]],hurt:[['square',180,80,.13,.13]],pick:[['sine',760,1180,.08,.11]],dig:[['n',1500,500,.07,.26],['triangle',420,200,.06,.2]],
  build:[['triangle',150,80,.12,.4],['n',900,300,.09,.2]],click:[['triangle',520,430,.035,.12]],no:[['square',150,130,.1,.07]],done:[['triangle',523,523,.12,.17],['triangle',784,784,.24,.17,.12]],level:[['triangle',440,440,.1,.17],['triangle',587,587,.1,.17,.1],['triangle',880,880,.3,.17,.2]],
  bow:[['n',2200,900,.07,.18]],bolt:[['n',1700,500,.08,.13]],cannon:[['triangle',210,55,.24,.32],['n',500,120,.18,.18]],flame:[['n',700,420,.16,.06]],arc:[['sawtooth',900,240,.1,.06],['n',3200,1500,.08,.08]],laser:[['sawtooth',720,180,.22,.07]],slam:[['triangle',110,40,.22,.36]],boom:[['triangle',86,28,.5,.5],['n',340,70,.4,.3]],roar:[['sawtooth',92,50,.8,.15],['n',300,120,.7,.16]],
  break:[['n',800,120,.3,.32]],alarm:[['triangle',392,392,.22,.2],['triangle',311,311,.3,.2,.25]],dash:[['n',900,1800,.1,.09]],heal:[['sine',520,780,.25,.12]],drill:[['n',420,300,.09,.05]],press:[['triangle',96,62,.08,.09]]
};
let nbuf = null;
sfx = k => {if (!AC || !CFG.vol || document.body.classList.contains('title') && k !== 'click') return;const t = AC.currentTime;if (lastS[k] && t-lastS[k] < (k === 'flame' ? .15 : .05) || voices > 14) return;lastS[k] = t;
  if (!nbuf){nbuf = AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d = nbuf.getChannelData(0);for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;}
  for (const [ty,f0,f1,l,v,dl = 0] of SND[k] || []){const g = AC.createGain(), s = t+dl;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+l);let o;if (ty === 'n'){o = AC.createBufferSource();o.buffer = nbuf;o.loop = true;const f = AC.createBiquadFilter();f.type = 'bandpass';f.Q.value = .9;f.frequency.setValueAtTime(f0,s);f.frequency.exponentialRampToValueAtTime(f1,s+l);o.connect(f);f.connect(g);}else {o = AC.createOscillator();o.type = ty;o.frequency.setValueAtTime(f0,s);o.frequency.exponentialRampToValueAtTime(f1,s+l);o.connect(g);}g.connect(master);voices++;o.onended = () => voices--;o.start(s,ty === 'n' ? Math.random()*.4 : 0);o.stop(s+l+.02);}};
let humT = 0;function factoryHum(dt){humT -= dt;if (humT > 0 || !AC) return;let n = 0, p = 0;for (const m of cur().ms) if (m.run && onScr(m.x,m.y)){if (m.d.kind === 'mine') n++;if (m.d.kind === 'proc') p++;}humT = .42;if (n) sfx('drill');if (p && Math.random() < .6) sfx('press');}
