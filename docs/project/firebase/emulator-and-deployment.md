# Current Emulator and deployment

snapshot metadataは`../firebase.md`を参照してください。

## Local Emulator

| Emulator  |  Port |
| --------- | ----: |
| UI        | 14000 |
| Firestore | 18080 |
| Auth      | 19099 |
| Storage   | 19199 |

- `import.meta.env.DEV`時のWeb appは上記Auth / Firestore / Storageへ接続します。
- Firebase AI LogicとreCAPTCHA EnterpriseのattestationはEmulator対象ではありません。Firebaseで生成を確認するときはBlazeの開発projectを使います。
- Firebase AI Logicの開発時の確認には、browser consoleへ表示されるApp Check debug tokenをFirebase ConsoleのWeb appへ登録します。debug tokenは`.env`、GitHub Actions、sourceへ保存しません。
- `docker compose up -d`はNode 22 + Java 21 imageを使い、Firebase CLI versionは未固定です。
- Emulator dataのimport / export永続化はありません。
- 権限の検証コマンドと実行条件は [Rules verification](#rules-verification) を参照します。

### Local AI

AIの接続先は既定でFirebaseです。LM Studioで通常保存を試すには、構造化出力に対応するモデルを選び、Developerタブでローカルサーバーをポート `1234` で起動します。Git管理外の `.env.development.local` に次を設定して `pnpm dev` を起動または再起動します。

```dotenv
DIARY_AI_PROVIDER=lm-studio
LM_STUDIO_MODEL=<LM Studioに表示されるモデルID>
```

Viteの開発サーバーが同じオリジンからの生成リクエストを `127.0.0.1:1234` へ転送します。LM Studioを使うときは、ログイン済み・ゲストともに通常保存が利用できます。絵日記を試すときは `DIARY_AI_PROVIDER=firebase` に戻して再起動します。本番ビルドとプレビューはFirebaseを使います。Auth・Firestore・Storageは従来どおりのEmulator設定を使います。

接続と切り替えの実装は [Vite設定](../../../vite.config.ts)、生成時の挙動は [AIと保存処理](ai-and-operations.md#firebase-ai-logic) を参照してください。

### Seed

- 投入するユーザーとデータは [`scripts/seedData.json`](../../../scripts/seedData.json) で設定します。ユーザーを追加する場合はUIDとメールアドレスの重複を避けます。
- `pnpm seed`は3 Emulatorの到達性を確認し、本番へfallbackしません。
- seedはAdmin SDKとStorage Emulator JSON APIを使い、Web clientとRulesを経由しません。
- [seed処理](../../../scripts/seed.ts)は対象ユーザーのAuthアカウント、Firestoreの `users/{uid}` 以下、Storageの `users/{uid}/` 以下を削除します。その後、Authアカウントと定義済みのFirestoreデータを再作成します。Storageは削除のみです。
- Firestoreの投入先と削除範囲の詳細は [Emulator seed coverage](../firestore/security-and-seed.md#emulator-seed-coverage) を参照してください。

## Functions and deployment

- `firebase.json`にFunctions設定はありません。
- tracked Functions source、package、build script、callable clientはありません。
- root `functions/`のlocal `node_modules`は現行機能として扱いません。
- Firebase AI LogicはCloud Functionsではありません。
- Hostingは`dist`を配信し、`**`を`/index.html`へrewriteします。
- GitHub Actionsのdeploy scopeはHostingだけで、Firestore / Storage Rulesは対象外です。
- GitHub Actionsのbuildには`VITE_DIARY_IMAGE_MODEL`、`VITE_DIARY_IMAGE_SIZE`、`VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`をrepository secretsから渡します。model / sizeを未設定にするとapp既定値を使いますが、Enterprise site keyは必須です。
- `.firebaserc`はtrackedされず、workflowがproject IDを指定します。
- CIのtriggerとbuild checkは`../tech-stack/testing-and-ci.md`を参照します。

## Account deletion configuration deployment

account削除機能はCloud Functionsを使用しません。repository変更だけではRulesとTTLは本番へ反映されないため、対象projectを明示して別途deployします。

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage --project <project-id>
```

`firestore:indexes`には`legalAcceptances.retentionExpiresAt`のTTL policyが含まれます。現在のHosting workflowはこのdeployを実行しません。

## Console setup for diary illustration

repository変更だけでは実AI生成を有効化できません。対象projectごとに次を設定します。

1. Firebase projectをBlaze planにし、Firebase AI Logic APIを有効化する。
2. reCAPTCHA EnterpriseでWeb keyを作成し、Firebase Hosting domainと利用するcustom domainを許可する。
3. Firebase App Checkで対象Web appへreCAPTCHA Enterprise providerとsite keyを登録する。
4. developmentで表示されたdebug tokenをApp Checkのdebug token一覧へ登録する。
5. Firebase AI LogicのApp CheckをBaseline protectionでenforceする。
6. GitHub Actionsへ3つのbuild環境変数を登録し、Hostingを再deployする。

Replay protectionとauthenticated-users modeは今回有効化しません。実AI確認は課金が発生し得るため、登録済みdebug tokenを使うBlaze開発projectで明示的に実施します。

## Rules verification

`pnpm test:rules` は起動済みのFirestore（18080）とStorage（19199）のEmulatorを使います。対象はアカウント削除、非公開の日記と画像へのアクセス、共有日記の公開と解除です。フル実行には両方のEmulatorが必要です。PRでの自動実行は [Security checks](../tech-stack/testing-and-ci.md#security-checks) を参照します。

ゲスト引き継ぎだけを確認する場合は `pnpm exec tsx scripts/testGuestDiaryRules.ts` を実行します。この単独実行では、Storage未起動時に画像検証をスキップします。別ポートで実行する場合は `GUEST_TEST_FIRESTORE_PORT` と `GUEST_TEST_STORAGE_PORT` をEmulatorの設定に合わせます。
