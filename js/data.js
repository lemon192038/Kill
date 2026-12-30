'use strict';
/* MAGIC INDUSTRY データ定義。価格・性能・レシピ・研究条件はこのファイルだけで調整できる。 */

/* ---------- アイテム ---------- */
// k: 見た目の種類, c: [明, 中, 暗], tag: 仕分け用タグ
const ITEMS = {
  blue:{n:'青魔石',p:10,k:'cry0',c:['#a9d6f5','#3f86c9','#1c4676'],tag:'魔石',d:'基本の魔力資源。売却・加工の起点になる。'},
  green:{n:'緑魔石',p:20,k:'cry1',c:['#bfe08a','#4f9145','#244f2c'],tag:'魔石',d:'層状の結晶。回復・自然系の技術に使う。'},
  red:{n:'赤魔石',p:25,k:'cry2',c:['#f0a184','#a83a2c','#561a18'],tag:'魔石',d:'芯に熱を持つ結晶。熱加工と発電に使う。'},
  ice:{n:'氷魔石',p:35,k:'cry3',c:['#f2fbff','#a9d3e2','#5e8ea3'],tag:'魔石',d:'ひび割れた透明結晶。冷却加工に使う。'},
  purple:{n:'紫魔石',p:100,k:'cry4',c:['#c9a0e6','#6f3f9c','#351a54'],tag:'魔石',d:'高密度の魔力資源。上位設備と研究に使う。'},
  gold:{n:'金魔石',p:500,k:'cry5',c:['#fbe9a6','#cf9f38','#7b5517'],tag:'魔石',d:'希少な金色の鉱物結晶。最終段階の素材。'},
  iron_ore:{n:'鉄鉱石',p:4,k:'ore',c:['#b9a79a','#7d6a60','#46393a'],tag:'鉱石',d:'鉄インゴットの原料。'},
  copper_ore:{n:'銅鉱石',p:5,k:'ore',c:['#dba07a','#a5633f','#54382f'],tag:'鉱石',d:'銅インゴットの原料。'},
  coal:{n:'石炭',p:3,k:'ore',c:['#6c6e72','#35373b','#17181b'],tag:'燃料',d:'蒸気発電機の燃料。鋼の製造にも使う。'},
  stone:{n:'石材',p:2,k:'ore',c:['#c4beb0','#8f897d','#55514a'],tag:'鉱石',d:'粉砕すると珪砂になる。'},
  mithril_ore:{n:'ミスリル鉱',p:40,k:'ore',c:['#cfe6e2','#6fa09c','#2f5251'],tag:'鉱石',d:'灼熱地帯で採れる軽くて強い鉱石。'},
  wood:{n:'木材',p:1,k:'log',c:['#c39a68','#8a6642','#523a26'],tag:'燃料',d:'木を伐ると得られる。燃料にもなる。'},
  iron_powder:{n:'鉄粉',p:4,k:'pow',c:['#b4aaa4','#80766f','#4d4643'],tag:'粉末',d:'鉄鉱石を粉砕したもの。歩留まりが良い。'},
  copper_powder:{n:'銅粉',p:5,k:'pow',c:['#e0a882','#b06f48','#6c4129'],tag:'粉末',d:'銅鉱石を粉砕したもの。'},
  sand:{n:'珪砂',p:5,k:'pow',c:['#efe3c4','#cdbb8f','#8d7e59'],tag:'粉末',d:'ガラスの原料。'},
  coal_powder:{n:'微粉炭',p:2,k:'pow',c:['#5c5e63','#303236','#17181a'],tag:'燃料',d:'石炭より効率良く燃える。'},
  blue_powder:{n:'青魔粉',p:6,k:'pow',c:['#a9d6f5','#4a8dca','#235184'],tag:'粉末',d:'青魔石の粉末。魔力結晶の原料。'},
  mithril_powder:{n:'ミスリル粉',p:30,k:'pow',c:['#d6ebe7','#86b3ae','#3c6260'],tag:'粉末',d:'ミスリル鉱を粉砕したもの。'},
  purple_powder:{n:'紫魔粉',p:56,k:'pow',c:['#c9a0e6','#7a49a8','#3d2060'],tag:'粉末',d:'紫魔石の粉末。触媒になる。'},
  iron:{n:'鉄インゴット',p:14,k:'ingot',c:['#c3c8cb','#878d92','#484d52'],tag:'金属',d:'設備の基礎素材。修理にも使う。'},
  copper:{n:'銅インゴット',p:17,k:'ingot',c:['#e0a07a','#b0714a','#6b412a'],tag:'金属',d:'導線や合金の素材。'},
  steel:{n:'鋼材',p:45,k:'ingot',c:['#aeb9c4','#657482','#333d48'],tag:'金属',d:'大型設備に必要な強い金属。'},
  bronze:{n:'強化銅',p:66,k:'ingot',c:['#d9b46f','#9d7436','#5a401c'],tag:'金属',d:'耐摩耗性の高い銅合金。'},
  mithril:{n:'ミスリル',p:110,k:'ingot',c:['#e6f5f2','#92c0ba','#46716d'],tag:'金属',d:'魔力をよく通す軽金属。'},
  heat_alloy:{n:'耐熱合金',p:215,k:'ingot',c:['#dc9a7c','#94503f','#4c2723'],tag:'金属',d:'溶岩にも耐える合金。'},
  magisteel:{n:'魔導鋼',p:255,k:'ingot',c:['#a9b6dc','#5a669c','#2c3358'],tag:'金属',d:'魔力結晶を溶かし込んだ鋼。'},
  glass:{n:'ガラス',p:16,k:'glass',c:['#eaf6f4','#a8c9c6','#5f8583'],tag:'部品',d:'計器やレンズの素材。'},
  gear:{n:'歯車',p:38,k:'gear',c:['#c6c2b8','#8d887c','#4c4941'],tag:'部品',d:'機械設備の基本部品。'},
  wire:{n:'導線',p:12,k:'wire',c:['#e5a983','#b46d43','#6c3f28'],tag:'部品',d:'電力と魔力の伝達に使う。'},
  circuit:{n:'魔導回路',p:200,k:'chip',c:['#a9c4a0','#4e6b52','#26382c'],tag:'部品',d:'上位設備の制御部品。'},
  lens:{n:'集光レンズ',p:108,k:'lens',c:['#f0fbff','#9cc6d6','#4c7688'],tag:'部品',d:'砲台や計測器に使う。'},
  mana_crystal:{n:'魔力結晶',p:90,k:'orb',c:['#d4ecfa','#5b9fd8','#214f86'],tag:'精製品',d:'青魔石を精製した高効率の魔力源。'},
  purified:{n:'高純度魔石',p:520,k:'orb',c:['#ecd8fa','#965fc6','#46236b'],tag:'精製品',d:'不純物を除いた紫魔石。'},
  green_ess:{n:'翠精',p:96,k:'orb',c:['#e2f5b8','#74a845','#35591f'],tag:'精製品',d:'緑魔石から抽出した生命力。'},
  heat_core:{n:'熱核',p:138,k:'core',c:['#f7bd83','#b9482b','#54201a'],tag:'精製品',d:'安定した熱を放つ炉心部品。'},
  cold_core:{n:'冷却核',p:190,k:'core',c:['#eefaff','#7fb6cf','#2f5d74'],tag:'精製品',d:'熱を吸収し続ける部品。'},
  dim_crystal:{n:'次元結晶',p:3500,k:'orb',c:['#f6f0da','#8a86b8','#2d2a50'],tag:'精製品',d:'空間を折りたたむ結晶。最終技術の要。'},
  gel:{n:'粘核',p:4,k:'gel',c:['#cfe6ee','#7fb2c6','#40707f'],tag:'魔物素材',d:'スライムの中心にある粘体。'},
  fang:{n:'獣牙',p:8,k:'fang',c:['#f3ead3','#cdbd97','#83744f'],tag:'魔物素材',d:'獣型の魔物の牙。解析できる。'},
  shell:{n:'甲殻',p:10,k:'shell',c:['#a9926c','#6d583a','#392d1e'],tag:'魔物素材',d:'硬い外殻。解析できる。'},
  mcore:{n:'魔核',p:45,k:'core',c:['#d5c2ec','#7a5a9f','#392650'],tag:'魔物素材',d:'強い魔物が持つ核。解析の好材料。'},
  relic:{n:'古代遺物',p:160,k:'relic',c:['#d9caa0','#97834f','#514527'],tag:'遺物',d:'遺跡の出土品。解析で多くの研究ポイントになる。'},
  blueprint:{n:'古代設計図',p:300,k:'paper',c:['#efe5c8','#c9b88c','#7c6d49'],tag:'遺物',d:'一部の研究に必要な設計図。遺跡の宝箱から見つかる。'},
  heart:{n:'森主の心核',p:0,k:'core',c:['#d6e79a','#5e7f34','#29401c'],tag:'遺物',d:'森の主を倒した証。霜嶺雪原への道を開く。'},
  frost_eye:{n:'氷帝の瞳',p:0,k:'core',c:['#f4fcff','#86bcd6','#294f6d'],tag:'遺物',d:'氷晶巨兵を倒した証。灼熱溶岩帯への道を開く。'},
  abyss_core:{n:'炉竜の炉心',p:0,k:'core',c:['#ffd58f','#c4502a','#431512'],tag:'遺物',d:'炉竜を倒した証。次元工学の研究に必要。'},
  potion:{n:'回復薬',p:42,k:'flask',c:['#f0b9a8','#b5473d','#5f201f'],tag:'道具',d:'HPを60回復する。',use:1},
  mpotion:{n:'魔力薬',p:36,k:'flask',c:['#b5d8f2','#3f7fbd','#1f4270'],tag:'道具',d:'魔力を60回復する。',use:1},
  kit:{n:'修理キット',p:60,k:'kit',c:['#d9cfb4','#a08d5f','#574a2e'],tag:'道具',d:'周囲の設備の耐久を50%回復する。',use:1}
};
const STONES = ['blue','green','red','ice','purple','gold'];
const FUEL = {coal:20,coal_powder:16,wood:8};
const MFUEL = {blue:8,green:12,red:26,purple:70};
/* ---------- 品質 ----------
   上質・極上は「元のID+1」「元のID+2」という別アイテムとして流れる。
   列挙されない形で ITEMS に登録するので、図鑑などの一覧には元の資源だけが出る。 */
