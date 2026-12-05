# Monster Generator iOS アプリ(広告つき・Macなし)

Monster Generator(`shmind369/games` の `games/monster-generator`)を、Capacitor 8 でiOSアプリにしたものです。
Wanderer's Dungeon(`ios-app/`)と同じく、**Macは不要**で、GitHub Actions の macOS 環境でビルド → 署名 → App Store Connect へアップロードします。

- Webアプリの本体は `games` リポジトリにあり、ビルド時にその `main`(または指定したブランチ)を取ってきてアプリに入れます。このリポジトリに入っているのは、iOSの枠(`ios/`)・Capacitorの設定・ビルド手順だけです。
- 広告は Google AdMob(下のバナー + ときどき全画面)。広告の出し方は `games/games/monster-generator/native.js` にあります。
- バンドルID: `com.shmind369.monstergenerator`(Wanderer's Dungeonと同じ Apple Developer のチーム `NHJQ6LPWVG`)

## 動かす順番

### 0. 前提(先に1回だけ)

1. `games` リポジトリの PR(iOSアプリ用の `native.js` などを追加したもの)を **main にマージ**しておく(ビルドはその main から Webアプリを取ります)。
2. プライバシーポリシーを公開する: `https://shmind369.github.io/games/games/monster-generator/privacy.html`(マージ後に見られます)。ページ内の「■」(運営者名・連絡先・制定日)を書き換えてください。

### 1. ビルドできるか確認(署名なし・Apple不要)

GitHub の Actions タブ → **Monster iOS Build (Preview - no signing)** → Run workflow。
iOSシミュレータ用にビルドして、プロジェクトに問題がないことを確かめます。

### 2. Apple 側の準備

1. **Bundle ID の登録**(Apple Developer の Certificates, Identifiers & Profiles > Identifiers > ＋ > App IDs > App): 説明 `Monster Generator`、Bundle ID は Explicit で `com.shmind369.monstergenerator`。ケイパビリティは何も付けなくて構いません。
2. **App Store Connect でアプリを作る**(マイApp > ＋ > 新規App): プラットフォーム iOS、名前(App Storeで他のアプリと重複しない名前)、プライマリ言語 日本語、バンドルID は上で登録したもの、SKU は何でも(例 `monstergenerator`)。

### 3. AdMob の準備(広告を出す前に)

1. https://admob.google.com/ でアプリを登録(iOS、アプリ名、App Store 未公開なら「未公開」で登録可)。**アプリID**(`ca-app-pub-…~…`)が出ます。
2. 広告ユニットを2つ作る: **バナー** と **インタースティシャル**。それぞれ**広告ユニットID**(`ca-app-pub-…/…`)が出ます。
3. 次の3か所を書き換えます(Claudeに「このIDで差し替えて」と渡してもOK):
   - `games/games/monster-generator/native.js` の `banner` と `interstitial`(広告ユニットID)、`testing: false`
   - `monster-ios-app/ios/App/App/Info.plist` の `GADApplicationIdentifier`(アプリID)
   - 子ども向けのアプリとして出す場合は `native.js` の `tagForChildDirectedTreatment: true`
   
   **審査に出す直前まではテスト広告のまま**にしてください(今はGoogleのテスト用IDが入っています)。自分の本番IDで何度も広告を表示・タップすると、アカウント停止の原因になります。

### 4. 署名してアップロード

**Monster iOS Build (Signed + upload to App Store Connect)** → Run workflow。

| 入力 | 意味 |
|---|---|
| `signing` | `automatic`(既定): App Store Connect の API キーで、Xcode がApp IDとプロビジョニングプロファイルを自動で作る(追加のSecretは不要)。<br>`manual`: Wanderer's Dungeon と同じ方式。事前に作ったプロファイルを Secret `IOS_PROVISION_MONSTER_BASE64` に入れておく |
| `games_ref` | Webアプリを取ってくる `games` のブランチ(既定 `main`) |
| `marketing_version` | App Store に表示されるバージョン(既定 `1.0`) |

使うSecret(Wanderer's Dungeon と同じもの。このリポジトリに設定済み): `IOS_P12_BASE64`, `IOS_P12_PASSWORD`, `ASC_API_KEY_P8_BASE64`, `ASC_KEY_ID`, `ASC_ISSUER_ID`。
ビルド番号は実行番号が自動で入るので、何度実行しても重複しません。

成功すると、App Store Connect の TestFlight にビルドが現れます(処理に数分〜数十分かかります)。

`automatic` が失敗した場合(「No signing certificate」「Provisioning profile」などのエラー)は、Actionsのログを見せてもらえれば `manual` に切り替える手順を案内します。

### 5. TestFlight で確認 → 審査に提出

1. TestFlight で自分のiPhoneにインストールして確認(広告が出る・ダブルタップで拡大しない・GLB出力で共有シートが開く、など)
2. App Store Connect で、スクリーンショット・説明文・年齢制限・プライバシーポリシーのURL・「Appのプライバシー」(広告のデータ利用の申告)を入力して、審査に提出

## このフォルダのもの

```
monster-ios-app/
  package.json / package-lock.json   Capacitor 8 と プラグイン(AdMob, Filesystem, Share, StatusBar)
  capacitor.config.json              アプリID・名前・iOS設定
  scripts/build-web.mjs              games リポジトリのWebアプリを www/ にコピー
  ios/                               Xcodeプロジェクト(SwiftPM。アイコン・起動画面・Info.plist を設定済み)
    exportOptions.plist              手動署名用の書き出し設定(プロファイル名 "Monster Generator App Store")
    exportOptions-automatic.plist    自動署名用の書き出し設定
../.github/workflows/
  monster-ios-preview.yml            署名なしのビルド確認
  monster-ios-build.yml              署名 + App Store Connect へアップロード
```

## 変えたいとき

- アプリのアイコン: `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`(1024 x 1024、透過なし)
- アプリの名前(ホーム画面): `ios/App/App/Info.plist` の `CFBundleDisplayName`
- 広告を出す頻度・場所: `games/games/monster-generator/native.js` の設定
- Webアプリ側の変更は `games` に入れて、もう一度ビルドするだけで反映されます(このリポジトリは触らなくてOK)。
