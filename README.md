# Introduction_WebSite

陳 錦鑫（Jinxin Chen）のポートフォリオサイト。経歴、個人開発の作品、大学院での翻訳の研究を1ページで紹介します。

公開先：https://jinxin4869.github.io/Introduction_WebSite/

## デザイン

**山水の絵巻** がモチーフです。スクロールに合わせて墨の山並みが動き、PC では縦書きの経歴を右から左へ読み進めます。色は紙・墨・朱、書体は Yuji Boku（見出し）と Zen Old Mincho（本文）です。

## 技術構成

HTML / CSS / Vanilla JavaScript だけで作っています。ビルドもフレームワークも使いません。背景の山並みは WebGL のシェーダーで描き、使えない環境では静止画を表示します。

## 構成

- 冒頭 — 名前と現在の仕事
- 経歴（来し方）
- 作品 — ELDER SPIRE、Otter Bank、多言語注文システム、Git Learning App
- 研究 — 専門用語辞書を使った翻訳
- 人となり — 技術、言語、資格、趣味
- これから
- 連絡先

## ローカルでの確認方法

```bash
python3 -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## 文書

- [ファイル構成](FILE_STRUCTURE.md)
- [要件](docs/PRD.md) ／ [デザイン](docs/design.md) ／ [仕組み](docs/architecture.md)
