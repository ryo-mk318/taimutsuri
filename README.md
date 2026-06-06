# よせカレ 📅 — Google カレンダー連携の共有カレンダーアプリ

TimeTree のように、家族やグループで予定を共有し、予定ごとにコメントで会話できる
Web アプリです。予定の本体は **Google カレンダー** に保存されるため、
普段使っているカレンダーアプリとそのまま双方向に同期します。

## 主な機能

- 🔐 **Google アカウントでログイン**（OAuth 2.0）
- 📆 **月表示 / 週表示** のカレンダー
- ✏️ **予定の作成・編集・削除**（Google カレンダーへ反映）
- 👨‍👩‍👧 **共有カレンダー対応** — Google で共有しているカレンダーをまとめて表示
- 💬 **予定ごとのコメント** — TimeTree のように予定の中で会話（このアプリ独自・ローカル DB 保存）
- 🎨 カレンダーごとの色分け / 閲覧専用カレンダーの判別
- 📱 スマホブラウザ対応のレスポンシブ UI

## 技術スタック

| 領域 | 採用技術 |
| --- | --- |
| フレームワーク | Next.js 15 (App Router) + TypeScript |
| スタイリング | Tailwind CSS |
| 認証 | NextAuth.js（Google Provider） |
| 外部 API | Google Calendar API（googleapis） |
| データ保存 | Prisma + SQLite（コメント・リアクション） |

予定 = Google カレンダー / コメント = ローカル DB、という役割分担です。

## セットアップ手順

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. Google Cloud で OAuth クライアントを作成

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. 「API とサービス」→「ライブラリ」で **Google Calendar API** を有効化
3. 「OAuth 同意画面」を構成（外部 / テストユーザーに自分のアカウントを追加）
4. 「認証情報」→「OAuth クライアント ID を作成」
   - アプリケーションの種類: **ウェブアプリケーション**
   - 承認済みの JavaScript 生成元: `http://localhost:3000`
   - 承認済みのリダイレクト URI: `http://localhost:3000/api/auth/callback/google`
5. 発行された **クライアント ID** と **クライアントシークレット** を控える

### 3. 環境変数を設定

`.env.example` を参考に `.env` を編集します。

```env
GOOGLE_CLIENT_ID=取得したクライアントID
GOOGLE_CLIENT_SECRET=取得したクライアントシークレット
NEXTAUTH_SECRET=（openssl rand -base64 32 で生成）
NEXTAUTH_URL=http://localhost:3000
DATABASE_URL="file:./dev.db"
```

### 4. データベースを初期化

```bash
npm run db:push
```

### 5. 開発サーバーを起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開き、「Google でログイン」からどうぞ。

## 使い方

- **予定を追加**: 右上の「＋予定」ボタン、または日付セルをクリック
- **予定を編集 / 削除**: 予定をクリックして詳細モーダルから操作
- **コメント**: 予定の詳細モーダル下部から投稿（⌘/Ctrl + Enter で送信）
- **表示カレンダーの切り替え**: 左サイドバーのチェックボックス
- **共有カレンダーの追加**: Google カレンダー側で共有設定すると、サイドバーに自動で表示されます

## ディレクトリ構成

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth ルート
│   │   ├── calendars/           # カレンダー一覧
│   │   ├── events/              # 予定 CRUD（Google Calendar）
│   │   └── comments/            # コメント CRUD（ローカル DB）
│   ├── login/                   # ログイン画面
│   ├── layout.tsx
│   └── page.tsx                 # メイン（認証チェック）
├── components/                  # UI コンポーネント
└── lib/                         # auth / google / prisma / 日付ユーティリティ
```

## 補足

- コメントとリアクションのみローカル SQLite に保存します。予定そのものは Google
  カレンダーが信頼できる唯一の保存先です。
- 本番公開する場合は、`NEXTAUTH_URL` と Google の承認済み URI を本番ドメインに変更し、
  SQLite から PostgreSQL などへ移行してください。
