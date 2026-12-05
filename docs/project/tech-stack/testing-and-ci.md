# Current tests and CI

snapshot metadataは`../tech-stack.md`を参照してください。

## Automated tests

- Vitest、jsdom、React Testing Library、user-event、jest-domを使用します。
- test設定は`vite.config.ts`に統合し、Vite pluginと`@/*` aliasを共有します。
- setupは`src/test/setup.ts`、testは対象実装と同じ責務ディレクトリ内の`__tests__/`に置く`*.test.ts`または`*.test.tsx`です。
- 対象指定の実行例: `pnpm exec vitest run src/features/diaries/hooks/__tests__/useShareDiary.test.ts`。範囲の選び方は[検証ルール](../../rules/testing.md)を参照します。
- coverage、Playwright / Cypressはありません。Firestore / Storageの権限テストは [Emulatorでの検証手順](../firebase/emulator-and-deployment.md#rules-verification) を参照します。
- `scripts/seed.ts`は件数を検証しますが、自動test suiteではありません。

## CI/CD

`.github/workflows/firebase-hosting.yml`は`main`へのpushでcheckout、pnpm install、`pnpm build`、Hosting deployを実行します。

- Hostingのworkflowでは`pnpm lint`と`pnpm test`を実行しません。
- deploy対象とcredentialは`../firebase/emulator-and-deployment.md`を正本とします。

## Security checks

[Security checks](../../../.github/workflows/security-checks.yml) はPRで実行します。Firebase RulesジョブはFirestore / Storage Emulatorを `demo-` プロジェクトで起動し、`pnpm test:rules` を実行します。Dependency Reviewジョブは、PRが重大または高深刻度の既知の脆弱性を持つ依存関係を追加すると失敗します。開発時と実行時の依存関係が対象です。両ジョブは読み取り権限で実行し、本番の認証情報は渡しません。

GitHubの [Security and quality](https://github.com/yusuke-rakus/MemoirAI/security) で、CodeQL、DependabotとSecret Scanningの指摘を確認します。CodeQLはDefault setup、Dependabotはアラートとセキュリティ更新PR、Secret Scanningは検出とPush Protectionを使用します。
