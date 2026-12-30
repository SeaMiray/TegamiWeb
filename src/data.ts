export const brand = { name: 'てがみウェブ', en: 'Tegami Web', mascot: 'ポッポ' }

export const nav = [
  ['service', 'サービス'], ['works', '制作事例'], ['price', '料金プラン'],
  ['flow', '制作の流れ'], ['faq', 'よくある質問']
]

export const plans = [
  { name: 'LIGHT', monthly: 4980, initial: 0, pages: 1, updates: 1,
    original: false, motion: '写真がふわっと現れる演出', for: 'お店の地図と営業案内に' },
  { name: 'STANDARD', monthly: 8800, initial: 0, pages: 5, updates: 2,
    original: true, motion: '写真と見出しが順に現れる演出', for: 'メニューやスタッフの紹介に' },
  { name: 'PREMIUM', monthly: 14800, initial: 0, pages: 10, updates: 4,
    original: true, motion: 'スクロールに合わせて動く3D演出', for: '作品をじっくり見せたい方に' }
]
export type Plan = typeof plans[number]
export const yen = (n:number) => n.toLocaleString('ja-JP')
export const features = (p:Plan) => [
  p.pages === 1 ? '1ページ構成' : p.pages+'ページまで',
  '月'+p.updates+'回の更新対応', 'スマートフォン対応', '基本の検索対策（SEO）',
  ...(p.original ? ['オリジナルデザイン'] : []), '演出例：'+p.motion
]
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
 ['デザイン・制作','写真や文字を組み合わせ、スマホでも見やすいページに仕上げます。'],
 ['初稿の確認・修正','実際にページを開いて、気になるところをお知らせください。'],
 ['公開・運用スタート','ご確認後に公開します。その後の更新や管理もお任せください。']
]
export const questions = [
 ['知識がなくても頼めますか？','はい。たとえば、お客さまからよく電話で聞かれることはありますか？ その答えをページに載せるところから始められます。'],
 ['写真や原稿はいつ必要ですか？','ご相談の時点では不要です。掲載内容が決まったら、必要なものと準備の時期をお伝えします。'],
 ['制作にはどのくらいかかりますか？','開店日など、間に合わせたい日をお知らせください。ページ数と写真・原稿の準備状況を伺い、初稿と公開の予定日をお見積もり時にお伝えします。'],
 ['更新はどう頼めばいいですか？','「アクセスのページの地図を、添付したものに替えてください」のようにメールでお知らせください。月の更新回数はプランごとに異なります。'],
 ['どんな業種に対応していますか？','飲食店や美容室、個人のクリエイターから企業まで、幅広くご相談いただけます。サービスの紹介に特化した縦長のページ（LP）も制作します。'],
 ['今のドメインは使えますか？','ご利用中のホームページのアドレスと、管理会社がわかればお知らせください。引き継ぎの可否や費用を確認してご案内します。'],
 ['ほかに費用はかかりますか？','ドメインの取得や、プランの範囲を超えるご希望については、内容を確認したうえで追加費用の有無をお申し込み前にお伝えします。']
]
