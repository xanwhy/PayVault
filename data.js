/* ==========================================================================
   PayVault — Справочники сервисов, валют СНГ и начальное состояние хранилища
   ========================================================================== */

window.PayVaultData = (function () {
  "use strict";

  const STORAGE_KEY = "payvault_state_v1";

  const USER_NAME_DEFAULT = "TestCustomer";
  const USER_NAME_MAX_LENGTH = 20;
  const USER_NAME_PATTERN = /^[A-Za-zА-Яа-яЁё0-9_-]{3,20}$/;

  function isValidUserName(value) {
    return typeof value === "string" && USER_NAME_PATTERN.test(value);
  }

  const CURRENCIES = {
    RUB: { code: "RUB", symbol: "₽", rate: 1, name: "Российский рубль" },
    KZT: { code: "KZT", symbol: "₸", rate: 5.2, name: "Казахстанский тенге" },
    BYN: { code: "BYN", symbol: "Br", rate: 0.034, name: "Белорусский рубль" },
    UAH: { code: "UAH", symbol: "₴", rate: 0.43, name: "Украинская гривна" }
  };

  const SECTIONS_META = [
    { id: "games", title: "Игры" },
    { id: "software", title: "Программы и приложения" },
    { id: "subscriptions", title: "Подписки" },
    { id: "ai", title: "AI-сервисы" }
  ];

  const SERVICES = [
    {
      id: "roblox",
      name: "Roblox",
      section: "games",
      categories: ["Аккаунты", "Игровая валюта и донат", "Предметы", "Услуги", "Подарочные карты и промокоды"]
    },
    {
      id: "steam",
      name: "Steam",
      section: "games",
      categories: ["Игровая валюта и донат", "Ключи активации", "Аккаунты", "Подарочные карты и промокоды", "Услуги"]
    },
    {
      id: "cs2",
      name: "Counter-Strike 2",
      section: "games",
      categories: ["Предметы", "Аккаунты", "Услуги", "Прочее"]
    },
    {
      id: "dota2",
      name: "Dota 2",
      section: "games",
      categories: ["Предметы", "Аккаунты", "Услуги"]
    },
    {
      id: "brawlstars",
      name: "Brawl Stars",
      section: "games",
      categories: ["Игровая валюта и донат", "Аккаунты", "Услуги"]
    },
    {
      id: "genshin",
      name: "Genshin Impact",
      section: "games",
      categories: ["Игровая валюта и донат", "Аккаунты", "Услуги"]
    },
    {
      id: "valorant",
      name: "Valorant",
      section: "games",
      categories: ["Игровая валюта и донат", "Аккаунты", "Услуги"]
    },
    {
      id: "minecraft",
      name: "Minecraft",
      section: "games",
      categories: ["Ключи активации", "Аккаунты", "Предметы", "Услуги"]
    },
    {
      id: "windows-office",
      name: "Windows и MS Office",
      section: "software",
      categories: ["Ключи активации", "Аккаунты", "Услуги"]
    },
    {
      id: "adobe",
      name: "Adobe Creative Cloud",
      section: "software",
      categories: ["Подписки", "Аккаунты", "Ключи активации"]
    },
    {
      id: "jetbrains",
      name: "JetBrains IDE",
      section: "software",
      categories: ["Подписки", "Ключи активации", "Аккаунты"]
    },
    {
      id: "antivirus",
      name: "Антивирусы и утилиты",
      section: "software",
      categories: ["Ключи активации", "Подписки"]
    },
    {
      id: "telegram",
      name: "Telegram",
      section: "subscriptions",
      categories: ["Подписки", "Игровая валюта и донат", "Подарочные карты и промокоды", "Прочее"]
    },
    {
      id: "spotify",
      name: "Spotify",
      section: "subscriptions",
      categories: ["Подписки", "Аккаунты", "Подарочные карты и промокоды"]
    },
    {
      id: "playstation",
      name: "PlayStation Store",
      section: "subscriptions",
      categories: ["Подписки", "Подарочные карты и промокоды", "Аккаунты", "Игровая валюта и донат"]
    },
    {
      id: "xbox",
      name: "Xbox Game Pass",
      section: "subscriptions",
      categories: ["Подписки", "Ключи активации", "Подарочные карты и промокоды"]
    },
    {
      id: "chatgpt",
      name: "ChatGPT (OpenAI)",
      section: "ai",
      categories: ["Подписки", "Аккаунты", "Подарочные карты и промокоды", "Прочее"]
    },
    {
      id: "claude",
      name: "Claude (Anthropic)",
      section: "ai",
      categories: ["Подписки", "Аккаунты", "Прочее"]
    },
    {
      id: "midjourney",
      name: "Midjourney",
      section: "ai",
      categories: ["Подписки", "Аккаунты"]
    },
    {
      id: "suno",
      name: "Suno AI",
      section: "ai",
      categories: ["Подписки", "Аккаунты", "Подарочные карты и промокоды"]
    },
    {
      id: "fortnite",
      name: "Fortnite",
      section: "games",
      categories: ["Игровая валюта и донат", "Аккаунты", "Услуги", "Подарочные карты и промокоды"]
    },
    {
      id: "discord",
      name: "Discord",
      section: "subscriptions",
      categories: ["Подписки", "Подарочные карты и промокоды", "Аккаунты"]
    },
    {
      id: "netflix",
      name: "Netflix",
      section: "subscriptions",
      categories: ["Подписки", "Аккаунты", "Подарочные карты и промокоды"]
    },
    {
      id: "yandex-plus",
      name: "Яндекс Плюс",
      section: "subscriptions",
      categories: ["Подписки", "Подарочные карты и промокоды", "Аккаунты"]
    },
    {
      id: "google-gemini",
      name: "Google Gemini",
      section: "ai",
      categories: ["Подписки", "Аккаунты", "Прочее"]
    }
  ];

  const DEFAULT_OFFERS = [
    {
      id: 101,
      serviceId: "roblox",
      category: "Игровая валюта и донат",
      title: "1000 Robux (Робуксов) через Gamepass • Быстрая выдача без входа в аккаунт",
      description: "Создайте Gamepass на указанную сумму (комиссию 30% покрываю я). Перевод занимает от 5 до 15 минут после оплаты. Инструкцию отправлю сразу в чат.",
      seller: "KiberVault",
      rating: 4.9,
      reviews: 412,
      online: true,
      autoDelivery: false,
      stock: 45,
      priceRub: 890
    },
    {
      id: 102,
      serviceId: "roblox",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Roblox 800 Robux (Global / Все регионы) • Автовыдача 24/7",
      description: "Официальный цифровой пин-код на 800 Robux. Активируется на любом аккаунте независимо от региона. Код выдаётся системой мгновенно после оплаты.",
      seller: "CodeMaster",
      rating: 5.0,
      reviews: 1280,
      online: true,
      autoDelivery: true,
      stock: 19,
      priceRub: 990
    },
    {
      id: 103,
      serviceId: "roblox",
      category: "Предметы",
      title: "Anime Adventures / Blox Fruits — Редкие геймпассы и трейдовые юниты",
      description: "Передача подарком в игре (Gift) или через трейд-хаб. Перед покупкой уточните наличие нужного лота в чате справа.",
      seller: "AnimeTrader",
      rating: 4.8,
      reviews: 94,
      online: false,
      autoDelivery: false,
      stock: 6,
      priceRub: 650
    },
    {
      id: 104,
      serviceId: "steam",
      category: "Игровая валюта и донат",
      title: "Пополнение баланса Steam (РФ, Казахстан, СНГ) • Логин, без передачи пароля",
      description: "Моментальное пополнение кошелька Steam по логину. Вы получаете ровно ту сумму, которую заказали. Работает для аккаунтов РФ и КЗ.",
      seller: "SteamPay_Pro",
      rating: 5.0,
      reviews: 2340,
      online: true,
      autoDelivery: true,
      stock: 500,
      priceRub: 540
    },
    {
      id: 105,
      serviceId: "steam",
      category: "Ключи активации",
      title: "Elden Ring: Shadow of the Erdtree (Ключ Steam • РФ + СНГ)",
      description: "Лицензионный ключ активации для региона Россия и страны СНГ. Мгновенная выдача сразу после проведения платежа.",
      seller: "KeyStore_RU",
      rating: 4.9,
      reviews: 615,
      online: true,
      autoDelivery: true,
      stock: 12,
      priceRub: 2490
    },
    {
      id: 106,
      serviceId: "cs2",
      category: "Предметы",
      title: "AK-47 | Красная линия (После полевых испытаний) • Трейд без задержки",
      description: "Скин доступен к обмену прямо сейчас. Укажите трейд-ссылку Steam в чате после оплаты заказа.",
      seller: "SkinDrop",
      rating: 4.9,
      reviews: 318,
      online: true,
      autoDelivery: false,
      stock: 1,
      priceRub: 1850
    },
    {
      id: 107,
      serviceId: "cs2",
      category: "Аккаунты",
      title: "Аккаунт CS2 Prime Status • Родная почта + первое письмо, без блокировок",
      description: "Чистый аккаунт с активированным Prime-статусом. Полная перепривязка на вашу почту и номер телефона.",
      seller: "PrimeDealer",
      rating: 4.7,
      reviews: 87,
      online: false,
      autoDelivery: true,
      stock: 4,
      priceRub: 1190
    },
    {
      id: 108,
      serviceId: "dota2",
      category: "Предметы",
      title: "Arcana на Phantom Assassin (Manifold Paradox) • Быстрый обмен Steam",
      description: "Оригинальный предмет качества Arcana. Передача через стандартный обмен Steam в течение 5 минут.",
      seller: "DotaMarket",
      rating: 5.0,
      reviews: 520,
      online: true,
      autoDelivery: false,
      stock: 3,
      priceRub: 2350
    },
    {
      id: 109,
      serviceId: "brawlstars",
      category: "Игровая валюта и донат",
      title: "170 Гемов Brawl Stars по Supercell ID • Официальный донат без бана",
      description: "Пополнение через официальный магазин Supercell Store по коду из почты. Безопасно, с чеком.",
      seller: "BrawlGem",
      rating: 4.9,
      reviews: 740,
      online: true,
      autoDelivery: false,
      stock: 30,
      priceRub: 950
    },
    {
      id: 110,
      serviceId: "genshin",
      category: "Игровая валюта и донат",
      title: "Благословение полой луны (30 дней) • По UID без входа в аккаунт",
      description: "Официальное пополнение через партнёрский шлюз по вашему UID и серверу. Приходит за 1–3 минуты.",
      seller: "TeyvatShop",
      rating: 5.0,
      reviews: 1890,
      online: true,
      autoDelivery: true,
      stock: 150,
      priceRub: 449
    },
    {
      id: 111,
      serviceId: "valorant",
      category: "Игровая валюта и донат",
      title: "1000 Valorant Points (VP) • Код активации для региона EU / RU",
      description: "Цифровой ваучер на 1000 VP. Активируется внутри клиента игры в разделе пополнения.",
      seller: "ValoPoints",
      rating: 4.9,
      reviews: 210,
      online: true,
      autoDelivery: true,
      stock: 22,
      priceRub: 980
    },
    {
      id: 112,
      serviceId: "minecraft",
      category: "Ключи активации",
      title: "Minecraft Java & Bedrock Edition (Официальный ключ Microsoft • Global)",
      description: "Лицензионный ключ для активации на ваш личный аккаунт Microsoft. Доступ ко всем серверам и лаунчеру.",
      seller: "CraftKeys",
      rating: 5.0,
      reviews: 830,
      online: true,
      autoDelivery: true,
      stock: 18,
      priceRub: 1790
    },
    {
      id: 113,
      serviceId: "windows-office",
      category: "Ключи активации",
      title: "Ключ активации Windows 11 Pro (Retail • Онлайн-активация, бессрочный)",
      description: "Оригинальный 25-значный ключ продукта для Windows 11 Professional. Привязывается к материнской плате.",
      seller: "SoftLicense",
      rating: 5.0,
      reviews: 1540,
      online: true,
      autoDelivery: true,
      stock: 95,
      priceRub: 490
    },
    {
      id: 114,
      serviceId: "adobe",
      category: "Подписки",
      title: "Adobe Creative Cloud Все приложения (1 месяц • На ваш личный аккаунт)",
      description: "Официальное приглашение в команду (Teams). Работают Photoshop, Premiere Pro, After Effects и 100 ГБ облака.",
      seller: "DesignSoft",
      rating: 4.9,
      reviews: 310,
      online: true,
      autoDelivery: false,
      stock: 14,
      priceRub: 1250
    },
    {
      id: 115,
      serviceId: "jetbrains",
      category: "Подписки",
      title: "JetBrains All Products Pack (PyCharm, IntelliJ IDEA, WebStorm • 1 год)",
      description: "Активация на ваш аккаунт JetBrains. Поддерживает все актуальные версии IDE без ограничений.",
      seller: "DevTools_Store",
      rating: 5.0,
      reviews: 165,
      online: true,
      autoDelivery: false,
      stock: 8,
      priceRub: 2900
    },
    {
      id: 116,
      serviceId: "antivirus",
      category: "Ключи активации",
      title: "Kaspersky Standard — Лицензия на 1 год / 1 устройство (РФ и СНГ)",
      description: "Код активации для ПК на Windows или macOS. Автовыдача сразу после оплаты.",
      seller: "SoftLicense",
      rating: 5.0,
      reviews: 1540,
      online: true,
      autoDelivery: true,
      stock: 40,
      priceRub: 690
    },
    {
      id: 117,
      serviceId: "telegram",
      category: "Подписки",
      title: "Telegram Premium на 3 месяца • Подарком по @username без входа в аккаунт",
      description: "Официальная подарочная подписка Telegram Premium. Просто укажите ваш @username в чате заказа.",
      seller: "TG_Express",
      rating: 5.0,
      reviews: 3120,
      online: true,
      autoDelivery: false,
      stock: 80,
      priceRub: 790
    },
    {
      id: 118,
      serviceId: "telegram",
      category: "Игровая валюта и донат",
      title: "500 Telegram Stars (Звёзды Телеграм) • Моментальная отправка по нику",
      description: "Пополнение звёзд Telegram для оплаты мини-приложений и подарков. Без входа в профиль.",
      seller: "TG_Express",
      rating: 5.0,
      reviews: 3120,
      online: true,
      autoDelivery: true,
      stock: 200,
      priceRub: 860
    },
    {
      id: 119,
      serviceId: "spotify",
      category: "Подписки",
      title: "Spotify Individual Premium (1 месяц / 3 месяца • Оформление на ваш аккаунт)",
      description: "Продление или активация подписки Spotify Premium без смены основного аккаунта. Все плейлисты сохраняются.",
      seller: "MusicPass",
      rating: 4.9,
      reviews: 920,
      online: true,
      autoDelivery: false,
      stock: 35,
      priceRub: 390
    },
    {
      id: 120,
      serviceId: "playstation",
      category: "Подарочные карты и промокоды",
      title: "Карта пополнения PlayStation Store 1000 TL (Турция) • Автовыдача кода",
      description: "Цифровой ваучер пополнения бумажника турецкого аккаунта PSN. Мгновенная выдача.",
      seller: "PSN_Turkey",
      rating: 4.9,
      reviews: 670,
      online: true,
      autoDelivery: true,
      stock: 16,
      priceRub: 2650
    },
    {
      id: 121,
      serviceId: "xbox",
      category: "Подписки",
      title: "Xbox Game Pass Ultimate на 1 месяц (Ключ активации • Продление и новые)",
      description: "Универсальный ключ Game Pass Ultimate для консоли Xbox и ПК. Помогу с активацией при необходимости.",
      seller: "XboxHub",
      rating: 4.8,
      reviews: 445,
      online: false,
      autoDelivery: true,
      stock: 27,
      priceRub: 890
    },
    {
      id: 122,
      serviceId: "chatgpt",
      category: "Подписки",
      title: "ChatGPT Plus на 1 месяц • Официальная оплата на ваш личный аккаунт",
      description: "Оформление подписки ChatGPT Plus с личной зарубежной карты на ваш существующий профиль OpenAI. Гарантия весь срок.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 25,
      priceRub: 2150
    },
    {
      id: 123,
      serviceId: "claude",
      category: "Подписки",
      title: "Claude Pro (1 месяц • Индивидуальный аккаунт или продление вашего)",
      description: "Доступ к полным лимитам Claude Pro и Claude Code. Быстрая выдача и поддержка 24/7.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 11,
      priceRub: 2290
    },
    {
      id: 124,
      serviceId: "midjourney",
      category: "Подписки",
      title: "Midjourney Standard Plan (1 месяц • Быстрая генерация без очередей)",
      description: "Официальная подписка Midjourney на ваш аккаунт Discord / Google.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: false,
      stock: 9,
      priceRub: 3100
    },
    {
      id: 125,
      serviceId: "suno",
      category: "Подписки",
      title: "Suno AI Pro Plan (2500 кредитов / 1 месяц • Коммерческие права)",
      description: "Официальное оформление подписки Suno Pro на ваш аккаунт для генерации треков в высоком качестве.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: false,
      stock: 15,
      priceRub: 1150
    },
    {
      id: 126,
      serviceId: "roblox",
      category: "Аккаунты",
      title: "Аккаунт Roblox с 20+ игровыми пропусками и редкими предметами (2019–2022)",
      description: "Проверенный аккаунт с чистой историей и привязкой почты. Передаю полный доступ вместе с почтой, помогу сменить пароль и привязать ваш номер.",
      seller: "BloxAccounts",
      rating: 4.8,
      reviews: 64,
      online: true,
      autoDelivery: true,
      stock: 3,
      priceRub: 1390
    },
    {
      id: 127,
      serviceId: "roblox",
      category: "Игровая валюта и донат",
      title: "400 Robux через Gamepass • Выдача за 5 минут",
      description: "Пополню ваш баланс через игровой пропуск — комиссию беру на себя. После оплаты отправьте ссылку на созданный Gamepass, зачислю в течение 5–10 минут.",
      seller: "RobuxFast",
      rating: 4.9,
      reviews: 268,
      online: true,
      autoDelivery: false,
      stock: 120,
      priceRub: 390
    },
    {
      id: 128,
      serviceId: "roblox",
      category: "Предметы",
      title: "MM2 (Murder Mystery 2) — нож Godly или редкие питомцы на выбор",
      description: "Передача через трейд в игре. Напишите в чат, какой предмет нужен, и я подтвержу наличие перед сделкой.",
      seller: "BloxShop",
      rating: 4.7,
      reviews: 148,
      online: true,
      autoDelivery: false,
      stock: 9,
      priceRub: 540
    },
    {
      id: 129,
      serviceId: "roblox",
      category: "Услуги",
      title: "Буст уровня и прокачка аккаунта Roblox в любой игре",
      description: "Прокачаю уровень, помогу с достижениями и заданиями ивента. Работаю с вашим аккаунтом или в паре — детали обсудим в чате.",
      seller: "BloxBoost",
      rating: 4.8,
      reviews: 57,
      online: false,
      autoDelivery: false,
      stock: 15,
      priceRub: 700
    },
    {
      id: 130,
      serviceId: "roblox",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Roblox 400 Robux (Global) • Код мгновенно",
      description: "Цифровой пин-код для пополнения Robux. Подходит для аккаунтов любого региона, активируется в разделе Gift Card.",
      seller: "CodeMaster",
      rating: 5.0,
      reviews: 1280,
      online: true,
      autoDelivery: true,
      stock: 34,
      priceRub: 520
    },
    {
      id: 131,
      serviceId: "steam",
      category: "Игровая валюта и донат",
      title: "Пополнение баланса Steam на 1500 ₽ (РФ) • По логину, без пароля",
      description: "Зачислю 1500 ₽ на кошелёк Steam по вашему логину. Пароль не нужен, деньги приходят в течение 5 минут после оплаты.",
      seller: "SteamPay_Pro",
      rating: 5.0,
      reviews: 2340,
      online: true,
      autoDelivery: true,
      stock: 200,
      priceRub: 1490
    },
    {
      id: 132,
      serviceId: "steam",
      category: "Ключи активации",
      title: "Baldur's Gate 3 (Ключ Steam • РФ и СНГ)",
      description: "Лицензионный ключ активации для региона Россия и СНГ. Выдаётся автоматически сразу после оплаты.",
      seller: "KeyStore_RU",
      rating: 4.9,
      reviews: 615,
      online: true,
      autoDelivery: true,
      stock: 7,
      priceRub: 2790
    },
    {
      id: 133,
      serviceId: "steam",
      category: "Ключи активации",
      title: "Cyberpunk 2077 (Ключ Steam • РФ / СНГ)",
      description: "Официальный ключ активации базовой игры. Активируется в клиенте Steam, регион РФ и страны СНГ.",
      seller: "KeyStore_RU",
      rating: 4.9,
      reviews: 615,
      online: true,
      autoDelivery: true,
      stock: 15,
      priceRub: 1890
    },
    {
      id: 134,
      serviceId: "steam",
      category: "Аккаунты",
      title: "Steam-аккаунт с 5 играми (CS2, Dota 2, Portal 2 и другие) • Почта в комплекте",
      description: "Готовый аккаунт с играми на выбор. Передаю полный доступ вместе с почтой, помогу сменить пароль и привязать ваш номер.",
      seller: "SteamAcc_RU",
      rating: 4.7,
      reviews: 93,
      online: false,
      autoDelivery: true,
      stock: 4,
      priceRub: 1590
    },
    {
      id: 135,
      serviceId: "steam",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Steam 1000 ₽ (РФ) • Цифровой код",
      description: "Код пополнения кошелька Steam номиналом 1000 ₽ для российских аккаунтов. Приходит сразу после оплаты.",
      seller: "GameKeyHub",
      rating: 4.9,
      reviews: 342,
      online: true,
      autoDelivery: true,
      stock: 25,
      priceRub: 970
    },
    {
      id: 136,
      serviceId: "steam",
      category: "Услуги",
      title: "Помощь со сменой региона Steam и активацией ключей",
      description: "Помогу сменить регион аккаунта Steam, активировать ключ или разобраться с пополнением. Работаю удалённо, пароль не спрашиваю.",
      seller: "SteamHelp",
      rating: 4.8,
      reviews: 76,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 450
    },
    {
      id: 137,
      serviceId: "cs2",
      category: "Предметы",
      title: "AWP | Азимов (После полевых испытаний) • Обмен за 5 минут",
      description: "Скин в наличии, передаю трейдом Steam. После оплаты отправьте трейд-ссылку в чат — обмен приходит в течение 5 минут.",
      seller: "SkinDrop",
      rating: 4.9,
      reviews: 318,
      online: true,
      autoDelivery: false,
      stock: 2,
      priceRub: 3290
    },
    {
      id: 138,
      serviceId: "cs2",
      category: "Предметы",
      title: "Кейсы CS2 — 10 шт. из популярных серий (на выбор)",
      description: "Соберу набор из Revolution, Dreams & Nightmares и других серий. Передача трейдом, отправьте ссылку в чат после оплаты.",
      seller: "CaseBroker",
      rating: 4.8,
      reviews: 205,
      online: true,
      autoDelivery: false,
      stock: 60,
      priceRub: 1150
    },
    {
      id: 139,
      serviceId: "cs2",
      category: "Аккаунты",
      title: "Аккаунт CS2 Prime + 1500 часов, звание Gold Nova Master",
      description: "Чистый аккаунт без блокировок и предупреждений. Родная почта в комплекте, полная перепривязка на ваши данные.",
      seller: "PrimeDealer",
      rating: 4.7,
      reviews: 87,
      online: false,
      autoDelivery: true,
      stock: 2,
      priceRub: 2190
    },
    {
      id: 140,
      serviceId: "cs2",
      category: "Услуги",
      title: "Буст Premier-рейтинга CS2 до 10 000 очков",
      description: "Подниму рейтинг Premier в паре с вами или на аккаунте — как удобнее. Начинаю в течение 15 минут после оплаты.",
      seller: "CSBoost",
      rating: 4.9,
      reviews: 132,
      online: true,
      autoDelivery: false,
      stock: 10,
      priceRub: 1200
    },
    {
      id: 141,
      serviceId: "cs2",
      category: "Прочее",
      title: "Оценка инвентаря и консультация по продаже скинов CS2",
      description: "Разберу ваш инвентарь, назову рыночную стоимость скинов и подскажу, как выгоднее их продать. Онлайн-консультация в чате до 15 минут.",
      seller: "SkinDrop",
      rating: 4.9,
      reviews: 318,
      online: true,
      autoDelivery: false,
      stock: 50,
      priceRub: 150
    },
    {
      id: 142,
      serviceId: "dota2",
      category: "Предметы",
      title: "Immortal-предмет на выбор (Dota 2) • Трейд Steam",
      description: "Передача через стандартный обмен Steam в течение 5 минут. Напишите в чат, какой предмет нужен, — подтвержу наличие.",
      seller: "DotaMarket",
      rating: 5.0,
      reviews: 520,
      online: true,
      autoDelivery: false,
      stock: 12,
      priceRub: 780
    },
    {
      id: 143,
      serviceId: "dota2",
      category: "Аккаунты",
      title: "Аккаунт Dota 2 с рейтингом 6500 MMR и поведением 12 000",
      description: "Чистый аккаунт без блокировок, почта и телефон снимаются. Перед покупкой покажу историю матчей.",
      seller: "DotaAcc",
      rating: 4.6,
      reviews: 48,
      online: false,
      autoDelivery: true,
      stock: 2,
      priceRub: 2190
    },
    {
      id: 144,
      serviceId: "dota2",
      category: "Услуги",
      title: "Прокачка MMR и калибровка Dota 2 на ваш аккаунт",
      description: "Подниму рейтинг или пройду калибровку в паре с вами. Играю с 2014 года, основной пул — мид и оффлейн.",
      seller: "MMRBoost",
      rating: 4.9,
      reviews: 164,
      online: true,
      autoDelivery: false,
      stock: 15,
      priceRub: 950
    },
    {
      id: 145,
      serviceId: "brawlstars",
      category: "Игровая валюта и донат",
      title: "Brawl Pass текущего сезона по Supercell ID",
      description: "Активирую Brawl Pass на вашем аккаунте через Supercell ID. Нужен только ID, вход в игру не требуется.",
      seller: "BrawlGem",
      rating: 4.9,
      reviews: 740,
      online: true,
      autoDelivery: false,
      stock: 40,
      priceRub: 790
    },
    {
      id: 146,
      serviceId: "brawlstars",
      category: "Аккаунты",
      title: "Аккаунт Brawl Stars: 45+ бойцов, 12+ скинов и Hypercharge",
      description: "Прокачанный аккаунт с открытыми бойцами и скинами. Передаю доступ вместе с почтой Supercell ID.",
      seller: "StarAccounts",
      rating: 4.7,
      reviews: 39,
      online: false,
      autoDelivery: true,
      stock: 2,
      priceRub: 1690
    },
    {
      id: 147,
      serviceId: "brawlstars",
      category: "Услуги",
      title: "Буст кубков и прокачка бойцов в Brawl Stars",
      description: "Помогу поднять кубки в рейтинговом режиме или прокачать нужных бойцов. Работаю в паре или на аккаунте по договорённости.",
      seller: "StarBoost",
      rating: 4.8,
      reviews: 88,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 550
    },
    {
      id: 148,
      serviceId: "genshin",
      category: "Игровая валюта и донат",
      title: "1090 Кристаллов Созидания (Genshin Impact) • По UID без входа",
      description: "Пополнение через официальный шлюз по UID и серверу. Кристаллы приходят за 1–3 минуты после оплаты.",
      seller: "TeyvatShop",
      rating: 5.0,
      reviews: 1890,
      online: true,
      autoDelivery: true,
      stock: 40,
      priceRub: 1090
    },
    {
      id: 149,
      serviceId: "genshin",
      category: "Аккаунты",
      title: "Аккаунт Genshin Impact AR 55: 8 легендарок, включая Райдэн и Нахиду",
      description: "Аккаунт с пройденным сюжетом и собранными персонажами. Почта свободна, помогу сменить пароль и привязать ваш номер.",
      seller: "GenshinAcc",
      rating: 4.8,
      reviews: 54,
      online: true,
      autoDelivery: true,
      stock: 2,
      priceRub: 3490
    },
    {
      id: 150,
      serviceId: "genshin",
      category: "Услуги",
      title: "Прохождение Бездны 12-й этаж на 36★ и помощь с прокачкой",
      description: "Закрою Бездну на максимум звёзд или помогу собрать билды персонажам. Работаю по вашему аккаунту, пароль можно не сообщать — по коду входа.",
      seller: "AbyssHelp",
      rating: 5.0,
      reviews: 117,
      online: true,
      autoDelivery: false,
      stock: 12,
      priceRub: 650
    },
    {
      id: 151,
      serviceId: "valorant",
      category: "Игровая валюта и донат",
      title: "475 Valorant Points (VP) • Код для EU / RU",
      description: "Цифровой ваучер на 475 VP. Активируется в клиенте игры в разделе пополнения, код приходит сразу после оплаты.",
      seller: "ValoPoints",
      rating: 4.9,
      reviews: 210,
      online: true,
      autoDelivery: true,
      stock: 35,
      priceRub: 490
    },
    {
      id: 152,
      serviceId: "valorant",
      category: "Аккаунты",
      title: "Аккаунт Valorant с 15+ скинами и ножом Prime//2.0",
      description: "Аккаунт с редкими скинами и открытым ножом. Передаю полный доступ с почтой, регион EU.",
      seller: "ValoAcc",
      rating: 4.7,
      reviews: 62,
      online: false,
      autoDelivery: true,
      stock: 2,
      priceRub: 4290
    },
    {
      id: 153,
      serviceId: "valorant",
      category: "Услуги",
      title: "Буст ранга Valorant Silver → Diamond и калибровка",
      description: "Подниму ранг в паре с вами или на аккаунте. Начинаю в течение 15 минут, отчёт по каждой сессии — в чат.",
      seller: "RankUpValo",
      rating: 4.8,
      reviews: 73,
      online: true,
      autoDelivery: false,
      stock: 8,
      priceRub: 1350
    },
    {
      id: 154,
      serviceId: "minecraft",
      category: "Ключи активации",
      title: "Minecraft Dungeons (Ключ Microsoft Store • Global)",
      description: "Лицензионный ключ для активации в Microsoft Store. Подходит для ПК и консолей Xbox.",
      seller: "CraftKeys",
      rating: 5.0,
      reviews: 830,
      online: true,
      autoDelivery: true,
      stock: 10,
      priceRub: 1190
    },
    {
      id: 155,
      serviceId: "minecraft",
      category: "Аккаунты",
      title: "Minecraft Java-аккаунт (лицензия Microsoft, смена почты)",
      description: "Полноценный аккаунт с лицензией Java Edition. Передаю доступ и помогаю привязать вашу почту.",
      seller: "MC_Accounts",
      rating: 4.6,
      reviews: 41,
      online: false,
      autoDelivery: true,
      stock: 3,
      priceRub: 890
    },
    {
      id: 156,
      serviceId: "minecraft",
      category: "Предметы",
      title: "Набор ресурсов и редких предметов на сервере Minecraft",
      description: "Передам ресурсы на выбранном сервере через сундук или трейд. Список и координаты согласуем в чате.",
      seller: "CraftShop",
      rating: 4.8,
      reviews: 52,
      online: true,
      autoDelivery: false,
      stock: 25,
      priceRub: 300
    },
    {
      id: 157,
      serviceId: "minecraft",
      category: "Услуги",
      title: "Настройка сервера Minecraft, модпаков и плагинов",
      description: "Помогу поднять сервер для друзей, установить модпак или настроить плагины. Работаю удалённо, объясню всё по шагам.",
      seller: "CraftHost",
      rating: 5.0,
      reviews: 96,
      online: true,
      autoDelivery: false,
      stock: 10,
      priceRub: 950
    },
    {
      id: 158,
      serviceId: "windows-office",
      category: "Ключи активации",
      title: "Microsoft Office 2021 Professional Plus (Ключ • Бессрочная лицензия)",
      description: "Оригинальный ключ продукта для Word, Excel, PowerPoint и Outlook. Активируется онлайн, лицензия бессрочная.",
      seller: "SoftLicense",
      rating: 5.0,
      reviews: 1540,
      online: true,
      autoDelivery: true,
      stock: 70,
      priceRub: 1290
    },
    {
      id: 159,
      serviceId: "windows-office",
      category: "Ключи активации",
      title: "Windows 10 Pro (Retail-ключ • Онлайн-активация)",
      description: "Ключ для активации Windows 10 Professional. После активации доступно бесплатное обновление до Windows 11.",
      seller: "OfficeKeyRU",
      rating: 4.9,
      reviews: 418,
      online: true,
      autoDelivery: true,
      stock: 60,
      priceRub: 450
    },
    {
      id: 160,
      serviceId: "windows-office",
      category: "Аккаунты",
      title: "Microsoft 365 Family (6 пользователей, 1 год) на ваш аккаунт",
      description: "Оформлю семейную подписку на ваш аккаунт Microsoft: Word, Excel, PowerPoint, 1 ТБ OneDrive каждому участнику.",
      seller: "OfficeKeyRU",
      rating: 4.9,
      reviews: 418,
      online: false,
      autoDelivery: false,
      stock: 12,
      priceRub: 1990
    },
    {
      id: 161,
      serviceId: "windows-office",
      category: "Услуги",
      title: "Установка Windows 11 и Office с активацией (удалённо)",
      description: "Установлю систему и пакет Office, настрою драйверы и активирую лицензии. Работаю удалённо через AnyDesk.",
      seller: "WinInstall",
      rating: 4.9,
      reviews: 127,
      online: true,
      autoDelivery: false,
      stock: 15,
      priceRub: 800
    },
    {
      id: 162,
      serviceId: "adobe",
      category: "Подписки",
      title: "Adobe Photoshop + Lightroom (1 месяц • На ваш Adobe ID)",
      description: "Оформлю подписку Photographer Plan на ваш аккаунт Adobe: Photoshop, Lightroom и 20 ГБ облака.",
      seller: "DesignSoft",
      rating: 4.9,
      reviews: 310,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 990
    },
    {
      id: 163,
      serviceId: "adobe",
      category: "Аккаунты",
      title: "Готовый аккаунт Adobe Creative Cloud (1 год, все приложения)",
      description: "Аккаунт с оплаченной подпиской Creative Cloud All Apps на 12 месяцев. Передаю данные и помогаю войти.",
      seller: "AdobeHub",
      rating: 4.7,
      reviews: 58,
      online: false,
      autoDelivery: true,
      stock: 4,
      priceRub: 2490
    },
    {
      id: 164,
      serviceId: "adobe",
      category: "Ключи активации",
      title: "Ключ активации Adobe Acrobat Pro DC (1 год, Windows / macOS)",
      description: "Ключ для активации Acrobat Pro DC на один компьютер. Подходит для работы с PDF, подписями и OCR.",
      seller: "CreativeKey",
      rating: 4.8,
      reviews: 83,
      online: true,
      autoDelivery: true,
      stock: 14,
      priceRub: 1790
    },
    {
      id: 165,
      serviceId: "jetbrains",
      category: "Подписки",
      title: "IntelliJ IDEA Ultimate (1 год • Активация на ваш аккаунт JetBrains)",
      description: "Оформлю годовую подписку на ваш аккаунт JetBrains. Поддерживаются все актуальные версии IDE и плагины.",
      seller: "DevTools_Store",
      rating: 5.0,
      reviews: 165,
      online: true,
      autoDelivery: false,
      stock: 10,
      priceRub: 1490
    },
    {
      id: 166,
      serviceId: "jetbrains",
      category: "Ключи активации",
      title: "PyCharm Professional + DataGrip (Ключ на 1 год)",
      description: "Ключ активации для двух продуктов JetBrains на один аккаунт. Выдаётся сразу после оплаты.",
      seller: "IDEKeys",
      rating: 4.9,
      reviews: 72,
      online: true,
      autoDelivery: true,
      stock: 15,
      priceRub: 1190
    },
    {
      id: 167,
      serviceId: "jetbrains",
      category: "Аккаунты",
      title: "Аккаунт JetBrains с подпиской All Products (осталось 11 месяцев)",
      description: "Готовый аккаунт с активной подпиской на все IDE. Передаю почту и помогаю сменить пароль.",
      seller: "LicensePro",
      rating: 4.6,
      reviews: 29,
      online: false,
      autoDelivery: true,
      stock: 2,
      priceRub: 1990
    },
    {
      id: 168,
      serviceId: "antivirus",
      category: "Ключи активации",
      title: "ESET NOD32 Smart Security Premium (1 год / 3 устройства)",
      description: "Код активации для защиты трёх устройств: Windows, macOS, Android. Активируется в личном кабинете ESET.",
      seller: "SecureKey",
      rating: 4.9,
      reviews: 231,
      online: true,
      autoDelivery: true,
      stock: 30,
      priceRub: 890
    },
    {
      id: 169,
      serviceId: "antivirus",
      category: "Ключи активации",
      title: "Dr.Web Security Space (1 год / 2 устройства • РФ)",
      description: "Лицензионный ключ для двух устройств. Подходит для Windows, macOS и Android, поддержка на русском.",
      seller: "AntivirusRU",
      rating: 4.8,
      reviews: 146,
      online: true,
      autoDelivery: true,
      stock: 25,
      priceRub: 990
    },
    {
      id: 170,
      serviceId: "antivirus",
      category: "Подписки",
      title: "Kaspersky Plus (1 год / 3 устройства • Подписка на ваш аккаунт)",
      description: "Оформлю подписку Kaspersky Plus на ваш My Kaspersky: антивирус, VPN и менеджер паролей на три устройства.",
      seller: "SoftLicense",
      rating: 5.0,
      reviews: 1540,
      online: true,
      autoDelivery: false,
      stock: 18,
      priceRub: 1290
    },
    {
      id: 171,
      serviceId: "telegram",
      category: "Подписки",
      title: "Telegram Premium на 12 месяцев • Подарком по @username",
      description: "Годовая подписка Telegram Premium в подарок. Достаточно указать @username, доступ к аккаунту не нужен.",
      seller: "TG_Express",
      rating: 5.0,
      reviews: 3120,
      online: true,
      autoDelivery: false,
      stock: 45,
      priceRub: 2390
    },
    {
      id: 172,
      serviceId: "telegram",
      category: "Подписки",
      title: "Telegram Premium на 1 месяц • Быстрое продление по @username",
      description: "Продлю или активирую Premium на месяц по вашему @username. Обычно занимает 2–5 минут.",
      seller: "PremiumGift",
      rating: 4.9,
      reviews: 874,
      online: true,
      autoDelivery: true,
      stock: 150,
      priceRub: 329
    },
    {
      id: 173,
      serviceId: "telegram",
      category: "Игровая валюта и донат",
      title: "100 Telegram Stars (Звёзды) • Мгновенно по нику",
      description: "Отправлю 100 звёзд подарком по @username. Звёзды можно тратить на подарки и оплату мини-приложений.",
      seller: "StarsFast",
      rating: 5.0,
      reviews: 1105,
      online: true,
      autoDelivery: true,
      stock: 500,
      priceRub: 190
    },
    {
      id: 174,
      serviceId: "telegram",
      category: "Игровая валюта и донат",
      title: "2500 Telegram Stars • Отправка подарком по @username",
      description: "Крупный пакет звёзд для подарков и покупок в мини-приложениях. Отправляю сразу после оплаты.",
      seller: "TG_Express",
      rating: 5.0,
      reviews: 3120,
      online: true,
      autoDelivery: true,
      stock: 90,
      priceRub: 4150
    },
    {
      id: 175,
      serviceId: "telegram",
      category: "Подарочные карты и промокоды",
      title: "Подарочный сертификат Telegram Premium на 3 месяца • Код активации",
      description: "Подарочный код на три месяца Premium. Получатель активирует его в разделе «Подарки» в приложении Telegram.",
      seller: "PremiumGift",
      rating: 4.9,
      reviews: 874,
      online: true,
      autoDelivery: true,
      stock: 60,
      priceRub: 690
    },
    {
      id: 176,
      serviceId: "telegram",
      category: "Прочее",
      title: "Подарок Telegram Premium «От имени отправителя» + открытка",
      description: "Оформлю Premium-подарок с анимацией и открыткой — получатель увидит, что подарок от вас. Нужен только @username.",
      seller: "GiftStars",
      rating: 4.8,
      reviews: 96,
      online: true,
      autoDelivery: false,
      stock: 40,
      priceRub: 850
    },
    {
      id: 177,
      serviceId: "spotify",
      category: "Подписки",
      title: "Spotify Premium Family (1 месяц • 6 аккаунтов)",
      description: "Семейная подписка на месяц для шести человек. Подключаю участников по приглашению, все плейлисты сохраняются.",
      seller: "MusicPass",
      rating: 4.9,
      reviews: 920,
      online: true,
      autoDelivery: false,
      stock: 15,
      priceRub: 590
    },
    {
      id: 178,
      serviceId: "spotify",
      category: "Подписки",
      title: "Spotify Premium на 12 месяцев • Оформление на ваш аккаунт",
      description: "Годовая подписка на ваш личный аккаунт Spotify. Без смены профиля и потери плейлистов, гарантия на весь срок.",
      seller: "SoundKeys",
      rating: 4.9,
      reviews: 487,
      online: true,
      autoDelivery: false,
      stock: 30,
      priceRub: 2490
    },
    {
      id: 179,
      serviceId: "spotify",
      category: "Аккаунты",
      title: "Готовый аккаунт Spotify Premium (1 месяц, свой плейлист)",
      description: "Новый аккаунт с активным Premium на месяц. Передаю логин и пароль, почту можно сменить на свою.",
      seller: "PremiumAcc",
      rating: 4.6,
      reviews: 67,
      online: false,
      autoDelivery: true,
      stock: 12,
      priceRub: 290
    },
    {
      id: 180,
      serviceId: "spotify",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Spotify Premium на 3 месяца (Global) • Код",
      description: "Код для пополнения подарочного баланса Spotify. Подходит для новых и существующих аккаунтов, регион Global.",
      seller: "SoundKeys",
      rating: 4.9,
      reviews: 487,
      online: true,
      autoDelivery: true,
      stock: 28,
      priceRub: 890
    },
    {
      id: 181,
      serviceId: "playstation",
      category: "Подписки",
      title: "PlayStation Plus Deluxe (3 месяца • Турция / США на выбор)",
      description: "Активирую подписку PS Plus Deluxe на ваш аккаунт выбранного региона. Доступ к каталогу игр и облачным сохранениям.",
      seller: "PSN_Turkey",
      rating: 4.9,
      reviews: 670,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 1990
    },
    {
      id: 182,
      serviceId: "playstation",
      category: "Подписки",
      title: "PlayStation Plus Essential (12 месяцев • Ключ для РФ аккаунта)",
      description: "Ключ активации годовой подписки Essential. Онлайн-мультиплеер и ежемесячные игры включены.",
      seller: "ConsolePlus",
      rating: 4.8,
      reviews: 312,
      online: true,
      autoDelivery: true,
      stock: 18,
      priceRub: 3490
    },
    {
      id: 183,
      serviceId: "playstation",
      category: "Аккаунты",
      title: "PSN-аккаунт (Турция) с 10+ играми и Plus на 3 месяца",
      description: "Готовый турецкий аккаунт с библиотекой игр и активной подпиской. Передаю почту и помогаю войти на консоли.",
      seller: "PSN_Turkey",
      rating: 4.9,
      reviews: 670,
      online: false,
      autoDelivery: true,
      stock: 3,
      priceRub: 2290
    },
    {
      id: 184,
      serviceId: "playstation",
      category: "Игровая валюта и донат",
      title: "Пополнение кошелька PlayStation Store 500 TL (Турция) • По логину",
      description: "Пополню бумажник турецкого PSN-аккаунта на 500 лир. Пароль не нужен, достаточно логина.",
      seller: "PSN_StoreRU",
      rating: 4.8,
      reviews: 255,
      online: true,
      autoDelivery: true,
      stock: 60,
      priceRub: 1390
    },
    {
      id: 185,
      serviceId: "playstation",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта PlayStation Store 25$ (США) • Цифровой код",
      description: "Код пополнения американского аккаунта PSN на 25 долларов. Приходит сразу после оплаты.",
      seller: "PSN_StoreRU",
      rating: 4.8,
      reviews: 255,
      online: true,
      autoDelivery: true,
      stock: 22,
      priceRub: 2390
    },
    {
      id: 186,
      serviceId: "xbox",
      category: "Подписки",
      title: "Xbox Game Pass Ultimate на 3 месяца (Ключ • Global)",
      description: "Ключ Game Pass Ultimate на 90 дней: сотни игр на консоли и ПК, облачный гейминг и EA Play.",
      seller: "XboxHub",
      rating: 4.8,
      reviews: 445,
      online: true,
      autoDelivery: true,
      stock: 15,
      priceRub: 2490
    },
    {
      id: 187,
      serviceId: "xbox",
      category: "Ключи активации",
      title: "Xbox Game Pass Core 12 месяцев (Ключ активации)",
      description: "Годовая подписка Game Pass Core для онлайн-игры на консоли и набора игр. Ключ глобальный.",
      seller: "GamePassKey",
      rating: 4.9,
      reviews: 389,
      online: true,
      autoDelivery: true,
      stock: 25,
      priceRub: 1990
    },
    {
      id: 188,
      serviceId: "xbox",
      category: "Ключи активации",
      title: "Forza Horizon 5 (Ключ Xbox / PC • Global)",
      description: "Цифровой ключ игры Forza Horizon 5 для Xbox и ПК. Активируется в Microsoft Store.",
      seller: "GamePassKey",
      rating: 4.9,
      reviews: 389,
      online: true,
      autoDelivery: true,
      stock: 12,
      priceRub: 2190
    },
    {
      id: 189,
      serviceId: "xbox",
      category: "Подарочные карты и промокоды",
      title: "Xbox Gift Card 25$ (США) • Код пополнения",
      description: "Подарочная карта для пополнения американского аккаунта Microsoft. Код приходит сразу после оплаты.",
      seller: "XboxCards",
      rating: 4.9,
      reviews: 178,
      online: true,
      autoDelivery: true,
      stock: 20,
      priceRub: 2390
    },
    {
      id: 190,
      serviceId: "chatgpt",
      category: "Подписки",
      title: "ChatGPT Plus на 3 месяца • Оплата на ваш личный аккаунт",
      description: "Оформлю подписку Plus на 3 месяца на ваш профиль OpenAI. Все диалоги и настройки сохраняются.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 12,
      priceRub: 5490
    },
    {
      id: 191,
      serviceId: "chatgpt",
      category: "Подписки",
      title: "ChatGPT Plus на 1 месяц • Быстрая активация на ваш аккаунт",
      description: "Оплата ChatGPT Plus на ваш существующий аккаунт. Обычно занимает 10–20 минут, гарантия на весь срок.",
      seller: "GPT_Shop",
      rating: 4.9,
      reviews: 356,
      online: true,
      autoDelivery: true,
      stock: 20,
      priceRub: 1990
    },
    {
      id: 192,
      serviceId: "chatgpt",
      category: "Аккаунты",
      title: "Готовый аккаунт ChatGPT Plus (1 месяц, личная почта)",
      description: "Новый аккаунт с активной подпиской Plus на месяц. Передаю данные и почту, помогу сменить пароль.",
      seller: "GPT_Shop",
      rating: 4.9,
      reviews: 356,
      online: false,
      autoDelivery: true,
      stock: 8,
      priceRub: 1690
    },
    {
      id: 193,
      serviceId: "chatgpt",
      category: "Подарочные карты и промокоды",
      title: "Подарочный сертификат OpenAI API на 10$ (промокод)",
      description: "Промокод для пополнения баланса API OpenAI. Активируется в кабинете разработчика, подходит для любых моделей.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: true,
      stock: 30,
      priceRub: 950
    },
    {
      id: 194,
      serviceId: "chatgpt",
      category: "Прочее",
      title: "ChatGPT Team (2 места, 1 месяц) • Приглашение в рабочее пространство",
      description: "Подключу вас в рабочее пространство ChatGPT Team: расширенные лимиты и доступ к последним моделям.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 6,
      priceRub: 3490
    },
    {
      id: 195,
      serviceId: "claude",
      category: "Подписки",
      title: "Claude Pro на 3 месяца • Продление вашего аккаунта",
      description: "Оформлю подписку Claude Pro на три месяца на ваш существующий аккаунт Anthropic. Гарантия на весь срок.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 10,
      priceRub: 5990
    },
    {
      id: 196,
      serviceId: "claude",
      category: "Аккаунты",
      title: "Готовый аккаунт Claude Pro (1 месяц, смена почты)",
      description: "Аккаунт с активной подпиской Pro на месяц. Передаю доступ и помогаю сменить почту на вашу.",
      seller: "ClaudeProRU",
      rating: 4.7,
      reviews: 64,
      online: false,
      autoDelivery: true,
      stock: 5,
      priceRub: 1790
    },
    {
      id: 197,
      serviceId: "claude",
      category: "Прочее",
      title: "Claude Max (5x) на 1 месяц • Индивидуальный доступ",
      description: "Подписка Claude Max с увеличенными лимитами в 5 раз. Оформляется на ваш аккаунт, доступ к Claude Code включён.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: false,
      stock: 5,
      priceRub: 5490
    },
    {
      id: 198,
      serviceId: "claude",
      category: "Прочее",
      title: "Пополнение API-баланса Anthropic на 20$ (на ваш аккаунт)",
      description: "Зачислю 20$ на счёт Anthropic API для работы с моделями Claude в ваших проектах. Нужен доступ к консоли разработчика.",
      seller: "ClaudeProRU",
      rating: 4.7,
      reviews: 64,
      online: true,
      autoDelivery: true,
      stock: 15,
      priceRub: 1890
    },
    {
      id: 199,
      serviceId: "midjourney",
      category: "Подписки",
      title: "Midjourney Basic Plan (1 месяц • 200 генераций)",
      description: "Базовая подписка Midjourney на ваш аккаунт Discord или Google. Хватит на 200 стандартных генераций.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 890
    },
    {
      id: 200,
      serviceId: "midjourney",
      category: "Подписки",
      title: "Midjourney Pro Plan (1 месяц • Fast-режим без лимитов)",
      description: "Подписка Pro с быстрым режимом и безлимитной расслабленной генерацией. Оформляется на ваш аккаунт.",
      seller: "ArtGen",
      rating: 4.9,
      reviews: 142,
      online: true,
      autoDelivery: false,
      stock: 8,
      priceRub: 5490
    },
    {
      id: 201,
      serviceId: "midjourney",
      category: "Аккаунты",
      title: "Аккаунт Midjourney Standard (1 месяц, готовый профиль Discord)",
      description: "Готовый профиль с активной подпиской Standard на месяц. Передаю доступ, помогу подключить бота Midjourney.",
      seller: "MJ_Shop",
      rating: 4.6,
      reviews: 38,
      online: false,
      autoDelivery: true,
      stock: 6,
      priceRub: 2490
    },
    {
      id: 202,
      serviceId: "suno",
      category: "Подписки",
      title: "Suno AI Premier Plan (10000 кредитов / 1 месяц)",
      description: "Максимальный тариф Suno: 10 000 кредитов, приоритетная генерация и коммерческие права на треки.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: false,
      stock: 8,
      priceRub: 2790
    },
    {
      id: 203,
      serviceId: "suno",
      category: "Аккаунты",
      title: "Готовый аккаунт Suno Pro (1 месяц, 2500 кредитов)",
      description: "Аккаунт с активной подпиской Pro. Передаю логин и пароль, почту можно сменить на свою.",
      seller: "SoundGen",
      rating: 4.7,
      reviews: 53,
      online: false,
      autoDelivery: true,
      stock: 8,
      priceRub: 990
    },
    {
      id: 204,
      serviceId: "suno",
      category: "Подарочные карты и промокоды",
      title: "Промокод на 1000 кредитов Suno AI для любого тарифа",
      description: "Код для пополнения баланса кредитов на существующем аккаунте Suno. Активируется в разделе Billing.",
      seller: "AudioAI",
      rating: 4.8,
      reviews: 74,
      online: true,
      autoDelivery: true,
      stock: 40,
      priceRub: 590
    },
    {
      id: 205,
      serviceId: "fortnite",
      category: "Игровая валюта и донат",
      title: "1000 V-Bucks (Fortnite) • Пополнение по Epic ID",
      description: "Пополню баланс V-Bucks на вашем аккаунте Epic Games. Нужен только Epic ID, пароль не требуется.",
      seller: "VbucksFast",
      rating: 4.9,
      reviews: 312,
      online: true,
      autoDelivery: false,
      stock: 80,
      priceRub: 790
    },
    {
      id: 206,
      serviceId: "fortnite",
      category: "Аккаунты",
      title: "Аккаунт Fortnite с 40+ скинами и редкими эмоциями (Full Access)",
      description: "Аккаунт с большой коллекцией скинов и эмоций. Передаю полный доступ вместе с почтой Epic Games.",
      seller: "FortniteAcc",
      rating: 4.7,
      reviews: 58,
      online: false,
      autoDelivery: true,
      stock: 3,
      priceRub: 2790
    },
    {
      id: 207,
      serviceId: "fortnite",
      category: "Услуги",
      title: "Прокачка уровня и выполнение испытаний Fortnite",
      description: "Помогу добраться до нужного уровня в боевом пропуске и закрыть испытания сезона. Работаю в паре или на аккаунте.",
      seller: "FNBoost",
      rating: 4.8,
      reviews: 91,
      online: true,
      autoDelivery: false,
      stock: 15,
      priceRub: 620
    },
    {
      id: 208,
      serviceId: "fortnite",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Fortnite 2800 V-Bucks (Global) • Код",
      description: "Цифровой код пополнения V-Bucks на 2800 штук. Активируется в Epic Games Launcher или на сайте Fortnite.",
      seller: "VbucksFast",
      rating: 4.9,
      reviews: 312,
      online: true,
      autoDelivery: true,
      stock: 25,
      priceRub: 1990
    },
    {
      id: 209,
      serviceId: "discord",
      category: "Подписки",
      title: "Discord Nitro Full (1 месяц • На ваш аккаунт)",
      description: "Активирую полный Nitro на ваш аккаунт Discord: HD-стримы, большие загрузки, бусты и кастомные эмодзи.",
      seller: "NitroShop",
      rating: 5.0,
      reviews: 642,
      online: true,
      autoDelivery: false,
      stock: 60,
      priceRub: 390
    },
    {
      id: 210,
      serviceId: "discord",
      category: "Подписки",
      title: "Discord Nitro Basic (3 месяца) • Быстрая активация",
      description: "Подписка Nitro Basic на три месяца: анимированная аватарка, свои эмодзи и увеличенные загрузки.",
      seller: "NitroShop",
      rating: 5.0,
      reviews: 642,
      online: true,
      autoDelivery: true,
      stock: 45,
      priceRub: 590
    },
    {
      id: 211,
      serviceId: "discord",
      category: "Подарочные карты и промокоды",
      title: "Discord Nitro Gift (1 месяц) • Подарочная ссылка",
      description: "Подарочная ссылка на месяц Nitro — можно активировать себе или отправить другу.",
      seller: "GiftHub",
      rating: 4.9,
      reviews: 204,
      online: true,
      autoDelivery: true,
      stock: 80,
      priceRub: 450
    },
    {
      id: 212,
      serviceId: "discord",
      category: "Аккаунты",
      title: "Аккаунт Discord с Nitro Full на 1 месяц и бустами",
      description: "Готовый аккаунт с активным Nitro и двумя бустами сервера. Передаю почту и помогаю сменить пароль.",
      seller: "AccHub",
      rating: 4.6,
      reviews: 37,
      online: false,
      autoDelivery: true,
      stock: 10,
      priceRub: 540
    },
    {
      id: 213,
      serviceId: "netflix",
      category: "Подписки",
      title: "Netflix Premium 4K (1 месяц • Отдельный профиль на ваш выбор)",
      description: "Подключу отдельный профиль в семейной подписке Premium: 4K HDR, две одновременные трансляции.",
      seller: "StreamPass",
      rating: 4.9,
      reviews: 728,
      online: true,
      autoDelivery: false,
      stock: 40,
      priceRub: 690
    },
    {
      id: 214,
      serviceId: "netflix",
      category: "Аккаунты",
      title: "Аккаунт Netflix Premium 4K (1 месяц, личный профиль)",
      description: "Новый аккаунт с подпиской Premium на месяц и личным профилем. Передаю данные для входа.",
      seller: "StreamAcc",
      rating: 4.7,
      reviews: 112,
      online: true,
      autoDelivery: true,
      stock: 15,
      priceRub: 890
    },
    {
      id: 215,
      serviceId: "netflix",
      category: "Подарочные карты и промокоды",
      title: "Подарочная карта Netflix 25$ (США) • Код пополнения",
      description: "Цифровой код для пополнения американского аккаунта Netflix на 25 долларов. Приходит сразу после оплаты.",
      seller: "StreamPass",
      rating: 4.9,
      reviews: 728,
      online: true,
      autoDelivery: true,
      stock: 20,
      priceRub: 2390
    },
    {
      id: 216,
      serviceId: "yandex-plus",
      category: "Подписки",
      title: "Яндекс Плюс на 6 месяцев • Активация на ваш аккаунт",
      description: "Активирую подписку Яндекс Плюс на ваш аккаунт по номеру телефона или почте. Музыка, Кинопоиск и кешбэк включены.",
      seller: "PlusMarket",
      rating: 4.9,
      reviews: 534,
      online: true,
      autoDelivery: false,
      stock: 50,
      priceRub: 1290
    },
    {
      id: 217,
      serviceId: "yandex-plus",
      category: "Подписки",
      title: "Яндекс Плюс Премиум на 1 месяц • Быстрое продление",
      description: "Продлю Плюс Премиум на месяц: расширенный каталог Кинопоиска и повышенный кешбэк баллами.",
      seller: "PlusMarket",
      rating: 4.9,
      reviews: 534,
      online: true,
      autoDelivery: true,
      stock: 80,
      priceRub: 399
    },
    {
      id: 218,
      serviceId: "yandex-plus",
      category: "Подарочные карты и промокоды",
      title: "Подарочный сертификат Яндекс Плюс на 3 месяца (промокод)",
      description: "Промокод на три месяца Яндекс Плюс — можно активировать на свой аккаунт или отправить близким.",
      seller: "PlusGift",
      rating: 4.8,
      reviews: 167,
      online: true,
      autoDelivery: true,
      stock: 45,
      priceRub: 690
    },
    {
      id: 219,
      serviceId: "yandex-plus",
      category: "Аккаунты",
      title: "Аккаунт Яндекс с активным Плюсом на 12 месяцев",
      description: "Готовый аккаунт с подпиской Плюс на год: Музыка, Кинопоиск и скидки на Маркете. Почту можно сменить.",
      seller: "PlusGift",
      rating: 4.8,
      reviews: 167,
      online: false,
      autoDelivery: true,
      stock: 10,
      priceRub: 1990
    },
    {
      id: 220,
      serviceId: "google-gemini",
      category: "Подписки",
      title: "Google AI Pro (Gemini Advanced) на 1 месяц • На ваш аккаунт",
      description: "Оформлю подписку Google AI Pro на ваш Google-аккаунт: Gemini Advanced, 2 ТБ Google One и доступ к Veo. Нужна только почта.",
      seller: "AI_Connect",
      rating: 5.0,
      reviews: 1120,
      online: true,
      autoDelivery: false,
      stock: 20,
      priceRub: 1790
    },
    {
      id: 221,
      serviceId: "google-gemini",
      category: "Аккаунты",
      title: "Готовый аккаунт Google One AI Premium (1 месяц)",
      description: "Новый Google-аккаунт с активной подпиской AI Premium на месяц. Передаю данные и помогаю сменить пароль.",
      seller: "GeminiShop",
      rating: 4.7,
      reviews: 49,
      online: false,
      autoDelivery: true,
      stock: 8,
      priceRub: 1290
    },
    {
      id: 222,
      serviceId: "google-gemini",
      category: "Прочее",
      title: "Gemini API: пополнение на 10$ (ключ на ваш проект)",
      description: "Пополню баланс Gemini API в Google AI Studio на 10 долларов. Нужен доступ к вашему проекту или API-ключу.",
      seller: "NeuralMarket",
      rating: 4.9,
      reviews: 280,
      online: true,
      autoDelivery: true,
      stock: 25,
      priceRub: 980
    },
    {
      id: 501,
      serviceId: "roblox",
      category: "Услуги",
      title: "Прокачка и помощь с прохождением рейдов в Anime Adventures",
      description: "Помогу пройти рейды, прокачать персонажей и собрать нужные предметы в Anime Adventures. Работаю по вашему аккаунту или в совместной игре — как удобнее.",
      seller: "TestCustomer",
      rating: 5.0,
      reviews: 12,
      online: true,
      autoDelivery: false,
      stock: 10,
      priceRub: 350
    },
    {
      id: 502,
      serviceId: "cs2",
      category: "Услуги",
      title: "Калибровка и совместная игра в Premier режиме CS2",
      description: "Помогу пройти калибровку или сыграть несколько матчей в Premier-режиме CS2. Обсуждаем удобное время в чате, играем вместе.",
      seller: "TestCustomer",
      rating: 5.0,
      reviews: 12,
      online: true,
      autoDelivery: false,
      stock: 5,
      priceRub: 500
    }
  ];

  const DEMO_REVIEWS = [
    {
      author: "KiberWolf",
      rating: 5,
      date: "07.12.2026",
      text: "Заказ пришёл за пару минут, всё соответствует описанию. Продавец на связи."
    },
    {
      author: "NovaTrade",
      rating: 5,
      date: "06.12.2026",
      text: "Брал второй раз, проблем не было. Быстро ответил в чате и помог с активацией."
    },
    {
      author: "Sergio",
      rating: 4,
      date: "05.12.2026",
      text: "Немного задержались с выдачей, но товар рабочий. В целом всё нормально."
    },
    {
      author: "AnimeFan",
      rating: 5,
      date: "04.12.2026",
      text: "Всё честно, сделка прошла без вопросов. Рекомендую продавца."
    },
    {
      author: "Mila",
      rating: 5,
      date: "03.12.2026",
      text: "Ключ пришёл сразу после оплаты. Продавец объяснил, как всё подключить."
    },
    {
      author: "Timur",
      rating: 4,
      date: "02.12.2026",
      text: "Пришлось подождать около часа, но результатом доволен. Спасибо."
    },
    {
      author: "Alex_77",
      rating: 5,
      date: "01.12.2026",
      text: "Отличный сервис, буду заказывать ещё. Цена адекватная."
    },
    {
      author: "Vlad",
      rating: 5,
      date: "30.11.2026",
      text: "Ответил быстро, выдал всё в течение пяти минут. Без проблем."
    },
    {
      author: "Kate",
      rating: 4,
      date: "29.11.2026",
      text: "Товар соответствует описанию, единственное — пришлось подождать. В остальном всё хорошо."
    },
    {
      author: "Rustam",
      rating: 5,
      date: "28.11.2026",
      text: "Помог разобраться с настройкой, хотя это не входило в заказ."
    },
    {
      author: "Nick",
      rating: 3,
      date: "27.11.2026",
      text: "Заказ выполнили, но пришлось напоминать о себе в чате. В итоге всё пришло."
    },
    {
      author: "Denis",
      rating: 5,
      date: "26.11.2026",
      text: "Всё быстро и без лишних вопросов. Продавец приятный в общении."
    }
  ];

  function getSellerOffset(seller) {
    const hash = String(seller)
      .split("")
      .reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return hash % DEMO_REVIEWS.length;
  }

  function getDemoReviews(seller) {
    const offset = getSellerOffset(seller);
    const indexes = [0, 1, 2]
      .map((i) => (offset + i) % DEMO_REVIEWS.length)
      .sort((a, b) => a - b);
    return indexes.map((index) => DEMO_REVIEWS[index]);
  }

  function getAllDemoReviews() {
    return DEMO_REVIEWS.slice();
  }

  const DEFAULT_STATE = {
    userName: USER_NAME_DEFAULT,
    currency: "RUB",
    balanceRub: 4500,
    frozenRub: 790,
    unread: {
      KiberVault: 1,
      TG_Express: 1
    },
    offers: DEFAULT_OFFERS,
    purchases: [
      {
        id: "PV-9041",
        date: "08.12.2026 14:15",
        title: "Telegram Premium на 3 месяца • Подарком по @username",
        seller: "TG_Express",
        amountRub: 790,
        status: "escrow",
        stage: 3
      },
      {
        id: "PV-8912",
        date: "03.12.2026 19:40",
        title: "Пополнение баланса Steam (РФ, Казахстан, СНГ)",
        seller: "SteamPay_Pro",
        amountRub: 540,
        status: "done",
        stage: 4,
        review: "Пришло за 2 минуты, спасибо!"
      }
    ],
    myListings: [
      {
        id: 501,
        serviceId: "roblox",
        category: "Услуги",
        title: "Прокачка и помощь с прохождением рейдов в Anime Adventures",
        priceRub: 350,
        stock: 10,
        active: true
      },
      {
        id: 502,
        serviceId: "cs2",
        category: "Услуги",
        title: "Калибровка и совместная игра в Premier режиме CS2",
        priceRub: 500,
        stock: 5,
        active: true
      }
    ],
    chats: {
      KiberVault: [
        { from: "seller", text: "Привет! На связи, если готов оформить заказ — сделаю за 5–10 минут.", time: "16:10" }
      ],
      TG_Express: [
        { from: "system", text: "Заказ #PV-9041 оплачен. Средства (790 ₽) заморожены в Безопасной сделке PayVault.", time: "14:15" },
        { from: "seller", text: "Подписка отправлена на указанный @username! Проверьте и подтвердите заказ.", time: "14:18" }
      ],
      AI_Connect: [
        { from: "seller", text: "Здравствуйте! Подключаем ChatGPT Plus и Claude Pro на ваш аккаунт за 10 минут.", time: "12:05" }
      ]
    },
    transactions: [
      { id: "TX-304", date: "08.12.2026", type: "Заморозка по заказу #PV-9041", amountRub: -790 },
      { id: "TX-303", date: "06.12.2026", type: "Пополнение баланса (СБП)", amountRub: 5000 },
      { id: "TX-302", date: "03.12.2026", type: "Оплата заказа #PV-8912", amountRub: -540 },
      { id: "TX-301", date: "01.12.2026", type: "Выплата за продажу лота #PV-8790", amountRub: 830 }
    ]
  };

  function normalizeState(state) {
    const defaults = JSON.parse(JSON.stringify(DEFAULT_STATE));

    if (!Array.isArray(state.offers)) state.offers = defaults.offers;
    state.offers = state.offers.filter((offer) => offer && typeof offer === "object");
    // Добавляем в сохранённое состояние новые лоты каталога (лоты пользователя не трогаем)
    const savedOfferIds = new Set(state.offers.map((offer) => offer.id));
    DEFAULT_OFFERS.forEach((offer) => {
      if (offer.id >= 500) return;
      if (!savedOfferIds.has(offer.id)) state.offers.push(JSON.parse(JSON.stringify(offer)));
    });
    if (!Array.isArray(state.purchases)) state.purchases = defaults.purchases;
    if (!Array.isArray(state.myListings)) state.myListings = defaults.myListings;
    if (!Array.isArray(state.transactions)) state.transactions = defaults.transactions;

    state.purchases = state.purchases.filter((purchase) => purchase && typeof purchase === "object");
    state.purchases.forEach((purchase) => {
      if (purchase.id != null) purchase.id = String(purchase.id);
      if (typeof purchase.amountRub !== "number" || !isFinite(purchase.amountRub)) purchase.amountRub = 0;

      if (purchase.status === "done") {
        purchase.stage = 4;
      } else {
        if (purchase.status !== "escrow") purchase.status = "escrow";
        if (typeof purchase.stage !== "number" || purchase.stage < 1 || purchase.stage > 4) {
          purchase.stage = 3;
        } else {
          purchase.stage = Math.min(3, Math.floor(purchase.stage));
        }
        if (typeof purchase.paidAt !== "number" || !isFinite(purchase.paidAt)) {
          purchase.paidAt = Date.now() - 18000;
        }
      }
    });

    const savedUserName = typeof state.userName === "string" ? state.userName.trim() : "";
    state.userName = isValidUserName(savedUserName) ? savedUserName : USER_NAME_DEFAULT;

    const ownListingIds = new Set(state.myListings.map((listing) => listing.id));
    state.offers.forEach((offer) => {
      if (offer && ownListingIds.has(offer.id)) offer.seller = state.userName;
    });

    if (!state.chats || typeof state.chats !== "object" || Array.isArray(state.chats)) {
      state.chats = defaults.chats;
    } else {
      Object.keys(state.chats).forEach((partner) => {
        if (!Array.isArray(state.chats[partner])) state.chats[partner] = [];
      });
    }

    const rawUnread =
      state.unread && typeof state.unread === "object" && !Array.isArray(state.unread) ? state.unread : {};
    const unread = {};
    Object.keys(state.chats).forEach((partner) => {
      const value = rawUnread[partner];
      unread[partner] = typeof value === "number" && value > 0 ? Math.floor(value) : 0;
    });
    state.unread = unread;

    if (typeof state.balanceRub !== "number") state.balanceRub = defaults.balanceRub;
    if (typeof state.frozenRub !== "number") state.frozenRub = defaults.frozenRub;
    if (!CURRENCIES[state.currency]) state.currency = defaults.currency;

    return state;
  }

  const CLEAN_VERSION = 2;

  // Чистое состояние пользователя: без переписок, покупок и истории операций
  function createCleanState() {
    const state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    state.currency = "RUB";
    state.balanceRub = 4500;
    state.frozenRub = 0;
    state.unread = {};
    state.chats = {};
    state.purchases = [];
    state.transactions = [];
    state.cleanVersion = CLEAN_VERSION;
    return state;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const clean = createCleanState();
        saveState(clean);
        return clean;
      }
      const parsed = JSON.parse(raw);
      // Одноразовая очистка старых сохранённых данных при обновлении
      if (!parsed || typeof parsed !== "object" || parsed.cleanVersion !== CLEAN_VERSION) {
        const clean = createCleanState();
        saveState(clean);
        return clean;
      }
      const normalized = normalizeState(Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed));
      saveState(normalized);
      return normalized;
    } catch (e) {
      const clean = createCleanState();
      saveState(clean);
      return clean;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Игнорируем ошибку при отключенном localStorage
    }
  }

  return {
    CURRENCIES,
    SECTIONS_META,
    SERVICES,
    USER_NAME_DEFAULT,
    USER_NAME_MAX_LENGTH,
    isValidUserName,
    getDemoReviews,
    getAllDemoReviews,
    loadState,
    saveState,
    createCleanState
  };
})();
