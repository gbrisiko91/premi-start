---
titolo: "Bärbara Android-konsoler: Retroid Pocket Flip 3, GameNative och Dolphin 2612"
titolo_seo: "Bärbara Android-konsoler: Flip 3, GameNative och Dolphin"
sommario: "Bärbara Android-konsoler, nyheterna 21–27 december: priser och specifikationer för Retroid Pocket Flip 3, testversionen GameNative 1.4.3 och Dolphin 2612."
parola_chiave: "bärbara android-konsoler"
slug: "handheld-revolution-001-android-konsoler"
---

Under veckan 21 till 27 december 2026 kom tre nyheter om **bärbara Android-konsoler**: Retroid avslöjade priser och specifikationer för **Retroid Pocket Flip 3**, **GameNative** släppte testversion 1.4.3 och emulatorn **Dolphin** nådde Release 2612. Det här är första numret av SC | Handheld Revolution, vår veckoöversikt om bärbara Android-konsoler och ARM-spelande. Vi utgår från officiella källor: vi har inte testat konsolen eller de två apparna.

## Retroid Pocket Flip 3: pris, specifikationer och förbeställning

Pocket Flip 3 är en vikbar bärbar konsol med 6-tums AMOLED-skärm, 1080p i 120 Hz. [Retroids officiella sida](https://www.goretroid.com/collections/retro-game-system/products/retroid-pocket-flip-3-handheld) anger QCS8550-processor med Adreno 740-GPU, 12 GB RAM, aktiv kylning, ett batteri på 5 500 mAh och Android 13.

Listpriserna är i amerikanska dollar:

- 289 dollar för Base med 128 GB
- 329 dollar för Pro med 256 GB
- 369 dollar för Max med 512 GB

Koden FLIP3SAVE$10 ger 10 dollars rabatt på alla versioner. Frakten beräknas vid beställning och leveranserna börjar skickas i slutet av januari.

Förbeställningarna öppnar den 28 december kl. 20.30 på USA:s östkust, alltså kl. 02.30 den 29 december svensk tid. Tiden kommer från [Retro Handhelds](https://retrohandhelds.gg/retroid-pocket-flip-3-pre-orders-open-on-december-28-starting-at-279/), som hänvisar till Retroids meddelande på Discord. Vid kontrollen den 28 december visade butiken "Sold out".

## GameNative 1.4.3: PC-spel på Android, i testversion

GameNative kör Windows-spel från bibliotek som Steam, Epic och GOG på Android. [Version 1.4.3 från den 25 december](https://github.com/utkarshdalal/GameNative/releases/tag/v1.4.3-prerelease) är en förhandsversion och testas alltså fortfarande.

Enligt versionsinformationen fungerar Rockstars spel igen efter en uppdatering av Social Club, däribland GTA V och Red Dead Redemption 2. Rocket League körs med Anti-Cheat-läget, som även är aktiverat för ytterligare 26 Epic-spel: utvecklarna påpekar att de inte har testat alla. Enligt [gHacks](https://www.ghacks.net/2026/12/26/gamenative-prerelease-anti-cheat-rockstar-games-android/) varnar GameNative för att användning av Anti-Cheat-läget på enheter som spelet inte officiellt stöder kan leda till att kontot stängs av.

Proton 11.0-3 blir standard för nya containrar, de miljöer som spelen körs i. För befintliga finns knappen "Newer components". Uppskalningen NeuralScale kan använda NPU:n på Odin 3, Retroid Pocket Nova och Pocket 6 utan root-behörighet.

## Dolphin 2612 rättar grafiken på Snapdragon-chip

Den mest användbara nyheten i [Dolphin 2612](https://dolphin-emu.org/blog/2026/12/25/dolphin-progress-report-release-2612/), emulatorn för GameCube och Wii, gäller Adreno-drivrutinerna. Ett fel som dök upp med Snapdragon 8 Elite, och senare på andra enheter med uppdaterade drivrutiner, förstörde grafiken i spel som Luigi's Mansion. Rättelsen kostar ungefär 2 % av prestandan.

På Android går det nu att ladda egna drivrutiner för GPU:er från alla tillverkare och lägga kortkommandon på fysiska knappar, till exempel för snabbspolning. Hacket som orsakas av omkompilering av kod minskar också, men vinsten är mindre på ARM64 än på x86-64 i testet med Rogue Squadron II. Android-versionen finns på [nedladdningssidan](https://dolphin-emu.org/download/).

Medlemmar i Dolphins forum måste återställa sitt lösenord via e-post. Företaget som driftar webbplatsen har haft ett dataintrång: teamet säger att det inte har några tecken på att användardata har komprometterats.

Föredrar du originalkassetter framför emulering kan du läsa vår artikel om [Hyperkin Mega95, den bärbara Mega Driven](/articoli/hyperkin-mega95-mega-drive-portatile/).
