# oakleaf

Objective → Ask → Knowledge, from Literature, Excerpts, Articles & Findings

自分で選んだ本や記事を、目的に沿った順番と濃淡で読み進めるためのサービス。

目的（幹）→ 問い（枝）→ 本や記事の知識（葉＝ページ）

## このブランチについて

`prototype`は、使い心地を確かめるための**参考用の試作**です。後で作り直す前提なので、`main`には取り込みません。

確かめたいこと:

- 章ごとに濃淡を付けるのは、面倒に感じないか
- 読んだ後の一言は、毎回続けられるか

## 動かし方

[mise](https://mise.jdx.dev/)でNode.jsとpnpmのバージョンをそろえます。

```bash
mise install
pnpm install
pnpm build
pnpm start
```

http://localhost:3000 を開きます。開発中は`pnpm dev`を使います。

ログイン機能がないので、`pnpm start`は自分のPCからの接続だけを受け付けます。スマホから使うときは、`pnpm start`を動かしたまま`tailscale serve 3000`を実行すると、自分のTailscaleネットワークの中で開けます。

## データ

- 読書データは`data/oakleaf.db`（SQLite）に保存します。Gitには入りません。
- 保存先は環境変数`OAKLEAF_DB`で変えられます。
- 濃淡は章ではなく「目的 × 章」に付けます。同じ本でも、目的が違えば重点が変わるためです。

## 構成

| 場所 | 役割 |
|---|---|
| `app/` | 画面（Nuxt、`ssr: false`） |
| `server/api/` | 画面から呼ぶ処理。毎回、最新の全体を返す |
| `server/utils/store.ts` | データベースの読み書きと入力の検証 |
| `shared/` | 画面とサーバーで共有する型と計算 |
| `tests/` | 読み書きと「次に読む」のテスト（`pnpm test`） |

## まだないもの

AIの参考意見、目次の写真からの取り込み、複数の目的の切り替え、本や問いの編集と削除、マインドマップ表示。