const QUAL = [{n:'並',p:1,fuel:1},{n:'上質',p:1.5,fuel:1.25},{n:'極上',p:2.5,fuel:1.6}];
const QTAGS = ['魔石','鉱石','燃料','粉末','精製品','部品','金属','魔物素材'];
for (const id of Object.keys(ITEMS)) if (QTAGS.includes(ITEMS[id].tag)) for (const q of [1,2]) Object.defineProperty(ITEMS,id+'+'+q,{enumerable:false,value:{...ITEMS[id],n:QUAL[q].n+'の'+ITEMS[id].n,p:Math.round(ITEMS[id].p*QUAL[q].p*10)/10,base:id,q}});
const baseOf = id => ITEMS[id] && ITEMS[id].base || id, qOf = id => ITEMS[id] && ITEMS[id].q || 0;
const qid = (id,q) => q > 0 && ITEMS[id+'+'+q] ? id+'+'+q : id;
const ALL_IDS = Object.keys(ITEMS).flatMap(k => ITEMS[k+'+1'] ? [k,k+'+1',k+'+2'] : [k]);
const ANALYZE = {gel:1,fang:2,shell:3,mcore:12,relic:50};

/* ---------- レシピ 33種 ---------- */
const RECIPES = {};
const R = (id,n,m,i,o,t,res,rank=1)=>{RECIPES[id]={id,n,m,i,o,t,res,rank};};
R('c_iron','鉄鉱石の粉砕','crusher',{iron_ore:2},{iron_powder:3},3);
R('c_copper','銅鉱石の粉砕','crusher',{copper_ore:2},{copper_powder:3},3);
R('c_sand','珪砂づくり','crusher',{stone:2},{sand:1},3);
R('c_coal','微粉炭づくり','crusher',{coal:1},{coal_powder:2},2);
R('c_blue','青魔石の粉砕','crusher',{blue:1},{blue_powder:2},3);
R('c_mithril','ミスリル鉱の粉砕','crusher',{mithril_ore:2},{mithril_powder:3},5,null,2);
R('c_purple','紫魔石の粉砕','crusher',{purple:1},{purple_powder:2},5,null,2);
R('f_iron','鉄精錬','furnace',{iron_ore:2},{iron:1},4);
R('f_copper','銅精錬','furnace',{copper_ore:2},{copper:1},4);
R('f_ironp','鉄粉精錬','furnace',{iron_powder:2},{iron:1},3);
R('f_copperp','銅粉精錬','furnace',{copper_powder:2},{copper:1},3);
R('f_glass','ガラス溶融','furnace',{sand:2},{glass:1},4);
R('f_char','木炭焼成','furnace',{wood:2},{coal:1},4);
R('f_mana','魔石精製','furnace',{blue:5},{mana_crystal:1},8);
R('f_manap','魔粉精製','furnace',{blue_powder:8},{mana_crystal:1},7);
R('f_pure','高純度精製','furnace',{purple:3},{purified:1},15,null,2);
R('f_purep','触媒精製','furnace',{purple_powder:5},{purified:1},13,null,2);
R('f_mithril','ミスリル精錬','furnace',{mithril_ore:2},{mithril:1},8,null,2);
R('f_mithrilp','ミスリル粉精錬','furnace',{mithril_powder:2},{mithril:1},6,null,2);
R('a_gear','歯車成形','alloy',{iron:2},{gear:1},4);
R('a_wire','導線引き','alloy',{copper:1},{wire:2},3);
R('a_steel','鋼の製造','alloy',{iron:2,coal:1},{steel:1},6);
R('a_bronze','強化銅の製造','alloy',{copper:2,iron:1},{bronze:1},5);
R('a_heat','耐熱合金の製造','alloy',{steel:2,red:3},{heat_alloy:1},8,null,2);
R('a_magi','魔導鋼の製造','alloy',{steel:2,mana_crystal:1},{magisteel:1},8,'g4');
R('s_circuit','魔導回路の組立','synth',{wire:3,glass:1,mana_crystal:1},{circuit:1},10);
R('s_lens','レンズ研磨','synth',{glass:2,ice:1},{lens:1},8);
R('s_green','翠精の抽出','synth',{green:3},{green_ess:1},6);
R('s_heat','熱核の封入','synth',{red:3,iron:1},{heat_core:1},8);
R('s_cold','冷却核の封入','synth',{ice:3,copper:1},{cold_core:1},8);
R('s_dim','次元結晶の合成','synth',{purified:2,gold:2,circuit:1},{dim_crystal:1},30,'g7',2);
R('s_potion','回復薬の調合','synth',{green:1,gel:2},{potion:1},5);
R('s_mpotion','魔力薬の調合','synth',{blue:2,gel:1},{mpotion:1},5);
R('s_kit','修理キットの組立','synth',{iron:1,gear:1},{kit:1},6);

