export const brand = { name: 'てがみウェブ', en: 'Tegami Web', mascot: 'ポッポ' }

export const nav = [
  ['service', 'サービス'], ['works', '制作事例'], ['price', '料金プラン'],
  ['flow', '制作の流れ'], ['faq', 'よくある質問']
]

export const plan = { initial: 0, monthly: 9800, pages: 5, updates: 8, months: 3 }
export const yen = (n:number) => n.toLocaleString('ja-JP')
export const rate = '初期費用'+yen(plan.initial)+'円、月額'+yen(plan.monthly)+'円（税込）'
export const mail = 'tegamiweb06@gmail.com'
export const channels = [
  {name:'メール', id:mail, href:'mailto:'+mail},
  {name:'LINE公式アカウント', id:'@824uvcry', href:'https://line.me/R/ti/p/@824uvcry'},
  {name:'Instagram', id:'@tegamiweb', href:'https://www.instagram.com/tegamiweb/'}
]
export const draft = 'こんにちは。月額'+yen(plan.monthly)+'円のワンプランについて相談したいです。\n何から準備すればよいですか？'
const card='クレジットカード'
const billing='（Stripeによる毎月自動引き落とし）'
export const terms = {
  extraPages: (plan.pages+1)+'ページ以上は別途お見積もりします。',
  domain: 'サーバー管理費と独自ドメイン（.com／.net）の維持費を含みます。.jp などの特殊ドメインは、年額の差額のみ実費でご負担いただきます。',
  updates: '営業時間やスケジュールの変更、文章の修正、写真の差し替えなど。大幅なページ追加やリニューアルは別途ご相談ください。',
  excluded: 'ネットショップ（EC）機能、会員制サイト、複雑な予約システムの開発、既存ドメインのメールサーバー（MXレコード）移管は対象外です。',
  payment: '初稿（デザイン案）をご確認いただき、ご納得いただいてからご契約・お支払いとなります。初稿の時点でのキャンセルは無料です。',
  card, billing, method: card+billing,
  period: '最低契約期間は'+plan.months+'ヶ月です。',
  earlyCancel: plan.months+'ヶ月未満で解約される場合は、残りの月数分を精算いただきます。',
  cancel: (plan.months+1)+'ヶ月目以降は、解約希望月の前月末までにご連絡いただくと、違約金はかかりません。',
  transfer: '最低契約期間の満了後、ご希望に応じてドメイン移管手続きに対応します。移管事務手数料がかかり、移管先の費用はお客さまのご負担です。',
  site: '解約と同時にサイトの公開を終了します。サイトデータ一式は譲渡対象外です。'
}

export type Work = {title:string; category:string; file:string; alt:string; description:string; concept:boolean}
export const works:Work[] = [
  { concept:true, title:'麦と朝', category:'カフェ・ベーカリー', file:'bread', alt:'小麦の穂と香ばしく焼けたパン',
    description:'パンの皮に残る粉がよく見えるところまで、写真をぐっと寄せました。文字は、小麦の穂と重ならない左下に置いています。' },
  { concept:true, title:'mizu hair', category:'ヘアサロン', file:'hair', alt:'窓際にスタイリングチェアが並ぶサロン',
    description:'椅子が一列に並ぶ店内の静けさを残したくて、写真は白黒に。店名の後半だけを斜体にし、髪が流れるような曲線をつくりました。' },
  { concept:true, title:'稜線建築設計', category:'建築設計事務所', file:'house', alt:'夕暮れの庭に明かりが漏れるモダンな住宅',
    description:'家の表情がよくわかる、明かりが灯り始めた時間の写真を選びました。軒の水平な線に合わせて、事務所名を画面の下に大きく置いています。' }
]
export const flow = [
 ['お問い合わせ・ご相談','まずは、ホームページを作りたいと思ったきっかけをお聞かせください。'],
 ['ヒアリング','載せたい内容を伺い、ページ構成と費用、公開までの日程をご提案します。'],
 ['写真や文章の共有','お手元の写真や資料をもとに、載せる内容を整理します。'],
 ['初稿の確認','デザイン案をご覧いただき、気になるところをお聞かせください。この時点でのキャンセルは無料です。'],
 ['ご契約・お支払いと制作','初稿にご納得いただいてから、ご契約とお支払いへ。スマホでも見やすいページに仕上げます。'],
 ['公開・運用スタート','最終確認のあとに公開します。更新のご依頼はメールやLINEでどうぞ。']
]
export const questionGroups = [
 {title:'制作について', items:[
 ['知識がなくても頼めますか？','はい。たとえば、お客さまからよく電話で聞かれることはありますか？ その答えをページに載せるところから始められます。'],
 ['写真や原稿はいつ必要ですか？','ご相談の時点では不要です。掲載内容が決まったら、必要なものと準備の時期をお伝えします。'],
 ['制作にはどのくらいかかりますか？','開店日など、間に合わせたい日をお知らせください。ページ数と写真・原稿の準備状況を伺い、初稿と公開の予定日をお見積もり時にお伝えします。'],
 ['どんな業種に対応していますか？','飲食店や美容室、個人のクリエイターから企業まで、幅広くご相談いただけます。サービスの紹介に特化した縦長のページ（LP）も制作します。']
 ]},
 {title:'料金と更新について', items:[
 ['月額料金には何が含まれますか？',rate+'のワンプランです。最大'+plan.pages+'ページの制作、スマホ対応、基本の検索対策（SEO）、お問い合わせ導線、月最大'+plan.updates+'回の更新に加え、'+terms.domain],
 ['更新はどう頼めばいいですか？','「今月の定休日を変更したい」「この写真に替えてほしい」など、メールやLINEでお知らせください。月に最大'+plan.updates+'回まで対応します。大幅なページ追加やリニューアルは別途ご相談ください。'],
 ['今のドメインは使えますか？','今のアドレスと管理会社をお知らせください。メールサーバー（MXレコード）の移管は承っていません。そのドメインでメールをお使いの場合、メールが止まるのを防ぐため、新しいドメインでの運用をご提案することがあります。'],
 ['追加費用がかかるのはどんな場合ですか？',terms.extraPages+' .jp などの特殊ドメインは年額の差額のみ実費です。大幅なページ追加やリニューアルについては、内容を伺って費用をご案内します。'],
 ['ネットショップや予約システムも作れますか？',terms.excluded],
 ]},
 {title:'ご契約について', items:[
 ['支払いはいつからですか？ 初稿で断れますか？',terms.payment+' お支払い方法は'+terms.method+'です。'],
 ['最低契約期間と解約方法を教えてください。',terms.period+terms.earlyCancel+' 解約をご希望の際は、希望月を添えてお問い合わせ窓口までご連絡ください。'+terms.cancel],
 ['解約後、ドメインやサイトは引き継げますか？',terms.transfer+terms.site]
 ]}
]
