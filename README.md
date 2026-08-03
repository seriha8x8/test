# ファイル名一括変換ツール

複数ファイルをアップロードし、ファイル名の表記ゆれ（スペースの半角/全角、英数字の全角/半角）を一括変換してZIPでダウンロードできるWebツールです。

すべての処理はブラウザ内（クライアントサイドJavaScript）で完結し、ファイルは一切サーバーに送信されません。

## 主な機能

- ドラッグ＆ドロップ／クリックでの複数ファイル選択（一度に10ファイルまで）
- 変換ルールの複数選択（半角→全角スペース、全角→半角スペース、スペース削除、全角→半角英数字）
- 拡張子を除くファイル名本体への変換ルール適用
- 変換結果のリアルタイムプレビューと重複ファイル名の警告表示
- 変換後ファイル名の重複を自動的に連番回避しつつZIPでダウンロード

## 技術構成

- Next.js（App Router） / React / TypeScript
- Tailwind CSS
- JSZip（クライアントサイドZIP生成）

## Getting Started

開発サーバーを起動します。

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) をブラウザで開いてください。

## ディレクトリ構成

- `app/page.tsx` - メイン画面
- `components/FileUploader.tsx` - アップロードUI
- `components/RuleSelector.tsx` - 変換ルール選択UI
- `components/PreviewTable.tsx` - プレビューテーブル・重複警告表示
- `lib/rename.ts` - ファイル名変換ロジック・重複解消ロジック
- `lib/zip.ts` - ZIP生成処理