/* ---------- 設備 ---------- */
// s:サイズ kind:挙動 p:価格 mat:設置素材 e:電力/秒 mn:魔力/秒 hp:耐久 cap:内部容量
// ins: 入力面(1右 2背 3左) out:正面から搬出 res:必要研究 pr:配電優先度(0防衛 1採掘 2加工 3補助)
const CATS = [['mine','採掘・回収'],['belt','搬送'],['proc','加工'],['store','保管・売却'],['power','電力・魔力'],['war','防衛'],['lab','研究・転送'],['base','基礎']];
const M = {
  miner_s:{n:'小型採掘機',cat:'mine',kind:'mine',s:2,p:500,e:5,hp:200,cap:10,rate:.2,tier:1,out:1,pr:1,slots:2,d:'鉱脈の上に設置。5秒に1個採掘する。'},
  miner_m:{n:'中型採掘機',cat:'mine',kind:'mine',s:2,p:3000,mat:{iron:10},e:14,hp:400,cap:20,rate:.5,tier:2,out:1,pr:1,slots:2,res:'m2',d:'2秒に1個採掘。氷魔石・赤魔石にも対応。'},
  miner_l:{n:'大型採掘機',cat:'mine',kind:'mine',s:3,p:20000,mat:{steel:20,gear:10},e:40,hp:900,cap:40,rate:2,tier:3,out:1,pr:1,slots:3,res:'m5',d:'1秒に2個採掘。すべての鉱脈に対応。'},
  drone:{n:'回収ドローン',cat:'mine',kind:'drone',s:2,p:2000,mat:{iron:5},e:6,hp:200,cap:40,range:9,out:1,pr:3,slots:2,res:'m7',d:'範囲内のドロップを飛行して回収し、正面へ搬出する。'},
  vacuum:{n:'吸引装置',cat:'mine',kind:'vacuum',s:1,p:900,e:4,hp:120,cap:20,range:4,out:1,pr:3,slots:1,d:'近くのドロップを吸い寄せて正面へ搬出する。'},
  belt1:{n:'通常搬送路',cat:'belt',kind:'belt',s:1,p:10,e:.2,hp:60,sp:1,cap:4,d:'矢印の方向へ資源を運ぶ。給電レールを兼ね、隣接する設備と電力網をつなぐ。'},
  belt2:{n:'高速搬送路',cat:'belt',kind:'belt',s:1,p:40,e:.3,hp:90,sp:2,cap:6,res:'k3',d:'速度2倍。'},
  belt3:{n:'強化搬送路',cat:'belt',kind:'belt',s:1,p:120,e:.5,hp:200,sp:3,cap:10,res:'k6',d:'速度3倍。耐久も高い。'},
  belt4:{n:'魔導搬送路',cat:'belt',kind:'belt',s:1,p:400,e:.8,hp:240,sp:5,cap:16,res:'g5',d:'速度5倍。結晶導体で駆動する。'},
  belt5:{n:'次元搬送路',cat:'belt',kind:'belt',s:1,p:1500,e:1.5,hp:320,sp:10,cap:32,res:'g7',d:'速度10倍の最終搬送路。'},
  splitter:{n:'分配機',cat:'belt',kind:'split',s:1,p:100,e:.3,hp:100,sp:2,cap:4,res:'k2',d:'背面からの入力を正面・左・右へ分ける。均等・優先・空き優先を選べる。'},
  merger:{n:'合流機',cat:'belt',kind:'merge',s:1,p:100,e:.3,hp:100,sp:2,cap:4,res:'k2',d:'背面・左・右からの入力を公平にまとめ、正面へ送る。'},
  sorter:{n:'仕分け機',cat:'belt',kind:'sort',s:1,p:300,e:.4,hp:100,sp:2,cap:4,res:'k4',d:'資源の種類で行き先を分ける。未登録品は既定ルートへ。'},
  cross:{n:'交差機',cat:'belt',kind:'cross',s:1,p:80,e:.3,hp:100,sp:2,cap:4,res:'k2',d:'2本の搬送路を混ざらずに立体交差させる。'},
  crusher:{n:'粉砕機',cat:'proc',kind:'proc',s:2,p:1500,e:10,hp:300,cap:6,ins:[1,2,3],out:1,pr:2,slots:2,res:'k1',d:'鉱石や魔石を粉砕する。'},
  furnace:{n:'精錬炉',cat:'proc',kind:'proc',s:2,p:3000,e:15,hp:350,cap:6,ins:[1,2,3],out:1,pr:2,slots:2,res:'k1',d:'鉱石・魔石を精錬する。'},
  alloy:{n:'合金製造機',cat:'proc',kind:'proc',s:3,p:9000,mat:{iron:20,copper:10},e:25,hp:500,cap:8,ins:[1,2,3],out:1,pr:2,slots:3,res:'k5',d:'複数の金属から合金や部品を作る。'},
  synth:{n:'魔導合成機',cat:'proc',kind:'proc',s:3,p:16000,mat:{steel:10,gear:5},e:25,mn:4,hp:500,cap:8,ins:[1,2,3],out:1,pr:2,slots:3,res:'g4',d:'魔力を使って高度な部品を合成する。'},
  storage_s:{n:'小型倉庫',cat:'store',kind:'store',s:2,p:800,e:0,hp:350,cap:200,ins:[1,2,3],out:1,pr:3,slots:1,d:'200個まで保管。正面から搬出できる。'},
  storage_l:{n:'大型倉庫',cat:'store',kind:'store',s:3,p:4000,mat:{iron:10},e:0,hp:900,cap:2000,ins:[1,2,3],out:1,pr:3,slots:1,res:'e2',d:'2000個まで保管。'},
  depot:{n:'中央倉庫',cat:'store',kind:'depot',s:8,p:12000,mat:{iron:120,copper:60},hp:6000,cap:100000,pr:3,clear:1,res:'k1',d:'10万個入る巨大な倉庫。近くに立ち、手作業で出し入れする。搬送路や設備とはつながらず、中の資源は建築や研究に自動では使われない。建てる場所の木と岩は片づく。'},
  seller:{n:'売却装置',cat:'store',kind:'sell',s:2,p:1000,e:5,hp:250,cap:20,ins:[0,1,2,3],pr:3,slots:2,rate:2,res:'e1',d:'搬送路や隣接する倉庫から受け取り、設定に従って売却する。'},
  steam:{n:'蒸気発電機',cat:'power',kind:'gen',s:2,p:600,gen:40,fuel:FUEL,hp:250,cap:10,range:4,ins:[0,1,2,3],pr:3,slots:1,d:'石炭や木材で発電。周囲4マスへ直接給電する。'},
  managen:{n:'魔石発電機',cat:'power',kind:'gen',s:2,p:4500,mat:{copper:10},gen:120,fuel:MFUEL,hp:300,cap:10,range:5,ins:[0,1,2,3],pr:3,slots:1,res:'g2',d:'魔石で発電。赤魔石と紫魔石の効率が良い。'},
  tower:{n:'結晶発電塔',cat:'power',kind:'gen',s:3,p:30000,mat:{magisteel:6,circuit:4},gen:600,fuel:{mana_crystal:40,purified:200},hp:700,cap:10,range:8,ins:[0,1,2,3],pr:3,slots:2,res:'g6',d:'魔力結晶で大電力を生む。'},
  battery:{n:'蓄電器',cat:'power',kind:'batt',s:1,p:1200,mat:{copper:4},store:3000,hp:150,range:2,pr:3,res:'e4',d:'余った電力をためて不足時に放出する。'},
  relay:{n:'電力中継塔',cat:'power',kind:'relay',s:1,p:150,hp:120,range:7,pr:3,d:'範囲7マスの設備と中継塔を電力網につなぐ。'},
  manafurnace:{n:'魔力炉',cat:'power',kind:'mgen',s:2,p:6000,mat:{iron:20,copper:10},gen:20,fuel:{blue:5,green:7,purple:30,mana_crystal:60},hp:350,cap:10,range:6,ins:[0,1,2,3],pr:3,slots:1,res:'g1',d:'魔石から魔力を作り、周囲6マスへ供給する。'},
  manarelay:{n:'魔力中継装置',cat:'power',kind:'mrelay',s:1,p:400,mat:{copper:2},hp:120,range:7,pr:3,res:'g1',d:'範囲7マスへ魔力網を延ばす。'},
  ballista:{n:'自動弩砲',cat:'war',kind:'turret',s:1,p:800,e:8,hp:300,range:6,dmg:9,cd:.7,pr:0,slots:2,shot:'bolt',d:'安価な単体連射の砲台。'},
  cannon:{n:'魔導砲',cat:'war',kind:'turret',s:2,p:5000,mat:{iron:10,mana_crystal:2},e:20,mn:5,hp:500,range:8.5,dmg:60,cd:1.8,aoe:1.1,pr:0,slots:2,shot:'mana',res:'g3',d:'中距離・高威力。電力と魔力を使う。'},
  flame:{n:'火炎放射器',cat:'war',kind:'turret',s:1,p:3500,mat:{iron:10,red:5},e:14,hp:450,range:3.4,dmg:7,cd:.15,pr:0,slots:2,shot:'flame',el:'fire',res:'c3',d:'近距離の範囲攻撃。群れに強い。'},
  tesla:{n:'雷撃装置',cat:'war',kind:'turret',s:2,p:9000,mat:{bronze:6,wire:10},e:35,hp:500,range:6.5,dmg:38,cd:1.2,chain:4,pr:0,slots:2,shot:'arc',el:'bolt',res:'c4',d:'最大5体へ連鎖する電撃。'},
  laser:{n:'魔導レーザー',cat:'war',kind:'turret',s:2,p:24000,mat:{magisteel:6,lens:4},e:50,mn:10,hp:600,range:11,dmg:130,cd:2,pr:0,slots:3,shot:'laser',res:'c8',d:'直線を貫通する。射線が必要。'},
  golem:{n:'自律ゴーレム',cat:'war',kind:'golem',s:2,p:12000,mat:{steel:10,mcore:3},e:25,hp:600,range:12,dmg:45,cd:1,pr:0,slots:2,res:'c7',d:'基地からゴーレムが出撃し、敵を追跡して戦う。'},
  fence:{n:'木の柵',cat:'war',kind:'wall',low:1,s:1,p:20,mat:{},hp:250,pr:0,d:'人も魔物も通れない柵。弾は通り抜ける。安いが壊れやすい。'},
  fence2:{n:'鉄の柵',cat:'war',kind:'wall',low:1,s:1,p:90,mat:{iron:1},hp:1100,pr:0,res:'k1',d:'人も魔物も通れない丈夫な柵。弾は通り抜ける。'},
  gate:{n:'木の門',cat:'war',kind:'wall',gate:1,low:1,s:1,p:80,mat:{},hp:300,pr:0,d:'自分だけが通れる門。近づくと開き、魔物は通れない。弾は通り抜ける。柵や壁の上に置くと差し替わる。'},
  gate2:{n:'鋼の門',cat:'war',kind:'wall',gate:1,s:1,p:600,mat:{steel:2},hp:3500,pr:0,res:'k5',d:'自分だけが通れる頑丈な門。近づくと開き、魔物も敵の弾も通さない。柵や壁の上に置くと差し替わる。'},
  wall:{n:'防壁',cat:'war',kind:'wall',s:1,p:60,mat:{},hp:800,pr:0,d:'人も魔物も通れない石の壁。敵の弾も防ぐ。'},
  wall2:{n:'鋼の防壁',cat:'war',kind:'wall',s:1,p:400,mat:{steel:1},hp:4000,pr:0,res:'k5',d:'人も魔物も通れない分厚い壁。敵の弾も防ぐ。'},
  barrier:{n:'バリア発生器',cat:'war',kind:'barrier',s:2,p:8000,mat:{steel:5,green_ess:3},e:20,mn:3,hp:400,range:5.5,shield:900,pr:0,slots:2,res:'c6',d:'範囲内の設備が受ける損傷を肩代わりする。'},
  repair:{n:'修理装置',cat:'war',kind:'repair',s:1,p:2500,mat:{iron:10},e:8,hp:250,cap:10,range:6,ins:[1,2,3,0],pr:0,slots:2,res:'c2',d:'鉄インゴットを使って範囲内の設備を直す。'},
  sensor:{n:'感知装置',cat:'war',kind:'sensor',s:1,p:700,e:3,hp:150,range:8,pr:0,res:'c2',d:'範囲内の砲台の射程を20%延ばし、襲撃を早く知らせる。'},
  lab:{n:'研究所',cat:'lab',kind:'lab',s:3,p:1200,e:12,hp:400,rate:.25,pr:3,slots:2,d:'電力で研究ポイントを生み、研究を速める。'},
  analyzer:{n:'解析装置',cat:'lab',kind:'analyze',s:2,p:5000,mat:{glass:5,copper:10},e:10,hp:300,cap:20,ins:[1,2,3],pr:3,slots:2,res:'e5',d:'魔物素材や古代遺物を研究ポイントに変える。'},
  transfer:{n:'転送装置',cat:'lab',kind:'transfer',s:2,p:15000,mat:{circuit:2,magisteel:4},e:30,hp:400,cap:20,rate:1,ins:[1,2,3],out:1,pr:3,slots:2,res:'e6',d:'同じチャンネルの受信側へ、エリアを越えて毎秒1個送る。'},
  dimgate:{n:'次元転送装置',cat:'lab',kind:'transfer',s:3,p:80000,mat:{dim_crystal:2,circuit:6},e:90,hp:900,cap:200,rate:12,ins:[1,2,3],out:1,pr:3,slots:3,res:'g8',d:'毎秒12個を送る最終転送装置。'},
  f_water:{n:'水上基礎',cat:'base',kind:'found',s:1,p:120,on:3,res:'k7',d:'水場に敷く足場。歩行と設置ができる。'},
  f_heat:{n:'耐熱基礎',cat:'base',kind:'found',s:1,p:500,mat:{},on:4,res:'k8',d:'溶岩に敷く足場。歩行と設置ができる。'}
};
const BELT_BASE = 1.6; // 通常搬送路の速度(マス/秒)
const BELTISH = {belt:1,split:1,merge:1,sort:1,cross:1};
const ROCK_OK = {depot:1,mine:1,belt:1,split:1,merge:1,sort:1,cross:1,turret:1,wall:1,relay:1,mrelay:1,gen:1,sensor:1,repair:1};
const PRI_N = ['防衛','採掘','加工','補助'];
const ST_N = {idle:'待機中',working:'稼働中',output_blocked:'出力待ち',input_missing:'資源不足',power_missing:'電力不足',mana_missing:'魔力不足',broken:'故障',disabled:'停止中'};
const MAX_LV = 5;

