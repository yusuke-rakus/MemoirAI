# Current tooling

snapshot metadataは`../tech-stack.md`を参照してください。

## Configuration

- 主な設定は`vite.config.ts`、`tsconfig*.json`、`eslint.config.js`、`prettier.config.mjs`です。
- package managerはpnpm、lockfileはv9です。
- ローカル開発では [mise.toml](../../../mise.toml) で Node.js と pnpm を管理します。バージョンは [CI](../../../.github/workflows/firebase-hosting.yml) に合わせています。
- `@/*` aliasはViteとTypeScriptで`src/*`を指します。
- ESLint flat configはJS / TypeScript recommended、React Hooks、React Refresh、`eslint-plugin-simple-import-sort`を有効化し、type-awareではありません。
- Prettierは`prettier-plugin-tailwindcss`を使い、`src/index.css`と`cn` / `cva`を設定します。
- [`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml) は依存パッケージのbuild scriptの許可リストと、セキュリティ修正用の依存関係の上書きを管理します。上書きは親パッケージごとに指定し、FirestoreのgRPC、flat-cacheのflatted、micromatchのpicomatchに適用します。
- PostCSSとAutoprefixerはありますが、PostCSS設定fileはありません。

## Package scripts

| Command            | Behavior                                                                   |
| ------------------ | -------------------------------------------------------------------------- |
| `pnpm dev`         | Vite、port 13000、`strictPort: true`（使用中なら起動失敗）                 |
| `pnpm build`       | `legal:check`、`tsc -b`、production build                                  |
| `pnpm legal:check` | Markdown front matterと本文version hashを検証                              |
| `pnpm legal:sync`  | Markdown本文hashをfront matterのversionへ同期                              |
| `pnpm lint`        | repository全体へESLint                                                     |
| `pnpm lint:fix`    | repository全体の自動修正（import整列を含む）                               |
| `pnpm format`      | repository全体をPrettierで書換                                             |
| `pnpm preview`     | build成果物をpreview                                                       |
| `pnpm seed`        | `.env`でEmulatorへseed                                                     |
| `pnpm test`        | Vitest全件（必要な場合だけ）。対象指定は `pnpm exec vitest run <対象path>` |
| `pnpm test:watch`  | Vitest watch mode                                                          |

seedの削除・再作成範囲は`../firebase/emulator-and-deployment.md`を参照してください。
