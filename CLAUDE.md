# MAGIC INDUSTRY
ブラウザだけで動く工場自動化アクションRPG。ビルド不要、外部ライブラリなし(フォントのみ Google Fonts)。
## 規則
- `js/` は通常の `<script>`。読み込み順(data → world → factory → combat → art → actors → render → sound → ui → main)で同じスコープを共有する。
- `data/world/factory/combat` は描画と DOM に依存させない(`tests/sim.test.js` が Node で実行する)。
- 数値・レシピ・研究・目標は `js/data.js` だけに書く。
- マップは `AREAS` の番号がセーブに入るので、並べ替えず末尾に足す。マップ別の値は番号で分岐せず `AREAS`/`BIOMES` に書く。
- 向きは 0=上 1=右 2=下 3=左。1マス=32px、エリアは96×96。シミュレーションは20Hz、設備は10Hz。
- セーブキー `mi_save` / `mi_save_b` / `mi_cfg` と既存の項目IDは変えない。形式を変えるときは `loadData` で旧形式を変換する。
- alert/confirm/prompt は使わない(公開先の枠内で無効)。ダイアログは `modal()`。
- 動作していないダミー機能を入れない。未検証の項目は PROGRESS.md に未検証と書く。
- iPad Safari のタッチ操作を維持する。
## 確認
- `node tests/sim.test.js` … 仕様書の受け入れテスト
- `python3 -m http.server 8123` で `index.html`、`tests/gallery.html`(全アセット一覧)を開く
## 公開
claude.ai のアーティファクト。`index.html`・`css/`・`js/` を公開する(`tests/` は含めない)。URL は PROGRESS.md。