/* ---------- 改造パーツ ---------- */
const PARTS = {
  speed:{n:'高速駆動部',d:'処理・採掘・攻撃の速度 +25%',p:1500,mat:{gear:2},cat:['mine','proc','sell','turret','golem','lab','analyze','transfer','repair']},
  eco:{n:'省電力制御',d:'消費電力・魔力 -30%',p:1200,mat:{wire:4},cat:['mine','proc','sell','turret','golem','lab','analyze','transfer','repair','barrier','drone','vacuum']},
  cap:{n:'拡張容器',d:'内部容量 +100%',p:1000,mat:{iron:8},cat:['mine','proc','store','sell','gen','mgen','drone','vacuum','analyze','transfer']},
  dura:{n:'補強装甲',d:'最大耐久 +60%',p:900,mat:{iron:10},cat:['mine','proc','store','sell','gen','mgen','turret','golem','lab','analyze','transfer','barrier','repair','drone','vacuum']},
  range:{n:'延長照準器',d:'射程・作業範囲 +20%',p:2200,mat:{glass:3},cat:['turret','golem','drone','vacuum','repair','barrier']},
  fine:{n:'精密機構',d:'上質・極上ができる確率 +20%',p:2500,mat:{gear:3},cat:['mine','proc']},
  splash:{n:'炸裂機構',d:'攻撃が範囲攻撃になる',p:4000,mat:{heat_core:1},cat:['turret']}
};

/* ---------- 研究 40項目 ---------- */
const LINES = [['m','採掘技術'],['k','機械技術'],['g','魔導技術'],['c','戦闘技術'],['e','経営技術']];
const RESEARCH = {};
const Q = (id,n,p,rp,it,pre,t,d,eff)=>{RESEARCH[id]={id,n,p,rp,it:it||{},pre:pre||[],t,d,eff:eff||{}};};
Q('m1','採掘効率 I',300,5,null,[],10,'すべての採掘速度 +15%。',{mine:.15});
Q('m2','中型採掘機',1200,25,{iron_ore:20},['m1'],25,'中型採掘機を解放。氷・赤魔石の鉱脈に対応する。');
Q('m3','鉱脈探索',1500,30,{blue:15},['m1'],25,'未踏の場所にある鉱脈を地図に表示する。',{reveal:1});
Q('m4','採掘効率 II',4000,70,{gear:5},['m2'],40,'採掘速度 +20%。',{mine:.2});
Q('m5','大型採掘機',12000,160,{steel:10,gear:5},['m4'],70,'大型採掘機を解放。紫・金魔石とミスリルに対応する。');
Q('m6','精密採掘',9000,120,{bronze:6},['m4'],50,'採掘機と手掘りで、上質・極上が出る確率 +8%。',{fine:.08});
Q('m7','回収ドローン',2500,45,{fang:5,copper:5},['m1'],30,'回収ドローンを解放。');
Q('m8','深層採掘術',40000,420,{magisteel:10,blueprint:1},['m5','m6'],110,'採掘速度 +30%。',{mine:.3});
Q('k1','粉砕と精錬',800,15,{iron_ore:10},[],15,'粉砕機と精錬炉を解放。');
Q('k2','物流制御',900,20,{iron_ore:10},[],15,'分配機・合流機・交差機を解放。');
Q('k3','高速搬送路',2000,40,{iron:15},['k2'],25,'高速搬送路を解放。');
Q('k4','条件仕分け',2500,50,{copper:10,iron:10},['k2'],30,'仕分け機を解放。');
Q('k5','合金製造',5000,80,{iron:25,copper:15},['k1'],45,'合金製造機と改造パーツを解放。',{parts:1});
Q('k6','強化搬送路',9000,130,{steel:15,gear:8},['k3','k5'],55,'強化搬送路を解放。');
Q('k7','水上基礎',3000,50,{stone:40,iron:10},['k1'],30,'水場に設置できる水上基礎を解放。');
Q('k8','耐熱工学',15000,200,{heat_alloy:4},['k5','k7'],70,'溶岩に設置できる耐熱基礎を解放。');
Q('g1','魔力炉',3500,50,{mana_crystal:3},['k1'],35,'魔力炉と魔力中継装置を解放。');
Q('g2','魔石発電',4000,60,{mana_crystal:3,copper:10},['k1'],35,'魔石発電機を解放。');
Q('g3','魔導砲',6000,90,{mana_crystal:5,mcore:1},['g1'],45,'魔導砲を解放。');
Q('g4','魔導合成',10000,140,{steel:10,mana_crystal:5},['g1','k5'],60,'魔導合成機と魔導鋼の製造を解放。');
Q('g5','魔導搬送路',18000,240,{circuit:4,magisteel:4},['g4','k6'],75,'魔導搬送路を解放。');
Q('g6','結晶発電塔',28000,320,{circuit:6,magisteel:6},['g2','g4'],90,'結晶発電塔を解放。');
Q('g7','次元工学',90000,800,{purified:4,gold:4,abyss_core:1},['g5','g6'],150,'次元搬送路と次元結晶の合成を解放。');
Q('g8','次元転送',150000,1200,{dim_crystal:2,blueprint:2},['g7','e6'],180,'次元転送装置を解放。');
Q('c1','武具鍛造 I',600,10,{gel:5},[],12,'鋼の武具を解放し、攻撃力 +10%。',{atk:.1});
Q('c2','設備整備',2000,35,{iron:10},['c1'],25,'修理装置と感知装置を解放。');
Q('c3','火炎放射器',6000,90,{shell:8,red:3},['c2'],45,'火炎放射器を解放。');
Q('c4','雷撃装置',11000,150,{bronze:8,mcore:2},['c2','k5'],60,'雷撃装置を解放。');
Q('c5','魔導武装',7000,100,{mana_crystal:4,mcore:2},['c1'],45,'魔導武器を解放し、攻撃力 +15%。',{atk:.15});
Q('c6','バリア技術',12000,160,{green_ess:3,mcore:3},['c2','g1'],60,'バリア発生器を解放。');
Q('c7','戦闘ゴーレム',16000,220,{steel:15,mcore:5,blueprint:1},['c4','g4'],80,'自律ゴーレムを解放。');
Q('c8','魔導レーザー',35000,420,{lens:4,magisteel:8},['c7','c5'],110,'魔導レーザーと最上位武器を解放し、砲台威力 +20%。',{tdmg:.2,atk:.15});
Q('e1','自動売却',600,10,{blue:10},[],12,'売却装置を解放。');
Q('e2','大型倉庫',2500,40,{iron:15},['e1'],25,'大型倉庫を解放。');
Q('e3','携行拡張',1500,25,{fang:4},[],20,'持ち運べる数 +200。',{bag:200});
Q('e4','蓄電設備',2500,40,{copper:15},['e1'],25,'蓄電器を解放。');
Q('e5','解析装置',5000,60,{glass:5,shell:5},['e1','k1'],40,'解析装置を解放。');
Q('e6','転送装置',30000,300,{circuit:4,frost_eye:1},['e2','g4'],90,'転送装置を解放。');
Q('e7','稼働最適化',20000,260,{circuit:4,gear:10},['e2','k5'],75,'加工速度 +15%。レシピの自動切替が使える。',{proc:.15,auto:1});
Q('e8','交易網',12000,160,{relic:1,bronze:5},['e2'],60,'売却価格 +10%。',{sell:.1});

