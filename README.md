# Life Receipt 2026 / 人生レシート

1週間の時間の使い方を、SNSに貼れるレシート画像へ変換するフロントエンド完結アプリです。

## 使い方

```sh
python3 -m http.server 8125
```

ブラウザーで http://127.0.0.1:8125/ を開きます。

## できること

- 睡眠、仕事、散歩、友達、創作、スクロール、回復、考えすぎ、おうちカフェ、よろこびの時間を編集
- Real / Unserious のトーン切替
- 2016 Filter、Glitchy Glam、Poetcore、Reali-Tea のテーマ切替
- レシートのリアルタイム更新
- `localStorage` による端末内保存
- CanvasによるPNG書き出し
- 対応ブラウザーでは画像コピーとWeb Share API共有

## プライバシー

ログイン、外部API、サーバー保存、トラッキングは使っていません。入力内容と設定はブラウザーの `localStorage` にのみ保存されます。

## 調査とデザイン

- 調査メモ: `docs/research.md`
- デザイン参照: `assets/life-receipt-concept.png`
