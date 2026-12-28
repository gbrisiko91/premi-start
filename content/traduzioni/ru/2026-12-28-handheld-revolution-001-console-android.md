---
titolo: "Портативные консоли на Android: Retroid Pocket Flip 3, GameNative и Dolphin 2612"
titolo_seo: "Консоли на Android: Flip 3, GameNative и Dolphin 2612"
sommario: "Портативные консоли на Android, новости 21–27 декабря: цены и характеристики Retroid Pocket Flip 3, тестовая GameNative 1.4.3 и Dolphin 2612."
parola_chiave: "портативные консоли на android"
slug: "handheld-revolution-001-android-konsoli"
alt_immagine: "Портативная консоль Logitech G Cloud на Android с экраном и встроенными кнопками"
crediti_immagine: "TaurusEmerald / Wikimedia Commons / CC BY-SA 4.0 (уменьшено)"
---

За неделю с 21 по 27 декабря 2026 года **портативные консоли на Android** получили три новости: Retroid раскрыла цены и характеристики **Retroid Pocket Flip 3**, **GameNative** выпустила тестовую версию 1.4.3, а эмулятор **Dolphin** обновился до Release 2612. Это первый выпуск SC | Handheld Revolution, нашего еженедельного обзора новостей о портативных консолях на Android и играх на ARM. Мы опираемся на официальные источники: ни консоль, ни оба приложения мы не тестировали.

*Иллюстрация на обложке: Logitech G Cloud, а не Retroid Pocket Flip 3. TaurusEmerald, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Logitech_G_Cloud.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (уменьшено).*

## Retroid Pocket Flip 3: цена, характеристики и предзаказ

Pocket Flip 3 это складная портативная консоль с 6-дюймовым экраном AMOLED, 1080p при 120 Гц. На [официальной странице Retroid](https://www.goretroid.com/collections/retro-game-system/products/retroid-pocket-flip-3-handheld) указаны процессор QCS8550 с графикой Adreno 740, 12 ГБ оперативной памяти, активное охлаждение, аккумулятор на 5500 мА·ч и Android 13.

Цены указаны в долларах США:

- 289 долларов за Base на 128 ГБ
- 329 долларов за Pro на 256 ГБ
- 369 долларов за Max на 512 ГБ

Код FLIP3SAVE$10 снижает цену любой версии на 10 долларов. Стоимость доставки рассчитывается при оформлении заказа, отправка начнётся в конце января.

Предзаказ откроется 28 декабря в 20:30 по времени Восточного побережья США, то есть 29 декабря в 04:30 по Москве. Время сообщает [Retro Handhelds](https://retrohandhelds.gg/retroid-pocket-flip-3-pre-orders-open-on-december-28-starting-at-279/) со ссылкой на объявление Retroid в Discord. На момент проверки 28 декабря в магазине стояла отметка "Sold out".

## GameNative 1.4.3: игры для ПК на Android, тестовая версия

GameNative запускает на Android игры для Windows из библиотек Steam, Epic, GOG и других. [Версия 1.4.3 от 25 декабря](https://github.com/utkarshdalal/GameNative/releases/tag/v1.4.3-prerelease) имеет статус предварительной, то есть ещё проходит проверку.

Согласно описанию, игры Rockstar снова работают после обновления Social Club, включая GTA V и Red Dead Redemption 2. Rocket League запускается в режиме Anti-Cheat, который включён ещё для 26 игр из Epic: разработчики уточняют, что проверили не все. По данным [gHacks](https://www.ghacks.net/2026/12/26/gamenative-prerelease-anti-cheat-rockstar-games-android/), GameNative предупреждает, что использование режима Anti-Cheat на устройствах, которые игра официально не поддерживает, может привести к блокировке аккаунта.

Proton 11.0-3 теперь используется по умолчанию в новых контейнерах, то есть средах, в которых работают игры. Для уже созданных есть кнопка "Newer components". Масштабирование NeuralScale может использовать NPU на Odin 3, Retroid Pocket Nova и Pocket 6 без прав root.

## Dolphin 2612 исправляет графику на чипах Snapdragon

![Синий логотип эмулятора Dolphin](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Dolphin_Emulator_Logo_Refresh.svg/960px-Dolphin_Emulator_Logo_Refresh.svg.png "Логотип Dolphin, представленный в версии 2407. MayImilae, Wikimedia Commons, CC BY-SA 4.0 (растеризован).")

*Источник: MayImilae, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dolphin_Emulator_Logo_Refresh.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (растеризован).*

Самое полезное изменение в [Dolphin 2612](https://dolphin-emu.org/blog/2026/12/25/dolphin-progress-report-release-2612/), эмуляторе GameCube и Wii, касается драйверов Adreno. Ошибка, которая появилась на Snapdragon 8 Elite, а затем и на других устройствах с обновлёнными драйверами, портила графику в таких играх, как Luigi's Mansion. Исправление отнимает около 2% производительности.

На Android теперь можно загружать сторонние драйверы для графических процессоров любого производителя и назначать быстрые действия на физические кнопки, например ускоренную перемотку. Рывков из-за перекомпиляции кода тоже стало меньше, но в тесте с Rogue Squadron II выигрыш на ARM64 меньше, чем на x86-64. Версия для Android доступна на [странице загрузок](https://dolphin-emu.org/download/).

Участникам форума Dolphin нужно сбросить пароль через электронную почту. У хостинг-провайдера сайта произошёл взлом: команда заявляет, что признаков компрометации пользовательских данных нет.

Если эмуляции вы предпочитаете оригинальные картриджи, прочитайте нашу статью о [Hyperkin Mega95, портативном Mega Drive](/articoli/hyperkin-mega95-mega-drive-portatile/).