/* ---------- 武器 12種・防具 ---------- */
// arc:扇角 r:射程 w:予備動作 cd:間隔 k:モデル
const WEAPONS = {
  sword:{n:'鉄の片手剣',k:'sword',dmg:12,cd:.38,w:.07,r:1.7,arc:1.9,p:0,d:'扱いやすい基本の剣。'},
  dual:{n:'狩人の双剣',k:'dual',dmg:9,cd:.22,w:.04,r:1.45,arc:1.7,p:700,mat:{fang:4},d:'手数で攻める二本の短剣。'},
  spear:{n:'鉄の長槍',k:'spear',dmg:19,cd:.52,w:.1,r:2.6,arc:.6,p:900,mat:{iron:5},res:'c1',d:'細く長い突き。'},
  great:{n:'鋼の大剣',k:'great',dmg:38,cd:.85,w:.2,r:2.2,arc:2.6,kb:1,p:2200,mat:{iron:15},res:'c1',d:'重い一撃で敵を押し返す。'},
  bow:{n:'狩猟弓',k:'bow',dmg:17,cd:.55,w:.14,r:9,shot:'arrow',sp:15,p:1000,mat:{wood:10,fang:3},d:'離れて戦える弓。'},
  fsword:{n:'炎刃の剣',k:'sword',dmg:30,cd:.38,w:.07,r:1.8,arc:2,el:'fire',p:9000,mat:{steel:6,red:10},res:'c5',d:'斬った相手を燃やす。'},
  staff:{n:'魔晶の杖',k:'staff',dmg:34,cd:.6,w:.14,r:8,shot:'orb',sp:9,aoe:1.2,mp:3,p:6000,mat:{mana_crystal:4},res:'c5',d:'着弾で弾ける魔弾。魔力を使う。'},
  gun:{n:'魔導銃',k:'gun',dmg:16,cd:.16,w:.02,r:8,shot:'mbolt',sp:18,mp:1,p:14000,mat:{steel:8,mana_crystal:6},res:'c5',d:'連射できる魔導火器。魔力を使う。'},
  igreat:{n:'霜砕の大剣',k:'great',dmg:82,cd:.85,w:.2,r:2.4,arc:2.7,el:'ice',kb:1,p:20000,mat:{magisteel:4,ice:20},res:'c5',d:'斬った相手の動きを鈍らせる。'},
  ddual:{n:'雷牙の双剣',k:'dual',dmg:34,cd:.2,w:.03,r:1.6,arc:1.8,el:'bolt',p:32000,mat:{magisteel:6,mcore:8},res:'c5',d:'近くの敵へ雷が走る。'},
  deploy:{n:'設置型魔導砲',k:'case',dmg:40,cd:4,w:.25,r:7,deploy:1,mp:20,p:45000,mat:{circuit:4,magisteel:6},res:'c8',d:'足元に20秒間戦う小型砲を置く。'},
  mspear:{n:'炉竜の長槍',k:'spear',dmg:120,cd:.48,w:.08,r:3.1,arc:.8,el:'fire',p:90000,mat:{mithril:12,heat_core:6},res:'c8',d:'最高峰の一振り。'}
};
const GEAR = {
  a0:{n:'旅人の外套',sl:'armor',p:0,eff:{def:2},d:'防御 +2'},
  a1:{n:'採掘士の作業着',sl:'armor',p:800,mat:{shell:3},eff:{def:5,dig:.5,mine:.05},d:'防御 +5、手掘り +50%、採掘機 +5%'},
  a2:{n:'鋼の胸当て',sl:'armor',p:3500,mat:{iron:20},res:'c1',eff:{def:16,hp:40},d:'防御 +16、最大HP +40'},
  a3:{n:'技師の耐熱服',sl:'armor',p:12000,mat:{heat_alloy:3},res:'c5',eff:{def:20,rep:1,proc:.08},d:'防御 +20、修理費半減、加工 +8%'},
  a4:{n:'魔導鋼の鎧',sl:'armor',p:40000,mat:{magisteel:12},res:'c8',eff:{def:45,hp:120},d:'防御 +45、最大HP +120'},
  c1:{n:'磁鉄の護符',sl:'charm',p:900,mat:{iron:4},eff:{pick:2,bag:50},d:'回収範囲 +2、携行 +50'},
  c2:{n:'商人の印章',sl:'charm',p:6000,mat:{bronze:4},res:'e2',eff:{sell:.05},d:'売却価格 +5%'},
  c3:{n:'狩猟の首飾り',sl:'charm',p:5000,mat:{mcore:3},res:'c1',eff:{drop:.35,atk:.05},d:'ドロップ率 +35%、攻撃 +5%'},
  c4:{n:'魔晶の指輪',sl:'charm',p:9000,mat:{mana_crystal:8},res:'c5',eff:{mp:60,mreg:3},d:'最大魔力 +60、魔力回復 +3/秒'}
};
const STATS = {atk:['攻撃力','+4%'],def:['防御力','+3'],hp:['最大HP','+12'],spd:['移動速度','+2%'],dig:['採掘速度','+15%'],pick:['回収範囲','+0.4マス'],mp:['魔力容量','+10'],mreg:['魔力回復','+0.5/秒']};
const SKILLS = [
  {id:'spin',n:'旋風斬',mp:15,cd:6,lv:1,key:'Q',d:'周囲の敵をまとめて斬る。'},
  {id:'volley',n:'魔弾連射',mp:25,cd:9,lv:3,key:'F',d:'敵を追う魔弾を6発放つ。'},
  {id:'mend',n:'修復の波動',mp:40,cd:20,lv:5,key:'C',d:'自分と周囲の設備を回復する。'}
];

/* ---------- モンスター 15種 + ボス3種 ---------- */
// ai: normal ranged charge breaker swarm boss
const MOBS = {
  slime_b:{n:'青スライム',f:'slime',c:['#9fd0ea','#4b8fc0','#274f78'],r:.42,hp:22,atk:6,sp:1.5,ai:'normal',xp:6,a:0,dr:[['blue',1,1,2],['gel',.5,1,1]]},
  beetle_s:{n:'群甲虫',f:'beetle',c:['#a78f5a','#665634','#33291a'],r:.28,hp:12,atk:4,sp:2.7,ai:'swarm',xp:3,a:0,dr:[['blue',.5,1,1],['shell',.3,1,1]]},
  thorn:{n:'棘花',f:'plant',c:['#b9ce73','#5f8a3f','#2d4a27'],r:.42,hp:28,atk:8,sp:.7,ai:'ranged',xp:8,a:0,dr:[['green',.9,1,2]]},
  wolf:{n:'草牙狼',f:'beast',c:['#b5a486','#7d6b50','#453a2c'],r:.45,hp:46,atk:12,sp:2.4,ai:'charge',xp:12,a:0,dr:[['green',.6,1,2],['fang',.6,1,2]]},
  mole:{n:'鉄喰い土竜',f:'mole',c:['#a08c80','#665650','#352c2b'],r:.5,hp:75,atk:15,sp:1.4,ai:'breaker',xp:16,a:0,dr:[['blue',1,2,4],['shell',.5,1,1],['mcore',.1,1,1]]},
  slime_i:{n:'氷スライム',f:'slime',c:['#eefaff','#a8d2e0','#5b8799'],r:.46,hp:110,atk:18,sp:1.5,ai:'normal',el:'ice',xp:22,a:1,dr:[['ice',.9,1,2],['gel',.6,1,2]]},
  mote:{n:'氷晶虫',f:'wisp',c:['#f4fcff','#9cc8db','#4f7d94'],r:.28,hp:55,atk:12,sp:3,ai:'swarm',el:'ice',xp:12,a:1,dr:[['ice',.4,1,1],['shell',.3,1,1]]},
  archer:{n:'霜の呪術師',f:'caster',c:['#cfdbe3','#6f8798','#34444f'],r:.42,hp:130,atk:24,sp:1.5,ai:'ranged',el:'ice',xp:30,a:1,dr:[['ice',.8,1,2],['mcore',.2,1,1]]},
  wolf_i:{n:'霜牙狼',f:'beast',c:['#e9f0f3','#a3b4be','#5a6b77'],r:.5,hp:190,atk:30,sp:2.7,ai:'charge',el:'ice',xp:38,a:1,dr:[['fang',.8,1,3],['ice',.7,1,2]]},
  golem_i:{n:'氷岩ゴーレム',f:'golem',c:['#d4e3ea','#8299a6','#435662'],r:.62,hp:380,atk:40,sp:1.1,ai:'breaker',el:'ice',xp:60,a:1,dr:[['ice',1,2,4],['purple',.3,1,1],['mcore',.35,1,1]]},
  slime_r:{n:'溶岩スライム',f:'slime',c:['#f3a873','#8c3c2b','#3a1a18'],r:.5,hp:420,atk:42,sp:1.7,ai:'normal',el:'fire',xp:70,a:2,dr:[['red',1,2,3],['gel',.6,1,2]]},
  bat:{n:'灰羽虫',f:'wisp',c:['#e2b48e','#7b5a4c','#38292a'],r:.32,hp:190,atk:28,sp:3.4,ai:'swarm',el:'fire',xp:34,a:2,dr:[['red',.6,1,2],['shell',.4,1,1]]},
  imp:{n:'火口花',f:'plant',c:['#e89a5c','#8f3f31','#431f22'],r:.5,hp:460,atk:52,sp:.8,ai:'ranged',el:'fire',xp:85,a:2,dr:[['red',1,2,4],['purple',.4,1,1]]},
  horn:{n:'炎角獣',f:'beast',c:['#a5675a','#5c3936','#2b1c1f'],r:.62,hp:700,atk:68,sp:2.8,ai:'charge',el:'fire',xp:120,a:2,dr:[['fang',1,2,4],['purple',.6,1,2],['mcore',.4,1,1]]},
  golem_r:{n:'溶鉄ゴーレム',f:'golem',c:['#7e706c','#4b4242','#231e20'],r:.72,hp:1300,atk:85,sp:1.1,ai:'breaker',el:'fire',xp:180,a:2,dr:[['red',1,3,6],['purple',.8,1,2],['gold',.2,1,1],['mcore',.6,1,2]]},
  boss1:{n:'森の主',f:'boss1',c:['#a8b36c','#66723f','#353f27'],r:1.3,hp:1500,atk:24,sp:1.5,ai:'boss',xp:300,a:0,sum:'beetle_s',dr:[['heart',1,1,1],['green',1,15,20],['mcore',1,4,5],['blueprint',1,1,1]]},
  boss2:{n:'氷晶巨兵',f:'boss2',c:['#dcebf1','#86a4b3','#3d5866'],r:1.5,hp:8000,atk:52,sp:1.3,ai:'boss',el:'ice',xp:1200,a:1,sum:'mote',dr:[['frost_eye',1,1,1],['ice',1,20,30],['purple',1,6,9],['mcore',1,8,10],['blueprint',1,1,1]]},
  boss3:{n:'炉竜',f:'boss3',c:['#c0654a','#6a3432','#2c181c'],r:1.7,hp:32000,atk:95,sp:1.6,ai:'boss',el:'fire',xp:6000,a:2,sum:'bat',dr:[['abyss_core',1,1,1],['gold',1,10,14],['purple',1,15,20],['mcore',1,15,18],['blueprint',1,2,2]]}
};
const AI_N = {normal:'通常型',ranged:'遠距離型',charge:'突撃型',breaker:'破壊型',swarm:'群体型',boss:'ボス型'};

