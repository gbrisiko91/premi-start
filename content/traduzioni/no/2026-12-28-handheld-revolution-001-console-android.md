---
titolo: "Android-håndholdte: Retroid Pocket Flip 3, GameNative og Dolphin 2612"
titolo_seo: "Android-håndholdte: Flip 3, GameNative og Dolphin 2612"
sommario: "Android-håndholdte, nyhetene fra 21. til 27. desember: priser og spesifikasjoner for Retroid Pocket Flip 3, testversjonen GameNative 1.4.3 og Dolphin 2612."
parola_chiave: "android-håndholdte"
slug: "handheld-revolution-001-android-handholdte"
alt_immagine: "Logitech G Cloud Android-håndholdt med skjerm og integrerte spillkontroller"
crediti_immagine: "TaurusEmerald / Wikimedia Commons / CC BY-SA 4.0 (nedskalert)"
---

I uken fra 21. til 27. desember 2026 kom det tre nyheter om **Android-håndholdte** spillkonsoller: Retroid avslørte priser og spesifikasjoner for **Retroid Pocket Flip 3**, **GameNative** ga ut testversjon 1.4.3, og emulatoren **Dolphin** nådde Release 2612. Dette er første utgave av SC | Handheld Revolution, vår ukentlige oversikt over Android-håndholdte og ARM-gaming. Vi bygger på offisielle kilder: Vi har ikke testet konsollen eller de to appene.

*Illustrativt forsidebilde: Logitech G Cloud, ikke Retroid Pocket Flip 3. TaurusEmerald, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Logitech_G_Cloud.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (nedskalert).*

## Retroid Pocket Flip 3: pris, spesifikasjoner og forhåndsbestilling

Pocket Flip 3 er en sammenleggbar håndholdt konsoll med 6-tommers AMOLED-skjerm, 1080p ved 120 Hz. [Retroids offisielle side](https://www.goretroid.com/collections/retro-game-system/products/retroid-pocket-flip-3-handheld) oppgir QCS8550-prosessor med Adreno 740-GPU, 12 GB RAM, aktiv kjøling, batteri på 5500 mAh og Android 13.

Listeprisene er i amerikanske dollar:

- 289 dollar for Base med 128 GB
- 329 dollar for Pro med 256 GB
- 369 dollar for Max med 512 GB

Koden FLIP3SAVE$10 gir 10 dollar i avslag på alle versjonene. Frakten beregnes ved bestilling, og utsendelsen starter i slutten av januar.

Forhåndsbestillingen åpner 28. desember kl. 20.30 på USAs østkyst, altså kl. 02.30 den 29. desember norsk tid. Tidspunktet kommer fra [Retro Handhelds](https://retrohandhelds.gg/retroid-pocket-flip-3-pre-orders-open-on-december-28-starting-at-279/), som viser til Retroids kunngjøring på Discord. Da vi sjekket den 28. desember, viste butikken "Sold out".

## GameNative 1.4.3: PC-spill på Android, i testversjon

GameNative kjører Windows-spill fra biblioteker som Steam, Epic og GOG på Android. [Versjon 1.4.3 fra 25. desember](https://github.com/utkarshdalal/GameNative/releases/tag/v1.4.3-prerelease) er en forhåndsversjon, så den er fortsatt under utprøving.

Ifølge versjonsnotatene fungerer Rockstar-spillene igjen etter en oppdatering av Social Club, blant dem GTA V og Red Dead Redemption 2. Rocket League kjører med Anti-Cheat-modus, som også er slått på for 26 andre Epic-spill: Utviklerne presiserer at de ikke har testet alle. Ifølge [gHacks](https://www.ghacks.net/2026/12/26/gamenative-prerelease-anti-cheat-rockstar-games-android/) advarer GameNative om at bruk av Anti-Cheat-modus på enheter spillet ikke offisielt støtter, kan føre til at kontoen blir utestengt.

Proton 11.0-3 blir standard for nye containere, altså miljøene spillene kjører i. For eksisterende containere finnes knappen "Newer components". Oppskaleringen NeuralScale kan bruke NPU-en på Odin 3, Retroid Pocket Nova og Pocket 6 uten root-tilgang.

## Dolphin 2612 retter grafikken på Snapdragon-brikker

![Blå logo for Dolphin-emulatoren](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Dolphin_Emulator_Logo_Refresh.svg/960px-Dolphin_Emulator_Logo_Refresh.svg.png "Dolphin-logoen som ble introdusert i versjon 2407. MayImilae, Wikimedia Commons, CC BY-SA 4.0 (rasterisert).")

*Kilde: MayImilae, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dolphin_Emulator_Logo_Refresh.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (rasterisert).*

Den nyttigste nyheten i [Dolphin 2612](https://dolphin-emu.org/blog/2026/12/25/dolphin-progress-report-release-2612/), emulatoren for GameCube og Wii, gjelder Adreno-driverne. En feil som dukket opp med Snapdragon 8 Elite, og senere på andre enheter med oppdaterte drivere, ødela grafikken i spill som Luigi's Mansion. Rettelsen koster rundt 2 % av ytelsen.

På Android kan du nå laste inn egendefinerte drivere for GPU-er fra alle produsenter og legge snarveier på fysiske knapper, for eksempel for hurtigspoling. Det blir også mindre hakking fra rekompilering av kode, men gevinsten er mindre på ARM64 enn på x86-64 i testen med Rogue Squadron II. Android-versjonen ligger på [nedlastingssiden](https://dolphin-emu.org/download/).

Medlemmer av Dolphin-forumet må tilbakestille passordet via e-post. Leverandøren som drifter nettstedet, har hatt et datainnbrudd: Teamet sier at det ikke har tegn til at brukerdata er kompromittert.

Foretrekker du originale kassetter framfor emulering, kan du lese artikkelen vår om [Hyperkin Mega95, den bærbare Mega Drive-konsollen](/articoli/hyperkin-mega95-mega-drive-portatile/).
