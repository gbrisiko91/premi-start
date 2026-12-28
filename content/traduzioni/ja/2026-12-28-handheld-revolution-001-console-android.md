---
titolo: "Android携帯ゲーム機の最新情報：Retroid Pocket Flip 3、GameNative、Dolphin 2612"
titolo_seo: "Android携帯ゲーム機：Flip 3、GameNative、Dolphin 2612"
sommario: "Android携帯ゲーム機の12月21日から27日のニュース。Retroid Pocket Flip 3の価格と仕様、テスト版のGameNative 1.4.3、Dolphin 2612の変更点をまとめた。"
parola_chiave: "Android携帯ゲーム機"
slug: "handheld-revolution-001-android-handhelds"
alt_immagine: "画面と操作ボタンを備えたAndroid携帯ゲーム機 Logitech G Cloud"
crediti_immagine: "TaurusEmerald / Wikimedia Commons / CC BY-SA 4.0 (サイズ変更)"
---

2026年12月21日から27日の週、**Android携帯ゲーム機**には3つのニュースがあった。Retroidが**Retroid Pocket Flip 3**の価格と仕様を公開し、**GameNative**はテスト版の1.4.3を、エミュレーターの**Dolphin**はRelease 2612を公開した。本記事は、Android携帯機とARMゲーミングを扱う週刊まとめ「SC | Handheld Revolution」の第1号だ。内容は公式情報に基づいており、本体と2つのアプリを編集部で試してはいない。

*カバー画像は参考用のLogitech G Cloudであり、Retroid Pocket Flip 3ではない。 TaurusEmerald, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Logitech_G_Cloud.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (サイズ変更).*

## Retroid Pocket Flip 3の価格、仕様、予約開始日

Pocket Flip 3は、6インチのAMOLED画面（1080p、120Hz）を備えた折りたたみ式の携帯機だ。[Retroidの公式ページ](https://www.goretroid.com/collections/retro-game-system/products/retroid-pocket-flip-3-handheld)によると、プロセッサはQCS8550、GPUはAdreno 740、RAMは12GB。アクティブ冷却と5,500mAhのバッテリーを備え、OSはAndroid 13となる。

定価は米ドルで示されている。

- Base（128GB）：289ドル
- Pro（256GB）：329ドル
- Max（512GB）：369ドル

コード「FLIP3SAVE$10」を使うと、どのモデルも10ドル引きになる。送料は注文時に計算され、発送は1月下旬に始まる。

予約開始は米国東部時間12月28日20時30分、日本時間では12月29日10時30分だ。この時刻は、RetroidのDiscordでの告知を引用した[Retro Handhelds](https://retrohandhelds.gg/retroid-pocket-flip-3-pre-orders-open-on-december-28-starting-at-279/)が伝えている。12月28日の確認時点では、ストアに「Sold out」と表示されていた。

## GameNative 1.4.3：AndroidでPCゲームを動かすアプリのテスト版

GameNativeは、Steam、Epic、GOGなどのライブラリにあるWindows用ゲームをAndroidで動かすアプリだ。[12月25日公開の1.4.3](https://github.com/utkarshdalal/GameNative/releases/tag/v1.4.3-prerelease)はプレリリースで、まだテスト段階にある。

リリースノートによると、Social Clubの更新後に動かなくなっていたRockstarのゲームが、GTA VやRed Dead Redemption 2を含めて再び動くようになった。Rocket LeagueはAnti-Cheatモードで動作する。このモードはほかのEpicのゲーム26本でも有効になったが、開発者はすべてをテストしたわけではないと記している。[gHacks](https://www.ghacks.net/2026/12/26/gamenative-prerelease-anti-cheat-rockstar-games-android/)によると、GameNativeはゲームが正式にサポートしていない端末でAnti-Cheatモードを使うと、アカウントが停止される可能性があると警告している。

ゲームを動かす環境である「コンテナ」は、新規作成時の標準がProton 11.0-3になった。既存のコンテナには「Newer components」ボタンが用意されている。アップスケーリング機能のNeuralScaleは、Odin 3、Retroid Pocket Nova、Pocket 6でroot権限なしにNPUを使える。

## Dolphin 2612、Snapdragon搭載機の描画不具合に対処

![Dolphinエミュレーターの青いロゴ](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Dolphin_Emulator_Logo_Refresh.svg/960px-Dolphin_Emulator_Logo_Refresh.svg.png "バージョン2407で導入されたDolphinのロゴ。 MayImilae, Wikimedia Commons, CC BY-SA 4.0 (ラスター化).")

*出典: MayImilae, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dolphin_Emulator_Logo_Refresh.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (ラスター化).*

ゲームキューブとWiiのエミュレーター[Dolphin 2612](https://dolphin-emu.org/blog/2026/12/25/dolphin-progress-report-release-2612/)で最も役立つ変更は、Adrenoドライバーに関するものだ。Snapdragon 8 Eliteで最初に現れ、その後ドライバーを更新したほかの端末にも広がった不具合により、『Luigi's Mansion』などの描画が崩れていた。この対処による性能低下は約2%だ。

Android版では、どのメーカーのGPUでもカスタムドライバーを読み込めるようになり、早送りなどのショートカットを物理ボタンに割り当てられるようになった。コードの再コンパイルによるカクつきも減ったが、『Rogue Squadron II』のテストでは、ARM64での改善幅はx86-64より小さい。Android版は[ダウンロードページ](https://dolphin-emu.org/download/)で入手できる。

Dolphinのフォーラム会員は、メールでパスワードを再設定する必要がある。サイトのホスティング事業者が不正アクセスを受けたためで、チームはユーザーデータが侵害された形跡はないとしている。

エミュレーションよりもオリジナルのカートリッジで遊びたい人は、[携帯型メガドライブ「Hyperkin Mega95」の記事](/articoli/hyperkin-mega95-mega-drive-portatile/)も読んでほしい。