/* ---------- エリア ---------- */
const AREAS = [
  {n:'翠風平原',key:null,boss:'boss1',veins:['blue','iron_ore','coal','copper_ore','stone','green'],near:['blue','iron_ore','coal','copper_ore'],d:'開拓の始まりの地。青・緑魔石と基本鉱石が採れる。'},
  {n:'霜嶺雪原',key:'heart',boss:'boss2',veins:['ice','iron_ore','coal','copper_ore','blue','purple','stone'],near:['ice','iron_ore','coal'],d:'凍てつく高地。氷魔石が豊富で、紫魔石もわずかに眠る。'},
  {n:'灼熱溶岩帯',key:'frost_eye',boss:'boss3',veins:['red','mithril_ore','purple','coal','gold','iron_ore'],near:['red','coal','mithril_ore'],d:'溶岩が流れる火山帯。赤・紫・金魔石とミスリルの産地。'}
];

/* ---------- 風土 ----------
   0〜2 は最初の3エリア。3 以降は追加マップ用で、専用の魔物5種とボスを持つ。c は魔物の色 [明,中,暗] */
const BIOMES = [
  {n:'平原',boss:['大樹の守り手','boss1',['#b7c98a','#5d7a4c','#2c3d28']]},
  {n:'雪原',boss:['白銀の巨像','boss2',['#f1f7fa','#a8bccb','#52687a'],'ice']},
  {n:'火山',lava:1,boss:['灼岩竜','boss3',['#e0a04a','#7d4a2c','#2e1a14'],'fire']},
  {n:'砂漠',tn:'サボテン',boss:['砂海竜','boss3',['#e6cf97','#b08a4e','#5a4224']],st:'red',c:[['#efd9a2','#c69a57','#775429'],['#d9b36c','#96703a','#4c3519'],['#a9c27a','#5e8250','#2c4229'],['#dcc08c','#a37c4c','#553d23'],['#cdb48a','#8b7049','#46361f']],m:['砂スライム','砂甲虫','棘さぼてん','砂丘狼','砂岩ゴーレム']},
  {n:'湿地',boss:['沼の古獣','boss1',['#9fb37a','#4d6a52','#22342c']],st:'green',c:[['#b9cf86','#66894a','#30452a'],['#a9c4a0','#5f7f68','#2b3f36'],['#c79bc0','#7b4f80','#392440'],['#8fa085','#556a55','#28352c'],['#8c8a6a','#5c5c42','#2c2d20']],m:['泥スライム','沼羽虫','毒花','沼狼','泥土竜']},
  {n:'花園',boss:['花冠の王獣','boss1',['#f2c9d4','#b87590','#5a3247']],st:'purple',c:[['#f7d3de','#d68aa6','#83425e'],['#f5e0ea','#c79ab8','#6b4a66'],['#f3b6c8','#8aa05c','#43552e'],['#e8cfc4','#b08478','#5b3d3b'],['#d9c2c8','#9a7986','#4c3844']],m:['花蜜スライム','花びら虫','舞い桜','花角狼','桜岩ゴーレム']},
  {n:'水晶洞',tn:'水晶',boss:['晶殻巨兵','boss2',['#dcc7f5','#8463b8','#3b2766']],st:'purple',c:[['#d9c4f5','#8f6cc4','#472f73'],['#cfe6f7','#7fa2cf','#3a5080'],['#e0d0f2','#76629a','#36294f'],['#bdb2d6','#6f6390','#352e4a'],['#cbb9ea','#7a62a8','#392a57']],m:['晶スライム','晶光虫','晶術師','晶牙狼','水晶ゴーレム']},
  {n:'海岸',tn:'ヤシ',boss:['潮鳴りの竜','boss3',['#9adbd3','#3d7f8c','#17394a']],st:'ice',c:[['#a8e4dd','#4a9ea6','#1f5661'],['#f0c3a0','#c47656','#6b3626'],['#f2a9a0','#c25f6b','#642c3a'],['#b5cbd1','#6d8b97','#334751'],['#d8d2bd','#979179','#4b483a']],m:['潮スライム','磯甲虫','珊瑚花','浜狼','貝岩ゴーレム']},
  {n:'紅葉',boss:['錦の大狼主','boss1',['#e8b25c','#a8502c','#4c2217']],st:'red',c:[['#f0c070','#c4693a','#6d2f1c'],['#e0a35a','#96562c','#482615'],['#f0d070','#b0702c','#573417'],['#d59a68','#8f4f35','#46251b'],['#a98a70','#6b5040','#33261f']],m:['枯葉スライム','紅葉甲虫','毒鬼灯','紅牙狼','落葉土竜']},
  {n:'茸の森',tn:'巨大茸',boss:['菌糸の巨人','boss2',['#d8f0dc','#4f8f8a','#1f3f4c']],st:'green',c:[['#a6ecd2','#3f9a92','#1c4a50'],['#e2f2c8','#8bb58a','#3b5a4c'],['#f0b49c','#b0507a','#4e2242'],['#9ab8b8','#547878','#263c40'],['#b9a898','#75655f','#38302f']],m:['胞子スライム','光胞虫','茸花','苔狼','菌岩ゴーレム']},
  {n:'廃都',tn:'廃材',boss:['廃機の番人','boss2',['#d6a066','#77706c','#2f2c2e']],st:'red',c:[['#c9b48c','#86725a','#40352a'],['#d0a070','#7c6a60','#36302e'],['#b8c0c4','#6f6a66','#33302f'],['#b9a898','#7a5f50','#392b26'],['#c98a5c','#7c5a48','#382924']],m:['油スライム','鉄屑虫','錆の術師','鉄爪狼','廃材ゴーレム']}
];
// 追加の魔物: 最初の平原の魔物を基準にし、強さはマップの危険度 P で決まる。'*' はその土地の魔石
const MOB_SLOT = ['slime_b','beetle_s','thorn','wolf','mole'], MOB_DR = [[['*',.9,1,2],['gel',.5,1,1]],[['*',.4,1,1],['shell',.3,1,1]],[['*',.9,1,2],['mcore',.06,1,1]],[['*',.6,1,2],['fang',.6,1,2]],[['*',1,2,4],['shell',.5,1,1],['mcore',.15,1,1]]];
const MOB_F = {3:['slime','beetle','plant','beast','golem'],4:['slime','wisp','plant','beast','mole'],5:['slime','wisp','plant','beast','golem'],6:['slime','wisp','caster','beast','golem'],7:['slime','beetle','plant','beast','golem'],8:['slime','beetle','plant','beast','mole'],9:['slime','wisp','plant','beast','golem'],10:['slime','beetle','caster','beast','golem']};
BIOMES.forEach((B,b) => {
  if (B.m) B.m.forEach((n,k) => {MOBS[`b${b}_${k}`] = {...MOBS[MOB_SLOT[k]],n,f:MOB_F[b][k],c:B.c[k],r:MOB_F[b][k] === 'golem' ? .58 : MOBS[MOB_SLOT[k]].r,a:-1,b,dr:MOB_DR[k]};});
  const [n,f,c,el] = B.boss;MOBS['bb'+b] = {n,f,c,el,r:MOBS[f].r,hp:1500,atk:24,sp:MOBS[f].sp,ai:'boss',xp:300,a:-1,b,sum:B.m ? `b${b}_1` : ['beetle_s','mote','bat'][b],dr:[['*',1,20,30],['mcore',1,5,8],['relic',1,1,2],['blueprint',1,1,1]]};
});

/* ---------- 追加マップ 30枚 ----------
   g: 段階(1つ前のボスを倒すと開拓できる) P: 危険度(1=平原 5=雪原 19=溶岩帯) cost: 開拓費 lay: 地形の型 st: 特産の魔石 near: 拠点のそばの鉱脈 */
