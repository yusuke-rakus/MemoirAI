# Current routing

実装上の正本は`src/App.tsx`、base path metadataは`src/constants/path.ts`です。snapshot metadataは`../frontend.md`を参照してください。

## Router structure

`src/main.tsx`の`createBrowserRouter`は単一の`path: "*"`へ`App`を置き、実際の分岐を`App`内の`<Routes>`で行います。pageは`React.lazy`で遅延読み込みし、初期認証・同意gateは`LoadingScreen`、認証済みshell内はHeader・Sidebarを保った`ContentSkeleton`を表示します。Login背景のPixelBlastも独立して遅延読み込みします。

### Authenticated routes

`AppShellLayout`がauth確認と必須同意versionの確認、認証済みroute間で維持される標準`MainLayout`を担当します。未同意・確認失敗時はapp contentより先にfull-page gateを表示します。user settingsは同意確認後に冪等に初期化し、完了までapp contentを表示しません。その内側の`AuthenticatedLayout`が未認証ユーザーを`/login`へredirectします。

| Path                        | Result / fallback                       |
| --------------------------- | --------------------------------------- |
| `/`、`/calendar`            | 当月の`/calendar/:year/:month`へreplace |
| `/calendar/:year/:month`    | `HomePage`のCalendar tab                |
| `/diaries`                  | 当月の`/diaries/:year/:month`へreplace  |
| `/diaries/:year/:month`     | `HomePage`の日記一覧tab                 |
| `/diaries/:dateParamString` | `DiariesPage`。parse失敗時は現在日      |
| `/new-diary`                | 当日の`/new-diary/:date`へreplace       |
| `/new-diary/:date`          | `NewDiaryPage`。parse失敗時は現在日     |

当月・当日のredirectは`initialDateStore`の現在日を使います。作成routeの`yyyy-MM-dd`は端末のローカル日付として解釈し、遷移確定後に日付単位で作成用Providerを再生成します。日別一覧routeのparseには`new Date()`を使います。

年月parserは4桁のyear（1000〜9999）と1〜12のmonthを検証し、月初を返します。不正な年月は当月の正規URLへreplaceします。年月の変更時はProviderを再生成して選択日・一覧の状態を切り替えます。カレンダーポップオーバー（年月選択）、前後月、今日ボタンから移動でき、表示方式のtab切り替えでは年月を維持します。

`HomePage`はpathnameでCalendar / Diary tabを選び、tab変更時に年月付きURLへnavigateします。

### Public routes

| Path               | Result                | Notes                                                                               |
| ------------------ | --------------------- | ----------------------------------------------------------------------------------- |
| `/guest/new-diary` | `GuestDiaryPage`      | 未認証は1件の作成・端末保存・プレビュー。認証済みは通常作成へredirect               |
| `/login`           | `LoginPage`           | `LoginHeader`、sidebarなし                                                          |
| `/shared/:diaryId` | `SharedDiaryPage`     | 公開共有copy。未認証はpage側のpublic shell、認証時は永続する標準shellとfavorite操作 |
| `/legal`           | `LegalPage`           | Markdown管理の3文書を1ページで公開。認証・同意状態に関係なく閲覧可能                |
| `/terms`           | `LegacyLegalRedirect` | `/legal#terms`へreplace                                                             |
| `/privacy`         | `LegacyLegalRedirect` | `/legal#privacy`へreplace                                                           |
| `/ai-data-use`     | `LegacyLegalRedirect` | `/legal#ai-data-use`へreplace                                                       |
| その他のpath       | `NotFoundPage`        | 認証・同意状態にかかわらず404画面を表示。ホームまたはログイン画面へ遷移できる       |

認証済みの`/shared/:diaryId`も必須同意gateの対象です。未認証での公開共有閲覧とlegal routeはgate対象外です。`/legal`の戻るlinkだけは軽量なAuth listenerで認証状態を判定し、認証済みでは`/`、未認証では`/login`へ戻します。

### Navigation sources

- path・表示名・icon: `src/constants/path.ts`
- sidebar: `src/features/sidebar/components/SidebarNavigation.tsx`
- home tab: `src/features/home/constants/views.tsx`
- [日別一覧への遷移情報](../../../src/types/diary/navigation.ts)には、月一覧・カレンダーからの戻り先と選択した日記ID、または作成時に生成したイラストの画像IDを渡します。
- [App](../../../src/App.tsx) でルートの `navigate` を [TransitionNavigation](../../../src/contexts/TransitionNavigation.ts) に渡し、一覧から日別一覧への遷移と保存後の遷移で View Transitions を使います。非対応環境や視差効果を減らす設定では通常の遷移になります。

catch-all 404は`NotFoundPage`で扱います。route-level `errorElement`、loader / action、共通URL schemaはありません。
