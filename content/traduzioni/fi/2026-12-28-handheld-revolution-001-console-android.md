---
titolo: "Android-käsikonsolit: Retroid Pocket Flip 3, GameNative ja Dolphin 2612"
titolo_seo: "Android-käsikonsolit: Flip 3, GameNative ja Dolphin 2612"
sommario: "Android-käsikonsolit, uutiset 21.–27. joulukuuta: Retroid Pocket Flip 3:n hinnat ja tekniset tiedot, GameNative 1.4.3:n testiversio ja Dolphin 2612."
parola_chiave: "android-käsikonsolit"
slug: "handheld-revolution-001-android-kasikonsolit"
alt_immagine: "Logitech G Cloud -Android-käsikonsoli näytöllä ja integroiduilla ohjaimilla"
crediti_immagine: "TaurusEmerald / Wikimedia Commons / CC BY-SA 4.0 (pienennetty)"
---

Viikolla 21.–27. joulukuuta 2026 **Android-käsikonsolit** saivat kolme uutista: Retroid julkisti **Retroid Pocket Flip 3:n** hinnat ja tekniset tiedot, **GameNative** julkaisi testiversion 1.4.3 ja **Dolphin**-emulaattori eteni versioon Release 2612. Tämä on SC | Handheld Revolutionin ensimmäinen numero. Se on viikkokatsauksemme Android-käsikonsoleihin ja ARM-pelaamiseen. Käytämme virallisia lähteitä: emme ole testanneet konsolia emmekä kumpaakaan sovellusta.

*Kuvituskuva: Logitech G Cloud, ei Retroid Pocket Flip 3. TaurusEmerald, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Logitech_G_Cloud.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (pienennetty).*

## Retroid Pocket Flip 3: hinta, tekniset tiedot ja ennakkotilaukset

Pocket Flip 3 on simpukkamallinen käsikonsoli, jossa on 6 tuuman AMOLED-näyttö, 1080p ja 120 Hz. [Retroidin virallisen sivun](https://www.goretroid.com/collections/retro-game-system/products/retroid-pocket-flip-3-handheld) mukaan siinä on QCS8550-suoritin ja Adreno 740 -grafiikkapiiri, 12 Gt RAM-muistia, aktiivinen jäähdytys, 5 500 mAh:n akku ja Android 13.

Listahinnat ovat Yhdysvaltain dollareina:

- 289 dollaria, Base 128 Gt
- 329 dollaria, Pro 256 Gt
- 369 dollaria, Max 512 Gt

Koodi FLIP3SAVE$10 alentaa jokaisen version hintaa 10 dollarilla. Toimituskulut lasketaan tilauksen yhteydessä, ja lähetykset alkavat tammikuun lopussa.

Ennakkotilaukset avautuvat 28. joulukuuta klo 20.30 Yhdysvaltain itärannikon aikaa eli 29. joulukuuta klo 3.30 Suomen aikaa. Kellonajan kertoo [Retro Handhelds](https://retrohandhelds.gg/retroid-pocket-flip-3-pre-orders-open-on-december-28-starting-at-279/), joka viittaa Retroidin Discord-ilmoitukseen. Joulukuun 28. päivän tarkistushetkellä kaupassa luki "Sold out".

## GameNative 1.4.3: PC-pelit Androidilla, testiversiona

GameNative pyörittää Androidilla Windows-pelejä esimerkiksi Steam-, Epic- ja GOG-kirjastoista. [25. joulukuuta julkaistu 1.4.3](https://github.com/utkarshdalal/GameNative/releases/tag/v1.4.3-prerelease) on ennakkoversio eli vielä testausvaiheessa.

Julkaisutietojen mukaan Rockstarin pelit toimivat taas Social Clubin päivityksen jälkeen, mukaan lukien GTA V ja Red Dead Redemption 2. Rocket League toimii Anti-Cheat-tilassa, joka on otettu käyttöön myös 26 muussa Epicin pelissä: kehittäjät huomauttavat, ettei kaikkia ole testattu. [gHacksin](https://www.ghacks.net/2026/12/26/gamenative-prerelease-anti-cheat-rockstar-games-android/) mukaan GameNative varoittaa, että Anti-Cheat-tilan käyttäminen laitteella, jota peli ei virallisesti tue, voi johtaa pelitilin sulkemiseen.

Proton 11.0-3 on nyt oletus uusissa säilöissä eli ympäristöissä, joissa pelit pyörivät. Vanhoille säilöille on painike "Newer components". NeuralScale-skaalaus voi käyttää NPU:ta Odin 3:ssa, Retroid Pocket Novassa ja Pocket 6:ssa ilman root-oikeuksia.

## Dolphin 2612 korjaa grafiikan Snapdragon-piireillä

![Dolphin-emulaattorin sininen logo](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Dolphin_Emulator_Logo_Refresh.svg/960px-Dolphin_Emulator_Logo_Refresh.svg.png "Dolphinin versiossa 2407 käyttöön otettu logo. MayImilae, Wikimedia Commons, CC BY-SA 4.0 (rasteroitu).")

*Lähde: MayImilae, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dolphin_Emulator_Logo_Refresh.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (rasteroitu).*

GameCube- ja Wii-emulaattori [Dolphin 2612:n](https://dolphin-emu.org/blog/2026/12/25/dolphin-progress-report-release-2612/) hyödyllisin uudistus koskee Adreno-ajureita. Vika ilmeni ensin Snapdragon 8 Elitessä ja myöhemmin muissa laitteissa, joiden ajurit oli päivitetty. Se rikkoi grafiikan esimerkiksi Luigi's Mansionissa. Korjaus vie noin 2 % suorituskyvystä.

Androidilla voi nyt ladata mukautettuja ajureita minkä tahansa valmistajan grafiikkapiireille ja asettaa pikatoimintoja fyysisille painikkeille, esimerkiksi pikakelauksen. Myös koodin uudelleenkääntämisestä johtuva nykiminen vähenee, mutta Rogue Squadron II:n testissä hyöty oli ARM64:llä pienempi kuin x86-64:llä. Android-versio löytyy [lataussivulta](https://dolphin-emu.org/download/).

Dolphinin foorumin jäsenten on vaihdettava salasanansa sähköpostin kautta. Sivuston palveluntarjoajaan kohdistui tietomurto: tiimin mukaan mikään ei viittaa siihen, että käyttäjätietoja olisi vaarantunut.

Jos alkuperäiset pelikasetit kiinnostavat emulointia enemmän, lue artikkelimme [Hyperkin Mega95:stä, kannettavasta Mega Drivesta](/articoli/hyperkin-mega95-mega-drive-portatile/).