const LAYOUT = {
  plain:{liq:.33,rock:.6,tf:.55,th:.3},open:{liq:.28,rock:.64,tf:.66,th:.22},dense:{liq:.32,rock:.62,tf:.44,th:.4},rocky:{liq:.3,rock:.5,tf:.6,th:.25},
  lakes:{liq:.42,rock:.62,tf:.54,th:.28},isles:{liq:.49,rock:.66,tf:.5,th:.26},river:{liq:.27,rock:.62,tf:.54,th:.3,river:.03},ridge:{liq:.28,rock:.58,tf:.56,th:.28,ridge:.035}
};
const REGION = ['本土','近郊','辺境','極地'], REG_BOSS = [null,'boss1','boss2','boss3'];
const NEW = (n,g,b,P,cost,lay,st,near,more,d,tint) => AREAS.push({n,g,b,P,cost,lay,st,near,veins:[...near,...more],boss:'bb'+b,d,tint});
AREAS.forEach((A,i) => Object.assign(A,{g:0,b:i,P:[1,5,19][i],st:['green','ice','red'][i]}));
NEW('青苔の平原',1,0,1.4,2000,'river','green',['green','iron_ore','coal','stone'],['blue','copper_ore'],'幾筋もの小川が流れる、苔むした平原。緑魔石が拠点のそばで採れる。');
NEW('黄砂の丘',1,3,1.6,2500,'open','green',['copper_ore','iron_ore','coal','blue'],['stone','red'],'見通しのよい砂の丘。銅が豊富で、赤魔石もわずかに眠る。');
NEW('葦の湿原',1,4,1.9,3000,'lakes','green',['green','coal','blue','iron_ore'],['copper_ore','stone'],'浅い沼が広がる湿原。陸地が細く、囲いを作りやすい。');
NEW('桜霞の里',1,5,2.2,4000,'dense','blue',['blue','green','copper_ore','stone'],['iron_ore','coal','ice'],'桜の木々に囲まれた里。青と緑の魔石がそろう。');
NEW('入江諸島',1,7,2.5,5000,'isles','blue',['blue','stone','iron_ore','copper_ore'],['coal','ice'],'細い砂州でつながる島々。守る場所をしぼりやすい。');
NEW('紅葉の谷',1,8,2.9,6000,'ridge','green',['iron_ore','coal','copper_ore','green'],['red','stone'],'岩の尾根が走る紅葉の谷。鉄と石炭が並び、製鉄に向く。');
NEW('ほのあかり茸林',1,9,3.3,7500,'dense','green',['green','blue','coal','iron_ore'],['ice','stone'],'光る茸が茂る薄暗い森。緑と青の魔石が多い。','rgba(24,40,70,.16)');
NEW('錆びた廃都',1,10,3.8,9000,'rocky','red',['iron_ore','copper_ore','stone','red'],['coal','blue'],'崩れた工場街の跡。鉄と銅、赤魔石が採れる。');
NEW('水晶の窪地',1,6,4.3,11000,'rocky','ice',['ice','blue','iron_ore','coal'],['purple','stone'],'水晶が顔を出す窪地。氷魔石が採れ、紫魔石もわずかにある。');
NEW('朝霜の高原',1,1,5,13000,'open','ice',['ice','copper_ore','coal','iron_ore'],['blue','stone','purple'],'朝日に霜が光る、開けた高原。大きな工場を建てやすい。','rgba(255,206,150,.10)');
NEW('陽炎砂漠',2,3,6.5,40000,'plain','red',['red','copper_ore','coal','iron_ore'],['gold','stone'],'陽炎が立つ灼けた砂漠。赤魔石が豊富で、金の気配もある。','rgba(255,170,80,.10)');
NEW('毒霧の沼',2,4,7.5,48000,'isles','ice',['ice','green','coal','iron_ore'],['purple','mithril_ore'],'毒霧に沈む深い沼。奥にミスリルが眠る。','rgba(110,130,60,.16)');
NEW('千本桜の丘',2,5,8.5,56000,'dense','purple',['purple','ice','iron_ore','coal'],['blue','copper_ore'],'見渡すかぎりの桜。紫魔石が拠点のそばで採れる。','rgba(255,190,210,.10)');
NEW('珊瑚環礁',2,7,9.5,66000,'isles','ice',['ice','blue','copper_ore','stone'],['purple','mithril_ore','coal'],'珊瑚に囲まれた環礁。氷と青の魔石が豊富。');
NEW('錦秋の峡谷',2,8,10.5,78000,'ridge','red',['red','iron_ore','coal','copper_ore'],['purple','mithril_ore'],'切り立つ尾根が続く峡谷。赤魔石と鉄がそろう。','rgba(255,150,70,.08)');
NEW('光る菌床',2,9,12,90000,'lakes','purple',['purple','green','coal','copper_ore'],['ice','iron_ore'],'青白い光に満ちた菌床。紫と緑の魔石が採れる。','rgba(20,40,90,.24)');
NEW('崩れた工廠',2,10,13,105000,'rocky','red',['mithril_ore','iron_ore','red','coal'],['copper_ore','gold'],'巨大工廠の残骸。ミスリルと鉄が拠点のそばにある。');
NEW('氷河の裂け目',2,1,14.5,120000,'river','ice',['ice','mithril_ore','coal','iron_ore'],['purple','copper_ore'],'氷河を裂く冷たい川。氷魔石とミスリルの産地。');
NEW('紫晶洞',2,6,16,140000,'ridge','purple',['purple','ice','mithril_ore','coal'],['blue','gold'],'紫水晶の壁が続く洞窟。紫魔石の一大産地。','rgba(40,20,80,.22)');
NEW('煤煙の荒野',2,2,18,160000,'plain','red',['red','coal','iron_ore','copper_ore'],['purple','mithril_ore'],'溶岩が煙を上げる荒野。赤魔石と石炭が尽きない。');
NEW('竜骨砂海',3,3,22,300000,'ridge','red',['gold','red','coal','iron_ore'],['purple','mithril_ore'],'竜の骨が埋まる砂の海。金魔石が拠点のそばで採れる。','rgba(120,60,20,.14)');
NEW('黒水の深沼',3,4,25,360000,'lakes','purple',['purple','mithril_ore','green','coal'],['gold','iron_ore'],'底の見えない黒い沼。紫魔石とミスリルが眠る。','rgba(10,24,30,.30)');
NEW('夜桜の聖域',3,5,28,430000,'dense','purple',['purple','gold','ice','iron_ore'],['mithril_ore','coal'],'月明かりに咲く桜の聖域。紫と金の魔石がそろう。','rgba(20,18,70,.32)');
NEW('嵐の外海',3,7,31,500000,'isles','ice',['ice','mithril_ore','purple','stone'],['gold','coal','iron_ore'],'荒波に囲まれた孤島群。高位の鉱脈が多い。','rgba(20,34,54,.28)');
NEW('焔紅葉の山',3,8,34,580000,'rocky','red',['red','gold','iron_ore','coal'],['purple','mithril_ore','copper_ore'],'燃えるように赤い山。赤と金の魔石が採れる。','rgba(170,50,20,.12)');
NEW('巨茸の迷宮',3,9,38,680000,'ridge','purple',['purple','green','mithril_ore','coal'],['gold','ice'],'巨大な茸が道をふさぐ迷宮。','rgba(40,14,70,.26)');
NEW('鋼の墓標',3,10,42,800000,'rocky','red',['mithril_ore','iron_ore','copper_ore','gold'],['red','purple','coal'],'古代機械が眠る鋼の墓場。金属資源がすべてそろう。','rgba(30,30,36,.20)');
NEW('永久凍土',3,1,47,950000,'lakes','ice',['ice','purple','mithril_ore','coal'],['gold','iron_ore'],'溶けることのない凍土。氷・紫魔石とミスリルが豊富。','rgba(30,60,110,.18)');
NEW('天晶宮',3,6,53,1100000,'open','purple',['gold','purple','ice','mithril_ore'],['red','blue'],'天に届く水晶の宮殿跡。最高位の魔石がそろう。','rgba(90,60,150,.12)');
NEW('終焉の火口',3,2,60,1300000,'river','red',['red','gold','purple','mithril_ore'],['coal','iron_ore'],'世界の果ての火口。最も危険で、最も豊かな土地。','rgba(120,20,10,.14)');
const VEIN_TIER = {blue:1,green:1,iron_ore:1,copper_ore:1,coal:1,stone:1,ice:2,red:2,purple:3,mithril_ore:3,gold:3};
const VEIN_AMT = {blue:700,green:500,iron_ore:900,copper_ore:900,coal:900,stone:900,ice:600,red:600,purple:350,mithril_ore:500,gold:160};

/* ---------- 特殊イベント 5種 ---------- */
const HUNT_Q = 9; // この目標まで進むと、野生の魔物も設備を狙い始める
const EVENTS = {
  raid:{n:'魔物の襲撃',t:75,d:'魔物の群れが設備を狙っている。'},
  meteor:{n:'流星魔石',t:180,d:'近くに隕石が落ち、緑魔石100個が散らばった。'},
  trader:{n:'行商隊の来訪',t:120,d:'買い取り価格が25%上がっている。'},
  storm:{n:'魔力嵐',t:90,d:'魔力炉の出力が2倍。ただし魔物の足が速い。'},
  bounty:{n:'豊穣の鉱脈',t:90,d:'採掘速度が2倍になっている。'}
};

