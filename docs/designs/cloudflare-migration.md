# Cloudflare Workersへの移管

Issue: #47

## 目的

`https://digitalcreationism.com`は、デジタル時代の聖書を4言語（英・日・露・フィンランド語）で書く共同プロジェクトの静的サイトである。現在はVuePress 1で生成し、このリポジトリと連携したNetlifyで公開している。2019年11月から保守されておらず、依存パッケージの脆弱性警告が99件ある（2026年12月25日時点のDependabot）。

これをAstroの静的サイトとして作り直し、Cloudflare Workersで配信する。ねらいは、本文とページのURLを変えずに古いビルド環境をなくすことと、配信元をCloudflareへまとめて、オーナーが管理するサービスを減らすことである。どちらも、独自ドメインの向け先を切り替えて初めて達成される。

## 範囲外

- 本文の修正（誤字を含む）、翻訳の追加、デザインの刷新。
- CMSや管理画面の導入。本文はこれまで通りGitHubで編集する。
- アクセス解析。現在の設定にあるGoogle AnalyticsのIDは公開中のサイトで動いておらず、引き継がない。
- SNS共有用のメタタグの追加。現在も出力していない。
- GitHubからの自動デプロイ。更新がほとんどないサイトなので、当面はオーナーが手元からデプロイする。GitHubで本文を直しただけでは公開されない。

## 方式

2段階で進める。

- **第1段階**: Cloudflareが発行する確認用URL（`https://digitalcreationism.ymd7.workers.dev`）で公開する。独自ドメインの向け先は変えない。
- **第2段階**: `digitalcreationism.com`の向け先をNetlifyからCloudflareへ切り替える。ドメインの管理アカウントを確認できた後に行う。

### 公開するページ

次の8ページを、同じURL、`lang`、`title`、`description`で出力する。

| URL | lang | title | カバーの見出し | 本文 | プロジェクト紹介 |
|---|---|---|---|---|---|
| `/` | en | Digital Creationism | あり | なし | あり |
| `/en/` | en | Digital Creationism | あり | あり | あり |
| `/ja/` | ja | デジタル創造論 | あり | あり | あり |
| `/ru/` | ru | Цифровой креационизм | あり | あり | あり |
| `/fi/` | fi | Digitaalinen kreationismi | あり | あり | あり |
| `/en/genesis/` | en | Genesis \| Digital Creationism | なし | あり | なし |
| `/ja/genesis/` | ja | 創世記 \| デジタル創造論 | なし | あり | なし |
| `/fi/genesis/` | fi | Genesis \| Digitaalinen kreationismi | なし | あり | なし |

- カバーは、画面上部に出る白い枠のことで、見出し、ハッシュタグ、言語リンクを載せる。
- `description`は言語ごとに共通で、公開中のHTMLの値を使う。
- `genesis`の3ページは言語トップの本文と重複し、`/fi/genesis/`の本文は英語のままである。ロシア語版は現在も存在しない。内容の判断は範囲外なので、そのまま移す。
- 存在しないURLには、ステータス404で、現在と同じ文言と構成のページ（カバーなし、英語）を返す。
- `/images/img_ogp.png`、`/images/img_ogp_ja.png`、`/images/img_ogp_ru.png`、`/favicon.ico`は同じURLで残す。

### ファイル構成

| 置き場所 | 役割 |
|---|---|
| `src/content/pages/` | カバーの見出しと本文。`en/genesis/index.md`が`/en/genesis/`になる |
| `src/content/about/` | プロジェクト紹介。言語ごとの4つと、`/`用の`home.md` |
| `src/locales.ts` | 言語ごとのサイト名と`description` |
| `src/pages/`、`src/layouts/`、`src/styles/` | ページの生成、404ページ、共通の枠、素のCSSに直したスタイル |
| `src/assets/` | WebPにした背景画像 |
| `public/` | 加工せず配信するファイル（favicon、共有用画像、`_headers`） |

VuePress独自の`::: slot`記法はAstroにないので、内容を次のように移す。文章は変えず、引用符などを自動変換するAstroの機能も切る。

- カバーの見出しは、Markdown先頭の設定（frontmatter）に書く。1行目と、大きく出す2行目を別の項目にする。
- `/`用の`index.md`は本文がないので、frontmatterだけを持つ。
- `home.md`の`:)`は、VuePressが絵文字に変換していたので、絵文字（😃）を直接書く。ほかのページの`:)`はコード表記なので、そのまま移す。

### 見た目

現在のCSSの値をそのまま移す。変えるのは次の点だけである。

- 幅520px未満の画面で、カバーが画面からはみ出す不具合を直す（最小幅を画面幅までに制限する）。
- 見出しにマウスを載せたときに出る`#`リンクをなくす。見出しの`id`も一部変わる。
- 1.9MBあるJPEGの背景画像をWebPに変えて軽くする。

書体は今と同じくGoogle Fontsから読み込む。

### Cloudflareの構成

全ページをビルド時に生成するので、Workersの静的アセット配信だけを使い、サーバー側のコードもブラウザ用のJavaScriptも置かない。Astro用のCloudflareアダプタも入れない。

