# 公開用サイト（GitHub Pages）

個人開発アプリのプライバシーポリシー・お問い合わせ・`app-ads.txt` を置くサイト。全アプリで共通に使う。

## 公開の手順
1. GitHub で `nametake-lab.github.io` という名前の公開リポジトリを作る（この名前にすると、サイトのトップが `https://nametake-lab.github.io/` になる）
2. このフォルダの中身をそのリポジトリに置いて push する
3. リポジトリの Settings → Pages で、公開元が `main` ブランチのルートになっていることを確認する
4. 数分後に `https://nametake-lab.github.io/pocket-pomodoro/privacy/` が開けることを確認する

## 設定済みの値
| 項目 | 値 |
|---|---|
| サイトのURL | https://nametake-lab.github.io/ |
| 開発者名 | なめたけラボ |
| お問い合わせ | Google フォーム（https://forms.gle/YCqhpjkgrxCSXUDu6） |
| プライバシーポリシーの制定日 | 2026年12月2日（内容を変えたら改定日を足す） |
| コミットの名前・メール | NametakeLab ／ GitHub の noreply アドレス（個人のアドレスを出さない） |

## app-ads.txt
- AdMob が「このアプリの広告枠を売ってよい販売者」を確認するためのファイル。サイトのトップ（ルート）に置く必要がある
- App Store Connect のアプリ情報の「マーケティングURL」または「サポートURL」に、このサイトのURLを入れると、AdMob がこのドメインを見に行く
- 新しいアプリを追加しても、AdMob のアカウントが同じなら、このファイルは変えなくてよい

## アプリを追加するとき
`pocket-pomodoro/` をコピーしてフォルダ名を英字名に変え、内容を書き換える。トップの `index.html` にも追加する。