/* ---------- クエスト ---------- */
// c: 進捗関数 → [現在, 目標] / h: ヒント (G, タッチ操作か) → {s:文, at:鉱脈ID|'base'|'altar'}
const QUESTS = [
  {n:'最初の狩り',d:'武器で魔物を3体倒す。',
   h:(g,t)=>({s:(t?'右下の剣ボタンを押すと、近くの魔物を自動で狙う。':'魔物に向けて左クリックで攻撃する。')+'地図の赤い印が魔物。赤い範囲が出たら離れよう。'}),
   c:g=>[g.st.kills,3],r:{g:150}},
  {n:'魔石の換金',d:'拠点の近くで「所持品」を開き、魔石を8個売る。',
   h:(g,t)=>bagHas('blue')+bagHas('green')<8?{s:`青魔石の鉱脈に近づき、${t?'鉱脈をタップする':'鉱脈をクリックするか E を押す'}と自動で掘り続ける。魔物も魔石を落とす。`,at:'blue'}:{s:'魔石がそろった。拠点(赤い屋根の建物)の近くで「所持品」を開いて売ろう。',at:'base'},
   c:g=>[g.st.soldN,8],r:{g:250,rp:5}},
  {n:'採掘の自動化',d:'青い鉱脈の上に小型採掘機を置く。',
   h:(g,t)=>g.money<M.miner_s.p?{s:`資金が${fmtN(M.miner_s.p-g.money)}足りない。鉱脈を掘って拠点で売ろう。`,at:'blue'}:{s:`「建築」→「採掘・回収」→ 小型採掘機を選び、${t?'鉱脈を押して位置を決めてから「設置」を押す':'鉱脈の上でクリックする'}。`,at:'blue'},
   c:g=>[cnt('miner_s')+cnt('miner_m'),1],r:{g:650}},
  {n:'火を入れる',d:'採掘機のそばに蒸気発電機を置き、燃料を入れて動かす。',
   h:(g,t)=>!cnt('steam')?{s:'「建築」→「電力・魔力」から蒸気発電機を選び、採掘機から4マス以内に置く。'}:!(bagHas('coal')+bagHas('wood'))?{s:'燃料が必要。石炭の鉱脈を掘るか、「建築」→「撤去・整地」で木を切って木材を集めよう。',at:'coal'}:{s:'蒸気発電機を押して管理画面を開き、「手持ちから入れる」で石炭か木材を入れる。'},
   c:g=>[g.st.genOn?1:0,1],r:{g:700,i:{coal:20}}},
  {n:'掘り出す力',d:'採掘機で資源を15個掘り出す。',
   h:()=>({s:'採掘機は中に10個たまると止まる。採掘機を押して「すべて取り出す」か、搬送路をつなごう。印が出た設備は、押すと止まった理由がわかる。'}),
   c:g=>[g.st.mined,15],r:{g:900,rp:10}},
  {n:'線路を敷く',d:'搬送路を8マス敷き、採掘機の正面につなぐ。',
   h:(g,t)=>({s:`「建築」→「搬送」→ 通常搬送路。採掘機の黄色い矢印の先から${t?'指でなぞって':'ドラッグして'}敷く。先に倉庫を置くと資源がたまる。`}),
   c:g=>[g.st.moved>0?beltCnt():Math.min(7,beltCnt()),8],r:{g:900}},
  {n:'知の拠点',d:'研究所を建てて稼働させる。',
   h:()=>({s:cnt('lab')?'研究所に電力が届いていない。発電機から4マス以内にするか、搬送路でつなぐ。発電機の燃料も確かめよう。':'「建築」→「研究・転送」から研究所を選び、発電機から4マス以内に置く。'}),
   c:g=>[g.st.labOn?1:0,1],r:{g:800,rp:20}},
  {n:'技術の一歩',d:'研究を2つ終える。',
   h:()=>({s:'「研究」を開いて始める。「採掘効率 I」と「自動売却」が最初におすすめ。自動売却には青魔石10個がいる。'}),
   c:g=>[Object.keys(g.res).length,2],r:{g:1200}},
  {n:'自動の収入',d:'売却装置で合計400を売り上げる。',
   h:()=>!unlocked('seller')?{s:'先に「研究」→「経営技術」→「自動売却」を終える。青魔石10個が必要。',at:'blue'}:{s:'「建築」→「保管・売却」の売却装置を搬送路の終点に置き、電力をつなぐ。届いた資源が自動で売れる。'},
   c:g=>[Math.floor(g.st.autoSold),400],r:{g:1500,rp:15}},
  {n:'拠点を守る',d:'自動弩砲を2基置く。',
   h:()=>({s:'「建築」→「防衛」から自動弩砲を選び、工場の外側に置く。動かすには電力が必要。魔物は設備を狙うので、柵や防壁をなぞって置き、囲うと時間を稼げる。出入り口には門を使う。'}),
   c:g=>[cnt('ballista'),2],r:{g:1200,i:{potion:3}}},
  {n:'鉄を鍛える',d:'精錬炉で鉄インゴットを20個作る。',
   h:()=>!unlocked('furnace')?{s:'「研究」→「機械技術」→「粉砕と精錬」を終える。鉄鉱石10個が必要。',at:'iron_ore'}:{s:'鉄鉱石の採掘機から精錬炉へ搬送路をつなぐ。精錬炉を押し、レシピを「鉄精錬」にする。',at:'iron_ore'},
   c:g=>[g.st.made.iron||0,20],r:{g:2500,rp:30}},
  {n:'森の主',d:'平原の祭壇で森の主を呼び出し、倒す。',
   h:()=>({s:'祭壇に近づくと呼び出せる。先に「装備」で武器を強化し、回復薬を用意しよう。赤い範囲は回避で抜ける。',at:'altar'}),
   c:g=>[g.st.boss.boss1?1:0,1],r:{g:6000,rp:60}},
  {n:'雪原への進出',d:'地図から霜嶺雪原へ向かう。',
   h:()=>({s:'「地図」を開き、霜嶺雪原を開いて移動する。森の主が落とした心核を使う。'}),
   c:g=>[g.unl>1&&g.visited[1]?1:0,1],r:{g:3000}},
  {n:'魔力の時代',d:'魔力結晶を20個作る。',
   h:()=>({s:'精錬炉のレシピを「魔石精製」にする。青魔石5個で魔力結晶1個になる。'}),
   c:g=>[g.st.made.mana_crystal||0,20],r:{g:6000,rp:80}},
  {n:'鋼の量産',d:'鋼材を30個作る。',
   h:()=>({s:'合金製造機で「鋼の製造」を選び、鉄インゴットと石炭を運び込む。合金製造機は研究で解放する。'}),
   c:g=>[g.st.made.steel||0,30],r:{g:8000,rp:80}},
  {n:'氷晶巨兵',d:'雪原の祭壇で氷晶巨兵を倒す。',
   h:()=>G.cur===1?{s:'祭壇で呼び出せる。炎の武器と強化した防具で挑もう。',at:'altar'}:{s:'「地図」から霜嶺雪原へ移動しよう。'},
   c:g=>[g.st.boss.boss2?1:0,1],r:{g:20000,rp:150}},
  {n:'拠点をつなぐ',d:'転送装置で資源を50個送る。',
   h:()=>({s:'転送装置を2基置く。片方を「送信」、もう片方を「受信」にし、同じチャンネル番号にする。別のエリアへも送れる。'}),
   c:g=>[g.st.sent,50],r:{g:20000,rp:150}},
  {n:'炉竜討伐',d:'溶岩帯の祭壇で炉竜を倒す。',
   h:()=>G.cur===2?{s:'祭壇で呼び出せる。溶岩に入らないように戦おう。',at:'altar'}:{s:'「地図」から灼熱溶岩帯へ移動しよう。'},
   c:g=>[g.st.boss.boss3?1:0,1],r:{g:60000,rp:400}},
  {n:'次元の結晶',d:'次元結晶を4個作る。',
   h:()=>({s:'魔導合成機で「次元結晶の合成」を選ぶ。精製魔石・金魔石・魔導回路が必要。設備レベル2で解放される。'}),
   c:g=>[g.st.made.dim_crystal||0,4],r:{g:80000}},
  {n:'世界生産網',d:'次元転送装置を3つのエリアすべてで稼働させる。',
   h:()=>({s:'各エリアに次元転送装置を1基ずつ置き、電力と送る資源をつないで、同じチャンネルで送受信させる。'}),
   c:g=>[g.areas.filter(a=>a.ms.some(m=>m.t==='dimgate'&&m.st==='working'||m.gateOk)).length,3],r:{g:500000}},
  {n:'新天地',d:'追加の土地を5か所開拓する。',
   h:()=>({s:'「地図」の「近郊」「辺境」「極地」から土地を選び、「開拓」を押す。危険度の低い土地から始めよう。'}),
   c:g=>[Object.keys(g.open).length,5],r:{g:300000,rp:400}},
  {n:'世界の制覇',d:'追加の土地で、ボスを30か所すべて倒す。',
   h:()=>({s:'それぞれの土地の祭壇でボスを呼び出して倒す。初めて倒すと開拓費と同じ額がもらえる。',at:'altar'}),
   c:g=>[Object.keys(g.done).length,AREAS.length-3],r:{g:5000000}}
];
