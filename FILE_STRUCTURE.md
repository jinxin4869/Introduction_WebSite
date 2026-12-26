# ファイル構成

```
Introduction_WebSite/
├── index.html              # ページ本体。文言はすべてここにある
├── css/style.css           # 全スタイル
├── js/script.js            # 背景の山並みと、経歴の絵巻の動き
├── assets/images/
│   ├── works/              # 作品の画像
│   ├── ink-still.webp      # 背景の静止画（WebGL が使えない環境用）
│   ├── ogp.jpg             # リンク共有用の画像（1200×630）
│   └── favicon.svg
└── docs/
    ├── PRD.md              # 要件
    ├── design.md           # 色・書体・配置の決まり
    └── architecture.md     # 仕組み
```

仕組みの詳細は [docs/architecture.md](docs/architecture.md) を参照。
