# Git rules

この文書はcommit、branch、Pull Requestの運用ルールです。履歴上の傾向ではなく、このルールを優先します。

## Execution boundary

- 対象の変更をPRにする依頼（「コミットしてPR作成」「この変更のPRを作成」など）は、現在のワークツリーで必要なブランチの作成・切り替え、対象差分のコミット、通常のpush、PR作成までを含む。対象差分と送り先が明確なら、各操作の承認を取り直さずに遂行する。
- 「コミットだけ」「pushしない」「公開済みのブランチからPRを作成」などの指定がある場合は、その範囲に従う。force push、merge、tag、deploy、別ワークツリーの利用には別途明示的な依頼が必要。
- 作業は開始時のワークツリーで進める。別ワークツリーの作成・利用には明示的な依頼が必要。

## Commit

- 1 commitは一つの説明可能な作業単位にする。
- 複数のバグ・機能や、機能変更・設定変更・機械的formatは論理単位で分ける。
- 既存の未コミット変更を無断で含めず、対象を確認してからstageする。
- messageは`type: 日本語の要約`形式にする。
- `type`は変更目的に合わせ、scope付きの`type(scope): ...`は使用しない。

例:

```text
feat: XX機能を追加
fix: XXの不具合を修正
improve: XXの操作性を改善
```

## Branch

- 1 branchは一つの機能・改善など、一つの作業単位にする。
- branch名は `feature/*` または `improve/*` を使い、`*` は英語のkebab-caseにする。機能追加は `feature/*`、改善・修正や保守は `improve/*` を目安とする。

例: `feature/diary-search`、`improve/settings-dialog`

## Pull Request

- 通常の機能・修正・文書変更のbaseは `development`。ユーザーの明示指定がある場合だけ別baseを使う。
- baseの指定名が接続先のリモートにあれば、その名前を使う。完全一致がなく、略称や軽微な表記違いから依頼文とリモートのブランチ一覧を照合して一意に特定できる場合は、確認を挟まず正式名を使い、完了報告に記載する。たとえば `develop` が存在せず、通常の開発ブランチを指していると分かる場合は `development` を使う。
- baseを一意に特定できなければユーザーに確認する。確定したbaseを取得できない場合は作業を止める。
- branch作成前にbaseを確定し、PR作成時は `--base` を明示する。作成後の `baseRefName` が指定先と一致することを確認する。
- titleと本文は対象commit・差分から作成する。
- 変更概要、検証結果、既存failure、未確認項目を必要に応じて記載する。
- Pull Request templateはありません。
