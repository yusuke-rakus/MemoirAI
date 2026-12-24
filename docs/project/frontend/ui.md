# Current UI patterns

固定ルールは`../../rules/ui.md`、snapshot metadataは`../frontend.md`を参照してください。

## Theme and layout

- 通常色は`bg-background`、`text-foreground`、`text-muted-foreground`、`border-border`、`bg-primary`、`text-destructive`などを使います。アクセントカラーはデフォルト、ブルー、グリーン、イエロー、レッド、パープル、ピンクから選べ、`primary`、`sidebar-primary`、`ring` tokenへ反映します。お気に入りのactive iconは`text-favorite` / `fill-favorite`を使います。
- 日記本文は`react-markdown`と`remark-gfm`で安全に描画します。詳細・共有では見出し、強調、list、引用、code、tableなどを組版し、月一覧・検索結果ではMarkdown記法を除いたplain text相当の抜粋を表示します。HTMLとMarkdown画像は描画せず、通常textの単一改行は維持します。
- route contentの外枠は`MainLayout`の`mx-auto max-w-4xl px-2`です。
- responsiveは既存の`sm` / `md` breakpointと`useIsMobile`を参照します。
- 認証済み画面は`md`未満で48px高のモバイルヘッダーを表示し、`md`以上はサイドバーへ操作を集約する。サイドバー閉鎖時は左上の小型操作群とコンテンツ用の左余白を表示する。
- diary preview / 共有表示はCard、`DiaryImageGrid`、本文、tagを再利用しますが、app共通card layoutではありません。
- 日付別詳細の[日記カード](../../../src/features/diaries/components/DiaryPreviewCard.tsx)は写真カルーセルを優先します。写真がない場合はタグを保存順に調べ、最初に該当したテーマを使います。各タグは前後の空白・全角半角・英字の大小をそろえ、完全一致に続いて複合タグ用キーワードを照合します。複数のキーワードを含むタグでは最初に現れる語を使い、位置が同じなら長い語を優先します。該当するタグがない場合やSVGの読み込みに失敗した場合は通常カードを表示します。
- テーマ追加時は[テーマ定義](../../../src/features/diaries/lib/diaryThemes.ts)にID・背景色・照合する語句を登録し、[素材ディレクトリ](../../../src/features/diaries/assets/themes)へ `{themeId}.svg`（240 × 120）を置きます。「本」「花」のように別の語にも含まれる語は完全一致用に登録します。「朝散歩」のような複合タグからも拾う語は複合タグ用キーワードに登録します。
- sidebarのお気に入り欄はshadcn / Radix `Collapsible`で初期閉鎖し、展開時に登録日の新しい順で10件ずつ表示します。favoriteと自分の日記は同じ一覧scroll領域を使います。
- themeは独自`useTheme`がdocument classを操作します。Sonnerは`next-themes/useTheme`を参照しますが、rootに`ThemeProvider`はありません。CSSはOKLCH・旧HSL・dark tokenが併存し、`tailwind.config.js`にも`hsl(var(...))`が残ります。FullCalendarの`--fc-border-color`は`--border`へ接続済みですが、同CSSに`hsl(var(...))`と`var(...)`が併存します。
- spacing tokenと正式なtypography scaleは確立していません。
- Login背景は一般UIとは別のbranding表現です。
- LoginはGoogleログイン、ゲスト作成、利用規約への導線を表示します。Walter名義の作例で本文の入力とAIによるタイトル・タグ付けを紹介し、カレンダーと月別一覧のプレビューをタブで切り替えられます。
- キーボードfocusは`focus-visible`で表示し、reduced-motion時は装飾animationとsmooth scrollを抑止します。

## Motion

