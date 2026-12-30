# てがみウェブ ｜ Project 02

個人・お店・小規模な会社向けのホームページ制作と月額保守を紹介するサイトです。

[てがみウェブを開く](https://tegamiweb.pages.dev/)

**Cloudflare Pages**　`SeaMiray/TegamiWeb` の `main` にプッシュすると、Cloudflare が自動でビルドし、成功した時点でサイトを更新します。GitHub Actions の完了を待つ必要はありません。独自ドメインでの最終公開直前まで、全ページで `noindex,nofollow` を維持します。

Cloudflare Pages のプリセットは Astro、ルートディレクトリは空欄、ビルドコマンドは `npm run build`、出力先は `dist` です。Node.js のバージョンは [`.node-version`](.node-version) で指定しています。ドメイン直下に配信するため、環境変数 `PAGES_BASE` は設定しません。

**GitHub Pages**　[既存のワークフロー](.github/workflows/pages.yml) も `main` へのプッシュで独立して動作します。こちらでは `actions/configure-pages` が返すパスを `PAGES_BASE` に指定します。

**ローカルで確認**　[本番ビルドのローカルプレビュー](http://127.0.0.1:4322/)　／　[編集用サーバー](http://127.0.0.1:4321/)

[PC](docs/desktop.png)　[スマートフォン](docs/mobile.png)　[ノートPC](docs/laptop.png)　[タブレット](docs/tablet.png)　[PC全体](docs/desktop-full.jpg)　[スマートフォン全体](docs/mobile-full.jpg)

[制作意図と検証記録](docs/review.md)　／　[3Dモデルと書き出し](art/README.md)　／　[編集用の配達鳥](art/poppo.blend)

| 変更箇所 | PC | スマートフォン |
| --- | --- | --- |
| 制作室の紹介 | [街並みと挨拶](docs/service-desktop.png) | [同左](docs/service-mobile.png) |
| 配達鳥の着地 | [屋根の上](docs/landing-1440.png) | [同左](docs/landing-390.png) |
| 夜の港町 | [郵便飛行機](docs/port-1440.png) | [同左](docs/port-390.png) |
| 手紙と切手 | [降下中](docs/chute-1440.png) | [料金表](docs/stamps-390.png) |
| 第4稿のスクロール | [PC動画](docs/scroll.mp4) | [スマホ動画](docs/scroll-mobile.mp4) |
| ワンプラン | [料金とサービス内容](docs/price-desktop.png) | [同左](docs/price-mobile.png) |
| 相談用の便箋 | [連絡先と下書き](docs/contact-desktop.png) | [同左](docs/contact-mobile.png) |

## プレビューを再起動する

Windows、Node.js 24.23.0、npm 11.21.3 で確認しました。プロジェクト直下の PowerShell で実行します。ZIP から展開した場合は、最初に `npm.cmd ci` でロックファイルの依存関係を復元します。この作業フォルダには導入済みです。

```powershell
npm.cmd run dev -- --host 127.0.0.1 --port 4321
```

ブラウザで [編集用ページ](http://127.0.0.1:4321/) を開きます。編集内容は自動反映されます。停止操作は Ctrl+C です。別の端末で本番相当の静的出力を確認する場合は次を実行します。

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4322
```

確認先は [本番相当のページ](http://127.0.0.1:4322/) です。起動中のポートに重ねて起動すると別ポートが割り当てられることがあります。その際は端末の表示を確認してください。静的ファイルは `dist/` にまとまります。ルート相対パスのため HTTP サーバー経由で閲覧します。

## まず触ってみるところ

1. 配達鳥をクリックまたはタップすると、あいさつして羽ばたきます。右下の一時停止ボタンでサイトの装飾モーションを止められます。
2. ゆっくり下にスクロールすると、配達鳥が店の屋根に降ります。着地するとポッポが黒猫に片翼を振ります。鳥を押すともう一度あいさつします。坂を走る郵便車や、制作の流れにある赤いポストも、上下のスクロールに合わせて動きます。
3. 制作事例は左右の矢印、指のスワイプで切り替え、画像を選ぶと拡大できます。「PC」「スマホ」で同じ事例のレイアウトを切り替えられます。Esc で戻れます。
   下にスクロールすると、制作事例の紺色が港の夜空へと続きます。飛行機が落とした手紙は料金表の脇を降り、制作・管理・更新の切手を残します。
4. [料金プラン](http://127.0.0.1:4322/#price) の契約条件を読み進めると封筒に便箋が入り、封をした手紙が赤いポストに入ります。「相談する」でお問い合わせに移動し、空の便箋にワンプランの相談文を入れます。
5. FAQ の下まで進むとポッポが戻り、手紙を便箋の切手に届けます。下書きをコピーして、メール・LINE・Instagram のいずれかに貼り付けて送れます。サイト上での送信・自動保存はありません。

## 更新する場所

| 編集内容 | ファイルと方法 |
| --- | --- |
| 屋号 | [src/data.ts](src/data.ts) の `brand.name` と `brand.en`。日本語名はタイトル、概要、ヘッダー、サービス紹介、フッターに反映されます。鳥の仮名は `mascot` です。手紙を使わない屋号にした場合はサービス見出しと配達モチーフも再検討します。 |
| ロゴ・配色 | [public/mark.svg](public/mark.svg) はロゴとファビコンの共通原稿です。[src/style.css](src/style.css) 冒頭の `:root` で色と書体を変更できます。 |
| 料金・内容 | [src/data.ts](src/data.ts) の `plan` に月額 `monthly`、初期費用 `initial`、最大ページ数 `pages`、月の更新回数 `updates`、最低契約月数 `months` を指定します。料金ページ、FAQ、特商法表記の共通条件は `terms` にあります。 |
| お問い合わせ・法務 | `src/data.ts` の `mail`、`channels`、`draft` が窓口と相談文です。フッターは [Foot.astro](src/components/Foot.astro)、法務ページは [privacy.astro](src/pages/privacy.astro) と [law.astro](src/pages/law.astro) です。 |
| 制作事例 | `public/images/` に横長の WebP を置き、`src/data.ts` の `works` にタイトル、業種、拡張子を除いたファイル名、代替テキスト、解説を登録します。許諾済みの実案件は `concept: false` で画像をそのまま掲載できます。例示用の文字組みは [Works.astro](src/components/Works.astro) にあります。 |
| 流れ・FAQ | `src/data.ts` の `flow` と `questionGroups` に見出しと本文をまとめました。ステップの封筒と紙飛行機の動きは [src/return.ts](src/return.ts) にあります。 |
| サービス・便箋 | [Service.astro](src/components/Service.astro) に挨拶と店舗、[Channels.astro](src/components/Channels.astro) に窓口、[Postmark.astro](src/components/Postmark.astro) に消印があります。[src/client.ts](src/client.ts) が動きの設定や下書きを制御します。 |
| スクロール | [src/journey.ts](src/journey.ts) が進捗と座標を計算し、[src/motion.css](src/motion.css) を通して動かします。街道と郵便車は [Road.astro](src/components/Road.astro) で描きました。港は [Harbor.astro](src/components/Harbor.astro)、切手は [Price.astro](src/components/Price.astro)、雲と紙飛行機は [Return.astro](src/components/Return.astro) にあります。飛行機と手紙の経路は [src/airmail.ts](src/airmail.ts)、見た目は [src/passage.css](src/passage.css) で調整できます。 |
| SNS の共有画像 | [art/share.mjs](art/share.mjs) にある見出しと屋号を編集し、`node art/share.mjs` で [共有画像](public/share.jpg) を更新します。独自ドメインへ移行する場合はビルド変数 `SITE_URL` に新しい公開先を指定します。 |
| 3D | [art](art/) の .blend 7点と [再構築スクリプト](art/studio.py) を参照してください。サイトの起動・ビルドに Blender は不要です。 |

### 技術と検証コマンド

Astro 7 の静的出力、TypeScript、CSS、ブラウザ標準のダイアログ、スクロールスナップ、IntersectionObserver を使用しました。表示用の画像と書体は同梱しており、外部APIやWebGLに依存しません。独自ドメインは設定していません。

別ターミナルから、4322番のプレビューに対して次を実行できます。Playwright でローカルの Microsoft Edge を起動します。

```powershell
npm.cmd run qa
npm.cmd run qa:delivery
npm.cmd run screens
node art/sections.mjs
node art/scroll.mjs
node art/passage.mjs
node art/greeting.mjs
```

スクリーンショットは `docs/` に保存されます。実行時の検証記録は [docs/review.md](docs/review.md) を参照してください。日本語は掲載文の文字を収録した WOFF2 を優先し、追加文字は Fontsource の分割ファイルで補います。大量に文章を変えた場合は `npm.cmd run fonts` で再圧縮できます。フォント原本がキャッシュにない場合だけ Google Fonts の公開リポジトリから取得します。通常のビルドでは取得しません。

## 正式受付の前に決めること

- [ ] 正式屋号と商標確認、ロゴ、ドメイン、運営者の表示内容
- [ ] Stripe の契約・決済設定と請求テスト。サイトに掲載しているのは支払い方法の説明のみです。
- [ ] 事業者情報の開示請求への対応手順、ドメイン移管事務手数料の案内方法
- [ ] 更新1回の定義、繰り越し、対応範囲、超過料金、対応時間の目安
- [ ] 写真や文章の準備範囲、修正回数、3DCGなど個別制作の見積もり方、納品範囲、権利関係
- [ ] 実案件の掲載許諾、仮写真の差し替え、制作期間の案内方法
- [ ] メール・LINE・Instagram の実際の送受信テスト
- [ ] 利用規約、個人情報の扱い、必要な事業者表示、解析の要否
- [ ] 正式受付の準備後に noindex の解除、正式URLと共有画像の再確認、検索設定、実機最終確認
