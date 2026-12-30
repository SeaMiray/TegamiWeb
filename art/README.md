# 配達鳥「ポッポ」と小物の原稿

Blender 4.3.2 の Python API でモデリングし、Cycles でレンダリングしました。各モデルは開いて直接編集できます。プロジェクト内の素材はすべてローカル参照です。

| 原稿 | モデルと使いどころ |
| --- | --- |
| [poppo.blend](poppo.blend) | 赤い制帽、金の封筒章、左右の羽、くちばし、ハートの封、紺のかばん、足のある配達鳥。ファーストビューと相談欄に登場します。 |
| [cloud.blend](cloud.blend) | かたまりをボクセルで融合し、角をなめらかにした雲。重なりを抑えて余白をつくります。 |
| [letter.blend](letter.blend) | 紙の重なりと赤い封を分けた立体封筒。制作の流れと料金診断に使います。 |
| [shop.blend](shop.blend) | 紺色の窓枠と赤白のひさしがある小さな店舗。サービス紹介に使います。 |
| [coin.blend](coin.blend) | 縁を盛り上げた真鍮色のコイン。料金用の予備素材です。 |
| [airmail.blend](airmail.blend) | ポッポが操縦する赤い郵便飛行機。プロペラ、羽、車輪、封筒のマークを別々に編集できます。 |
| [post.blend](post.blend) | 丸い赤ポスト。制作の流れに登場します。 |

## 調整のポイント

正面は +Z 側、画面上は +Y、カメラは (0, 0, 12) 付近の平行投影です。Z 軸を上とする一般的なセットと異なるので、既存原稿のカメラビューから確認してください。左上の暖色キー、右前の寒色フィル、背面の縁取り、下からの弱い反射光に空色のワールドを合わせました。カラーマネジメントは Khronos PBR Neutral、背景透過です。

配達鳥の原点は胴体付近です。制帽は曲線断面を回転して成形し、眼やくちばしが封筒に隠れない位置で傾けました。白い本体の粗さは約0.41、制帽は約0.40です。金具や瞳は反射を強め、布や紙には微細な凹凸を加えています。羽は Wing -1、Wing 1 の親から回転します。

## 再制作

通常のサイト開発では実行不要です。以下はプロジェクトのルートで実行します。スクリプトから再構築すると同名の .blend が上書きされるため、手作業で直した原稿は先に別名で保管してください。原稿を直接編集した場合、書き出し PNG だけを差し替えて最後の変換を実行できます。

```powershell
New-Item -ItemType Directory -Force .research
$blender = '.\.research\blender-4.3.2-windows-x64\blender.exe'
& $blender -b -t 3 -P art/studio.py -- final
& $blender -b -t 3 -P art/studio.py -- props
& $blender -b -t 3 -P art/studio.py -- wings
node art/pack.mjs
```

この作業環境の .research 内にポータブル版があります。配布用ZIPにはアプリ本体を含めていません。別環境では $blender にお手元の Blender 実行ファイルのパスを指定します。出力名は `.research/poppo.png`、各小物の名前と同名の PNG、`.research/wing1.png` から `wing12.png` です。羽ばたきは12段階の肩の回転と胴体の傾き・上下移動をレンダリングし、ブラウザで往復再生します。静止画用の .blend にキーフレームはありません。

## スクロール用の立体アニメーション

```powershell
& $blender -b -t 3 -P art/choreography.py -- fly hello shop post
& $blender -b -t 3 -P art/airmail.py -- full
node art/atlas.mjs
```

[動きの原稿](choreography.py) で鳥の翼、足、顔、店舗の屋根とひさし、手紙とポストを動かします。studio.py から形状、材質、照明を読み込みます。店舗だけを変更する場合は、choreography.py の引数に `-- shop` を指定し、`node art/atlas.mjs shop` で変換します。[飛行機の原稿](airmail.py) だけを変更した場合は2行目と `node art/atlas.mjs plane` を実行します。24枚目の姿勢を編集用の .blend として保存します。

出力は .research/animation 内の透過 PNG です。配達鳥の飛行52枚と挨拶20枚、店舗32枚、郵便飛行機48枚、投函44枚を [変換スクリプト](atlas.mjs) が4列の WebP にまとめます。飛行の前半24枚にはスマートフォン向けの小さな画像も用意しました。画像は public/motion に同梱しています。フレーム数や区切りを変える場合は [再生処理](../src/journey.ts) も合わせて変更します。

[封筒と配達鳥](delivery.py) は同じスタジオで別途レンダリングします。封筒40枚のうち9、17、25枚目が各質問の静止位置、40枚目が封をした状態です。配達鳥32枚のうち20枚目まで鳥が手紙を持ち、21枚目からサイト側で手紙を切手の位置へ移動します。

```powershell
& $blender -b -t 3 --python-exit-code 1 -P art/delivery.py -- paper courier
node art/atlas.mjs paper courier
```

4322 番のプレビューを起動し、`npm.cmd run qa:delivery` で診断の未回答・回答後、手紙とボタンの重なり、FAQ、下書きと視差効果の軽減設定を確認できます。

確認用動画は 4322 番のプレビューを起動し、FFmpeg を PATH または環境変数 FFMPEG に設定してから `node art/film.mjs` と `node art/film.mjs phone` で再収録できます。冒頭から相談欄までを続けてスクロールした約26秒の確認動画です。動画ファイルはサイトには読み込まれません。

## 差し替え用の仕様

- 配達鳥は正方形・透過の1500px以上を推奨します。顔は少し左向き、両翼は広げた状態で画面幅の約90%に収めます。白い翼が空色から浮き出るよう、下面にごく薄い寒色を残します。
- 羽ばたき用は864px角で同じ中心を使います。静止画の平行投影スケール5に対し、連番は5.57です。表示時の拡大率111.4%は src/style.css の .sequence に対応します。モデル更新時は連番も同じ造形に合わせます。
- 小物は512〜800px角の透過 PNG から WebP に変換し、背景色と床影は焼き込まずに配置します。サイトの画像パスは public/images です。
- 将来リアルタイム表示を試すなら、編集用 .blend と配信用 GLB 2.0 に分けます。鳥の胴、頭、羽、足、かばん、手紙を分離し、肩と足首に回転軸を置きます。3万〜5万三角形、1KのPBRテクスチャ、2MB程度を初期目標とし、静止画をフォールバックとして残す想定です。現行ページへの GLB 読み込みは未実装です。