ツールはAstro 7、Cloudflareの公式CLIである[`cf`](https://developers.cloudflare.com/cf/)、npmを使い、`package-lock.json`で版を固定する。サーバー側のコードがない構成では`cf deploy`がビルド出力を自動で見つけないので、`cf deploy ./dist`と配信するディレクトリを指定する。`cf`の設定ファイル`cloudflare.config.ts`には次を書く。

| 設定 | 値 | 意味 |
|---|---|---|
| `name` | `digitalcreationism` | Workerの名前 |
| `assets.htmlHandling` | `auto-trailing-slash` | 現在の言語リンクは`/en`の形なので、`/en/`へ転送する |
| `assets.notFoundHandling` | `404-page` | 404ページを返す |
| `domains` | 第2段階で`['digitalcreationism.com']` | 独自ドメイン。設定すると、確認用URLは既定で無効になる |

`public/_headers`では次を指定する。

- 全ページ: `Strict-Transport-Security: max-age=31536000`（現在と同じ値）。
- `/_astro/*`（内容が変わると名前も変わるファイル）: 1年間のキャッシュ。
- 確認用URLのホスト名だけ: `X-Robots-Tag: noindex`。検索結果に出るのを防ぐ。

### 第1段階で今のサイトを守る

Netlifyはこのリポジトリと連携しており、公開対象のbranchが更新されるとビルドが走る。VuePressを消した状態でビルドされると、想定外の内容で公開される恐れがある。そのため、**Netlifyの自動ビルドを停止するまで、`develop`と`master`へはマージしない**。デプロイは作業branchから行えるので、停止を待つ必要はない。

停止から第2段階の完了までは、本文を直しても`digitalcreationism.com`には反映されない。本文は2019年から変わっていないため、この制約を受け入れる。

### 独自ドメインの切り替え（第2段階）

DNSは現在ムームードメインのネームサーバーが応答している。Workersに独自ドメインを割り当てるには、ドメインをCloudflareのゾーンとして登録し、ネームサーバーをCloudflareへ変える必要がある。詳しい手順は実施が決まった時に公式文書で確かめてIssueへ書き、次の条件を守る。

- 今のDNSレコードを、Cloudflareのプロキシを通さない「DNSのみ」の設定で先に写してから、ネームサーバーを変える。反映中もNetlifyのサイトが表示され続ける。
- ゾーンの証明書が有効になってから、Workerへ切り替える。現在のサイトはHSTSを送っており、最近訪れたブラウザはHTTPSでしか接続しない。
- ルートドメインのレコードを入れ替える間の短い停止は許容する。
- `www`は、今と同じく`https://digitalcreationism.com`へ301転送する。Netlifyに頼らないよう、Cloudflareのリダイレクトルールへ移す。
- 戻すときは、`domains`を設定から外して割り当てを解除し、写しておいたDNSレコードに戻す。Netlifyのサイトは、切り替えから2週間は消さない。

## 却下案

| 案 | 却下した理由 |
|---|---|
| 公開中のHTMLをそのまま配信する | Markdownの原本と公開物が切り離され、本文を直すたびに生成済みのHTMLを手で編集することになる |
| Astroで作り直し、Netlifyのまま配信する | ドメインの切り替えは不要になるが、切り替え後もNetlifyのアカウントと設定の管理が残る |
| VuePress 1のままCloudflareへ移す | 古い依存パッケージと警告が残り、目的を果たせない |
| VuePress 2へ上げる | テーマの書き直しが必要になる。8ページの静的サイトにVueの実行環境は要らない |
| Cloudflare Pagesを使う | このサイトに必要な機能に差はなく、Cloudflareが新規に勧めるWorkersを避ける理由がない |
| デプロイにWranglerを使う | 同じことができるが、Cloudflareは新規の案件に`cf`（正式版）を勧めている。試作で、この構成が`cf`で通ることも確認した |

## リスク

| リスク | 対応 |
|---|---|
| ドメインの管理アカウントが見つからない | 切り替えに進めず、目的は達成されない。登録期限（2027年10月26日）を過ぎるとドメインを失うので、2027年6月末までに見つからなければレジストラへ照会する |
| 移行で本文が欠ける | 公開中のHTMLと新しいHTMLをスクリプトで比べる（第1段階の手順3） |

## 実装手順

### 第1段階

1. 本文と画像を`git mv`で新しい置き場所へ移し、「方式」の構成でサイトを作る。残った`books/`と`yarn.lock`は消す。`.gitignore`のVuePress用の行は、`dist/`、`.astro/`、`.cloudflare/`に置き換える。
2. `astro check`とビルドを通し、`npm audit`でcriticalとhighの警告がないことを確認する。
3. `astro preview`でローカルに配信し、公開中のサイトと比べる。
   - 8ページの`lang`、`title`、`description`、表示される文字列、リンク先が、使い捨てのスクリプトによる比較で一致する（見出しの`#`リンクと、連続する空白の数を除く）。
   - 幅1280pxと390pxのスクリーンショットを目視で比べ、「見た目」に挙げた変更点のほかに違いがない。
4. README.mdに、開発・編集・デプロイの手順を書く。
5. オーナーが`cf auth login`でログインした後、`npm run deploy`でビルドとデプロイを行う。確認用URLで手順3の比較をもう一度行い、あわせて次を確かめる。
   - `/en`が`/en/`へ転送され、存在しないURLが404を返す。
   - 同じURLで残す4つのファイルが取得できる。
   - `_headers`の3項目が効いている。
6. オーナーがNetlifyの自動ビルドを停止した後、`develop`へマージする。Netlifyで新しいビルドが走らないことを確かめてから、`master`へマージする。`digitalcreationism.com`の表示が変わらず、旧依存の警告が消えたことを確認する。

### 第2段階

「独自ドメインの切り替え」の条件に沿って実施する。切り替えた直後に、独自ドメインで第1段階の手順5の確認（`noindex`を除く）を行い、`www`の301転送も確かめる。2週間後に同じ確認が通れば、オーナーがNetlifyのサイトを削除する。
