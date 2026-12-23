# 国境ビューワ

Natural Earth の陸地と国境線を MapLibre GL JS で表示し、国境を属性値ごとにハイライトするビューワです。タイルは PMTiles から直接読み込むため、タイルサーバーは不要です。

公開ページ: https://hirofumikanda.github.io/country-boundary-viewer/

## 使い方

```sh
npm install
npm run dev      # 開発サーバー (http://localhost:5173/)
npm run build    # 型チェックと dist/ への出力
npm run preview  # ビルド結果の確認
```

## 機能

- `FEATURECLA` と `FCLASS_JP` のどちらかを選び、チェックした値の国境だけをハイライトします。値は複数選べます。
- 国境をクリックすると、両側の国名と `FEATURECLA`、`FCLASS_JP` の値を表示します。
- 地図の位置とズームは URL のハッシュに保存されます。

## データ

| ファイル | 内容 | レイヤ名 | ズーム |
| --- | --- | --- | --- |
| `data/ne_10m_land.pmtiles` | [Land](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) | `land` | 0–8 |
| `data/ne_10m_boundary.pmtiles` | [Admin 0 – Boundary Lines](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-boundary-lines/) | `boundary` | 0–8 |

- `FCLASS_JP` に値があるのは、国境 515 件のうち 9 件だけです。残りは「値なし」として選べます。
- 陸地データの (0, 0) にあるダミーのポリゴン「Null island」は表示していません。

### タイルの作成

GeoJSON から tippecanoe で MBTiles を作成し、PMTiles に変換しています。以下は PMTiles のメタデータに記録されている tippecanoe のオプションです。

```sh
tippecanoe -f -Q -o ne_10m_land.mbtiles -l land ./ne_10m_land.geojson -Z0 -z8 -pf -pk
tippecanoe -f -Q -o ne_10m_boundary.mbtiles -l boundary ./ne_10m_admin_0_boundary_lines_land.geojson -Z0 -z8 -pf -pk
```

PMTiles への変換は `pmtiles convert <入力>.mbtiles <出力>.pmtiles` で行えます。

## 構成

| ファイル | 役割 |
| --- | --- |
| `src/main.ts` | 地図の初期化、スタイル、ハイライト、ポップアップ |
| `src/panel.ts` | 属性と値を選ぶパネル |
| `src/classes.ts` | 属性値の一覧、日本語名、色 |
| `src/style.css` | 画面のスタイル |

値の一覧は `src/classes.ts` に直接書いています。データを更新して値が増減した場合は、`CLASSES` と `ATTRIBUTE_VALUES` を直してください。日本語名は独自の訳で、Natural Earth の公式訳ではありません。

## 公開

`main` ブランチにプッシュすると、GitHub Actions(`.github/workflows/deploy.yml`)が GitHub Pages にデプロイします。

別のサーバーに置く場合は、`dist/` を静的ファイルとして配信します。PMTiles はファイルの一部だけを読み込むため、HTTP Range リクエストに対応したサーバーが必要です。

サイトのルート以外に置く場合は、`npm run build -- --base=/path/` のようにパスを指定してビルドしてください。

## 主な依存ライブラリ

- [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) v6
- [pmtiles](https://github.com/protomaps/PMTiles)
- [Vite](https://vite.dev/)

地図データ: [Natural Earth](https://www.naturalearthdata.com/)(パブリックドメイン)

## ライセンス

ソースコードは [MIT License](LICENSE) です。`data/` の地図データは Natural Earth に基づくもので、パブリックドメインです。