- [作成画面](../../../src/features/createDiary/components/editor/DiaryCardEditor.tsx)の「写真・タグ」と[お気に入り](../../../src/features/sidebar/components/SidebarFavorites.tsx)は開閉時に高さを変え、追加・削除された項目をアニメーションで示します。写真をドロップして追加できた場合は欄を開きます。
- [ホーム](../../../src/features/home/index.tsx)では年月の移動方向に合わせて表示をスライドし、タブの下線を移動します。[日付選択](../../../src/features/home/calendar/calendar.css)は背景を広げて示し、[検索結果](../../../src/features/searchDiary/components/DiarySearchDialog.tsx)は確定時にフェードインします。
- [日別一覧](../../../src/features/diaries/components/DiariesView.tsx)では削除されたカードを縮めます。[生成イラスト](../../../src/components/shared/diary/DiaryIllustration.tsx)は読み込み後にぼかしを解除します。ログイン時は[保存後の遷移情報](routing.md#navigation-sources)で生成画像を識別し、保存済みの写真からは推測しません。
- [共有リンクのコピー](../../../src/components/shared/diary/CopyLinkLabel.tsx)はコピー成功時だけチェックに切り替わります。

## Interaction patterns

- 2-action Dialog: footerは`flex-row gap-2 sm:gap-0`、buttonは`flex-1 sm:flex-none`。
- Dialogは`DialogContent`、`DialogHeader`、`DialogTitle`、必要に応じて`DialogDescription` / `DialogFooter`を組み合わせます。
- cancelは`outline`、削除・破棄は`destructive`です。
- 日付選択は`DiaryEditDialog`の`Popover modal`構成です。
- 日記の作成・編集は、一般設定でMarkdownエディタを有効にした場合のみshadcn / Radix `Tabs`で本文の入力とMarkdownプレビューを切り替えます。既定では本文入力欄のみを表示します。
- DropdownからDialogを開く既存例は、menuを閉じて次frameでDialogを開きます。
- 初期認証・同意確認は`LoadingScreen`、shell内のpage / section loadingは`ContentSkeleton`、一覧・設定はSkeleton、compact操作はSpinnerまたは処理中labelです。日記取得失敗は空表示と分けて再試行を案内します。
- 作成フォームは本文の近くにエラーを表示し、`aria-invalid` / `aria-describedby`とエラー欄へのfocusを提供します。Markdownプレビュー中でもエラー時は入力に戻します。
- 月一覧の空状態では対象年月を明記します。月一覧、検索結果、Sidebarの「最近の日記」からは、日付別にその日の記録を一覧表示します。
- 日記の「共有と公開範囲」Dialogは公開対象・コピーの更新・停止時の制約を説明し、確認チェック後に公開できます。共有中の表示と公開日、プレビュー、停止確認を提供します。設定側のリンクコピーは公開コピーを更新しません。
- Settings Dialogはデスクトップで一般、ショートカット、メモリ、共有した日記、アカウントの5 tabを表示します。通常は一般tabを開き、先頭にプロフィールのユーザー名編集フォームを表示します。スマホ幅ではショートカットtabを表示せず、ショートカット表示中にスマホ幅になった場合は一般tabへ戻ります。共有した日記では公開中の共有コピーを一覧・解除し、0件時は`Empty`を表示します。アカウント削除はnested Dialogで説明・Google再認証を行い、処理中は外側を含めてcloseを抑止します。
- ショートカットtabはOS別キー表記と画面別の利用条件を表示します。IME変換中・長押しは無視し、最前面のDialog／menuを優先します。共通操作は新規作成（Mod+Shift+O）、検索（Mod+K）、Sidebar（Mod+B）、デスクトップの解説（?）。作成・編集のMod+Enterは既存保存処理を呼びます。
- 検索はcombobox/listboxで上下選択・Enterによる遷移を提供し、検索語反映待ちは遷移を抑止します。Escでは閉じません。カレンダーは矢印で日付focusを移し、Enter/Spaceで選択を確定、Tで今日へ移動します。

検索は同一originの共有URL・`share-<UUID>`も受け付けます。結果欄とタグ欄の高さを維持し、200ms後に共有日記を取得してタイトル・日付・本文抜粋を1件表示します。完了後のクリック / Enterで共有画面へ遷移し、DialogとモバイルSidebarを閉じます。形式エラー・loading・未存在・取得失敗は結果欄内で表示し、取得失敗は再試行できます。

## Reference implementations

- Dialog / Form: `src/features/diaries/components/DiaryDeleteDialog.tsx`、`src/features/diaries/components/DiaryEditDialog.tsx`
- Loading / Empty: `src/components/shared/common/LoadingScreen.tsx`、`src/features/diaries/components/EmptyDiaries.tsx`
- Diary UI: `src/features/diaries/components/DiaryPreviewCard.tsx`、`src/features/home/diaryList/components/DiaryItem.tsx`、`src/features/sharedDiary/components/SharedDiaryView.tsx`
- Images: `src/features/diaries/components/DiaryImageGrid.tsx`
- Responsive nested Dialog: `src/components/shared/header/SettingsDialog.tsx`
- Theme-aware calendar: `src/features/home/calendar/calendar.css`

共通error-state component、全form共通のstate方式、UI copy / ellipsis規則は確立していません。
