/* ==========================================================================
   PayVault — Логика страниц (index, catalog, lot, seller, purchases, sales, messages, finance, help, quiz)
   ========================================================================== */

(function () {
  "use strict";

  const {
    CURRENCIES,
    SECTIONS_META,
    SERVICES,
    USER_NAME_DEFAULT,
    USER_NAME_MAX_LENGTH,
    isValidUserName,
    getDemoReviews,
    loadState,
    saveState,
    createCleanState
  } = window.PayVaultData;
  const getAllDemoReviews = window.PayVaultData.getAllDemoReviews || (() => []);
  let state = loadState();
  if (!state.unread || typeof state.unread !== "object" || Array.isArray(state.unread)) state.unread = {};

  function formatMoney(amountRub) {
    const cur = CURRENCIES[state.currency] || CURRENCIES.RUB;
    const converted = amountRub * cur.rate;
    const digits = cur.code === "BYN" ? 2 : 0;
    const rounded = converted.toLocaleString("ru-RU", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
    return `${rounded} ${cur.symbol}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function starsFor(rating) {
    const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return "★".repeat(value) + "☆".repeat(5 - value);
  }

  function pluralRu(value, one, few, many) {
    const mod100 = Math.abs(Math.round(value)) % 100;
    const mod10 = mod100 % 10;
    if (mod100 > 10 && mod100 < 20) return many;
    if (mod10 > 1 && mod10 < 5) return few;
    if (mod10 === 1) return one;
    return many;
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function todayRu() {
    return new Date().toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function sellerUrl(name) {
    return `seller.html?seller=${encodeURIComponent(name)}`;
  }

  function getUserName() {
    return state.userName || USER_NAME_DEFAULT;
  }

  // Подставляет актуальный ник в шапку, мобильное меню и ссылки на профиль
  function updateUserIdentityUI() {
    const name = getUserName();
    document.querySelectorAll(".user-chip__name").forEach((el) => {
      el.textContent = name;
    });
    document.querySelectorAll("[data-profile-link]").forEach((link) => {
      link.setAttribute("href", sellerUrl(name));
    });
  }

  function randomToken(length) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function randomDigits(length) {
    let out = "";
    for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10);
    return out;
  }

  function makePromoCode() {
    return `PV-${randomToken(4)}-${randomToken(4)}`;
  }

  function makeActivationKey() {
    return [5, 5, 5, 5].map(() => randomToken(5)).join("-");
  }

  // Ответ продавца сразу после оплаты лота
  function buildSellerPurchaseReply(offer, order) {
    const id = order.id;
    const category = offer ? offer.category : "";

    if (offer && offer.autoDelivery) {
      if (category === "Подарочные карты и промокоды") {
        return `[Автовыдача] Заказ #${id} оплачен. Ваш промокод: ${makePromoCode()}. Активируйте его в разделе пополнения, затем проверьте заказ и подтвердите получение в «Покупках».`;
      }
      if (category === "Ключи активации") {
        return `[Автовыдача] Заказ #${id} оплачен. Ключ активации: ${makeActivationKey()}. Активируйте ключ и подтвердите получение заказа в «Покупках».`;
      }
      if (category === "Аккаунты") {
        return `[Автовыдача] Заказ #${id} оплачен. Данные аккаунта: логин user_${randomDigits(5)}, пароль ${randomToken(8)}. Смените пароль после входа и подтвердите заказ в «Покупках».`;
      }
      if (category === "Подписки") {
        return `[Автовыдача] Заказ #${id} оплачен. Подписка активирована, код подтверждения: ${makePromoCode()}. Проверьте доступ и подтвердите заказ в «Покупках».`;
      }
      if (category === "Игровая валюта и донат") {
        return `[Автовыдача] Заказ #${id} оплачен. Валюта / пополнение отправлены на ваш аккаунт, номер операции: ${makePromoCode()}. Зачисление занимает до 5 минут — подтвердите заказ в «Покупках» после проверки.`;
      }
      return `[Автовыдача] Заказ #${id} оплачен. Товар выдан, код получения: ${makePromoCode()}. Проверьте заказ и подтвердите получение в «Покупках».`;
    }

    const waitingReplies = {
      "Игровая валюта и донат": `Заказ #${id} получил, пополняю по вашему игровому ID. Ожидайте зачисления 5–15 минут — напишу сюда, когда всё придёт.`,
      "Подписки": `Заказ #${id} получил, оформляю подписку на ваш аккаунт. Ожидайте выдачи в течение 5–10 минут, напишу, когда будет готово.`,
      "Ключи активации": `Заказ #${id} получил, готовлю ключ активации. Ожидайте выдачи в течение пары минут.`,
      "Аккаунты": `Заказ #${id} принял, готовлю данные аккаунта. Ожидайте выдачи в течение 5–10 минут — всё придёт в этот чат.`,
      "Предметы": `Заказ #${id} принял, готовлю предмет к передаче. Отправьте трейд-ссылку или игровой ник в этот чат — выдам в течение 5 минут.`,
      "Подарочные карты и промокоды": `Заказ #${id} принял, готовлю код пополнения. Ожидайте — пришлю его в этот чат в течение 5 минут.`,
      "Услуги": `Заказ #${id} принял, приступаю к выполнению. Напишите в чат ваш игровой ник и удобное время — начну в течение 10 минут.`,
      "Прочее": `Заказ #${id} принял. Ожидайте выдачи — напишу в этот чат, как всё будет готово.`
    };
    return waitingReplies[category] || `Заказ #${id} принял. Ожидайте выдачи — напишу в чат, как всё будет готово.`;
  }

  // Сообщение с товаром / кодом, когда заказ переходит на этап «Товар выдан»
  function buildSellerDeliveryReply(offer, order) {
    const id = order.id;
    const category = offer ? offer.category : "";

    if (category === "Подарочные карты и промокоды") {
      return `Заказ #${id} выдан. Ваш промокод: ${makePromoCode()}. Активируйте его и подтвердите получение заказа в «Покупках».`;
    }
    if (category === "Ключи активации") {
      return `Заказ #${id} выдан. Ключ активации: ${makeActivationKey()}. Активируйте и подтвердите получение заказа в «Покупках».`;
    }
    if (category === "Аккаунты") {
      return `Заказ #${id} выдан. Данные аккаунта: логин user_${randomDigits(5)}, пароль ${randomToken(8)}. Смените пароль после входа и подтвердите заказ в «Покупках».`;
    }
    if (category === "Подписки") {
      return `Заказ #${id} выдан: подписка оформлена на ваш аккаунт. Проверьте доступ и подтвердите заказ в «Покупках».`;
    }
    if (category === "Игровая валюта и донат") {
      return `Заказ #${id} выдан: валюта зачислена на ваш аккаунт. Проверьте баланс и подтвердите заказ в «Покупках».`;
    }
    if (category === "Предметы") {
      return `Заказ #${id} выдан: предмет отправлен трейдом. Проверьте инвентарь и подтвердите заказ в «Покупках».`;
    }
    if (category === "Услуги" || category === "Прочее") {
      return `Заказ #${id} выполнен! Проверьте результат и подтвердите заказ в разделе «Покупки».`;
    }
    return `Заказ #${id} выдан. Проверьте товар и подтвердите заказ в разделе «Покупки».`;
  }

  function getUnreadTotal() {
    const unread = state.unread || {};
    return Object.keys(unread).reduce((sum, partner) => sum + (Number(unread[partner]) || 0), 0);
  }

  function clearUnread(partner) {
    if (!partner) return false;
    if (!state.unread) state.unread = {};
    if (!state.unread[partner]) return false;
    state.unread[partner] = 0;
    saveState(state);
    return true;
  }

  let toastTimer;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3200);
  }

  function updateHeaderUI() {
    const headerBal = document.getElementById("headerBalance");
    const mobileBal = document.getElementById("mobileBalance");
    const purchasesBadge = document.getElementById("purchasesBadge");
    const salesBadge = document.getElementById("salesBadge");
    const messagesBadge = document.getElementById("messagesBadge");
    const mobileMessagesBadge = document.getElementById("mobileMessagesBadge");
    const currencySelect = document.getElementById("currencySelect");

    if (headerBal) headerBal.textContent = formatMoney(state.balanceRub);
    if (mobileBal) mobileBal.textContent = formatMoney(state.balanceRub);
    if (purchasesBadge) {
      const activePurchases = state.purchases.filter((p) => p.status === "escrow").length;
      purchasesBadge.textContent = activePurchases;
      purchasesBadge.classList.toggle("hidden", activePurchases === 0);
    }
    if (salesBadge) salesBadge.textContent = state.myListings.length;

    const unreadTotal = getUnreadTotal();
    if (messagesBadge) {
      messagesBadge.textContent = unreadTotal;
      messagesBadge.classList.toggle("hidden", unreadTotal === 0);
    }
    if (mobileMessagesBadge) {
      mobileMessagesBadge.textContent = unreadTotal;
      mobileMessagesBadge.classList.toggle("hidden", unreadTotal === 0);
    }
    if (currencySelect) currencySelect.value = state.currency;
    updateUserIdentityUI();
  }

  function setupGlobalHeader(onCurrencyChange) {
    updateHeaderUI();

    const currencySelect = document.getElementById("currencySelect");
    if (currencySelect) {
      currencySelect.addEventListener("change", (e) => {
        state.currency = e.target.value;
        saveState(state);
        updateHeaderUI();
        if (typeof onCurrencyChange === "function") onCurrencyChange();
      });
    }

    const burgerBtn = document.getElementById("burgerBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    if (burgerBtn && mobileMenu) {
      const syncMenuState = () => {
        burgerBtn.setAttribute("aria-expanded", String(!mobileMenu.classList.contains("hidden")));
      };

      syncMenuState();
      burgerBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("hidden");
        syncMenuState();
      });

      document.addEventListener("click", (e) => {
        if (!mobileMenu.classList.contains("hidden") && !e.target.closest(".header")) {
          mobileMenu.classList.add("hidden");
          syncMenuState();
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !mobileMenu.classList.contains("hidden")) {
          mobileMenu.classList.add("hidden");
          syncMenuState();
        }
      });
    }

    // Глобальный поиск с автоподсказками
    const input = document.getElementById("globalSearchInput");
    const dropdown = document.getElementById("searchAutocomplete");
    if (input && dropdown) {
      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        if (!q) {
          dropdown.classList.add("hidden");
          return;
        }

        const matchedServices = SERVICES.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 5);
        const matchedOffers = state.offers.filter((o) => o.title.toLowerCase().includes(q)).slice(0, 5);

        if (matchedServices.length === 0 && matchedOffers.length === 0) {
          dropdown.innerHTML = `<div class="autocomplete__item">Ничего не найдено</div>`;
          dropdown.classList.remove("hidden");
          return;
        }

        let html = "";
        if (matchedServices.length > 0) {
          html += `<div class="autocomplete__group">Игры и сервисы</div>`;
          html += matchedServices
            .map(
              (s) => `
            <a class="autocomplete__item" href="catalog.html?service=${encodeURIComponent(s.id)}">
              <strong>${escapeHtml(s.name)}</strong>
              <span class="autocomplete__meta">Перейти в раздел →</span>
            </a>
          `
            )
            .join("");
        }

        if (matchedOffers.length > 0) {
          html += `<div class="autocomplete__group">Объявления</div>`;
          html += matchedOffers
            .map(
              (o) => `
            <a class="autocomplete__item" href="lot.html?id=${o.id}">
              <span>${escapeHtml(o.title)}</span>
              <span class="autocomplete__meta"><strong>${formatMoney(o.priceRub)}</strong></span>
            </a>
          `
            )
            .join("");
        }

        dropdown.innerHTML = html;
        dropdown.classList.remove("hidden");
      });

      document.addEventListener("click", (e) => {
        if (!e.target.closest(".header-search")) {
          dropdown.classList.add("hidden");
        }
      });
    }
  }

  // ==========================================================================
  // Главная: каталог сервисов и категорий
  // ==========================================================================
  function initIndexPage() {
    let activeSection = "all";
    let filterText = "";

    function renderDirectory() {
      const container = document.getElementById("directoryContainer");
      const q = filterText.trim().toLowerCase();
      const visibleSections = SECTIONS_META.filter((s) => activeSection === "all" || s.id === activeSection);

      let html = "";
      visibleSections.forEach((sec) => {
        const items = SERVICES.filter((srv) => {
          if (srv.section !== sec.id) return false;
          if (!q) return true;
          return (
            srv.name.toLowerCase().includes(q) ||
            srv.categories.some((c) => c.toLowerCase().includes(q))
          );
        });

        if (items.length === 0) return;

        const cardsHtml = items
          .map((srv) => {
            const count = state.offers.filter((o) => o.serviceId === srv.id).length;
            const sublinks = srv.categories
              .map(
                (cat) =>
                  `<a href="catalog.html?service=${encodeURIComponent(srv.id)}&cat=${encodeURIComponent(
                    cat
                  )}" class="directory-sublink">${escapeHtml(cat)}</a>`
              )
              .join("");

            return `
              <div class="directory-item">
                <div>
                  <a href="catalog.html?service=${encodeURIComponent(srv.id)}" class="directory-item__title">${escapeHtml(
              srv.name
            )}</a>
                  <span class="directory-item__count">${count}</span>
                </div>
                <div class="directory-item__links">${sublinks}</div>
              </div>
            `;
          })
          .join("");

        html += `
          <section class="catalog-section">
            <h2 class="catalog-section__heading">${escapeHtml(sec.title)}</h2>
            <div class="directory-grid">${cardsHtml}</div>
          </section>
        `;
      });

      container.innerHTML =
        html || `<p class="page-subtitle">По запросу «${escapeHtml(filterText)}» сервисы не найдены.</p>`;
    }

    document.querySelectorAll("[data-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSection = btn.dataset.sec;
        document.querySelectorAll("[data-sec]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderDirectory();
      });
    });

    const filterInput = document.getElementById("catalogFilterInput");
    if (filterInput) {
      filterInput.addEventListener("input", (e) => {
        filterText = e.target.value;
        renderDirectory();
      });
    }

    function renderHomeShowcase() {
      const popularIds = [102, 104, 117, 122, 110, 106, 209, 208];
      const picked = [];
      popularIds.forEach((id) => {
        const offer = state.offers.find((item) => item.id === id && item.stock > 0);
        if (offer && picked.indexOf(offer) === -1) picked.push(offer);
      });

      if (picked.length < 8) {
        const usedServices = new Set(picked.map((offer) => offer.serviceId));
        state.offers
          .filter(
            (offer) =>
              offer &&
              offer.stock > 0 &&
              picked.indexOf(offer) === -1 &&
              !usedServices.has(offer.serviceId)
          )
          .sort((a, b) => b.reviews - a.reviews || b.rating - a.rating)
          .forEach((offer) => {
            if (picked.length >= 8) return;
            picked.push(offer);
            usedServices.add(offer.serviceId);
          });
      }

      const serviceById = {};
      SERVICES.forEach((service) => {
        serviceById[service.id] = service;
      });

      const badges = {
        roblox: "RB",
        steam: "ST",
        cs2: "CS",
        dota2: "D2",
        brawlstars: "BS",
        genshin: "GI",
        valorant: "VL",
        minecraft: "MC",
        fortnite: "FN",
        "windows-office": "WIN",
        adobe: "AD",
        jetbrains: "JB",
        antivirus: "AV",
        telegram: "TG",
        spotify: "SP",
        playstation: "PS",
        xbox: "XB",
        discord: "DC",
        netflix: "NF",
        "yandex-plus": "Я+",
        chatgpt: "GPT",
        claude: "CL",
        midjourney: "MJ",
        suno: "SN",
        "google-gemini": "GM"
      };

      const iconStyles = [
        { bg: "#D1FAE5", fg: "#065F46" },
        { bg: "#DBEAFE", fg: "#1D4ED8" },
        { bg: "#EDE9FE", fg: "#6D28D9" },
        { bg: "#FEF3C7", fg: "#92400E" },
        { bg: "#FCE7F3", fg: "#9D174D" },
        { bg: "#CFFAFE", fg: "#0E7490" },
        { bg: "#FFEDD5", fg: "#C2410C" },
        { bg: "#E0E7FF", fg: "#4338CA" }
      ];

      const grid = document.getElementById("popularGrid");
      if (!grid) return;

      grid.innerHTML = picked
        .slice(0, 8)
        .map((offer, index) => {
          const service = serviceById[offer.serviceId];
          const style = iconStyles[index % iconStyles.length];
          const badge =
            badges[offer.serviceId] ||
            (service ? service.name.slice(0, 2).toUpperCase() : "PV");
          return `
          <a class="popular-card" href="lot.html?id=${encodeURIComponent(offer.id)}" style="--icon-bg:${style.bg};--icon-fg:${style.fg};">
            <div class="popular-card__head">
              <span class="popular-card__icon">${escapeHtml(badge)}</span>
              <span class="popular-card__service">${escapeHtml(
                service ? service.name : offer.serviceId
              )}</span>
              ${offer.autoDelivery ? `<span class="tag tag--auto">Автовыдача</span>` : ""}
            </div>
            <div class="popular-card__title">${escapeHtml(offer.title)}</div>
            <div class="popular-card__meta">
              <span class="rating-stars">★ ${Number(offer.rating).toFixed(1)}</span>
              <span>${Number(offer.reviews).toLocaleString("ru-RU")} отзывов</span>
            </div>
            <div class="popular-card__footer">
              <span class="popular-card__seller">${escapeHtml(offer.seller)}</span>
              <span class="popular-card__price">${formatMoney(offer.priceRub)}</span>
            </div>
          </a>
        `;
        })
        .join("");
    }

    function initCashMachine() {
      const counter = document.getElementById("cashCounter");
      const deals = document.getElementById("cashDeals");
      const bar = document.getElementById("cashBar");
      const replay = document.getElementById("cashReplay");
      const machine = document.getElementById("cashMachine");
      if (!counter || !deals || !bar) return;

      const baseRub = 2487350;
      const baseDeals = 12480;
      const userOrders = Array.isArray(state.purchases) ? state.purchases : [];
      const userVolumeRub = userOrders.reduce(
        (sum, order) => sum + (Number(order && order.amountRub) || 0),
        0
      );
      const userDeals = userOrders.length;
      const totalRub = baseRub + userVolumeRub;
      const totalDeals = baseDeals + userDeals;
      const duration = 1800;
      const formatInt = (value) => Math.max(0, Math.round(value)).toLocaleString("ru-RU");
      let frameId = null;
      let started = false;

      const mine = document.getElementById("cashMine");
      if (mine) {
        if (userDeals > 0) {
          mine.textContent = `Ваши заказы: +${formatInt(userVolumeRub)} ₽ · ${userDeals} ${pluralRu(
            userDeals,
            "заказ",
            "заказа",
            "заказов"
          )}`;
          mine.classList.remove("hidden");
        } else {
          mine.classList.add("hidden");
        }
      }

      function showFinal() {
        counter.textContent = formatInt(totalRub);
        deals.textContent = formatInt(totalDeals);
        bar.style.width = "100%";
      }

      function runCounter() {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = null;

        const reduceMotion =
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion || typeof window.requestAnimationFrame !== "function") {
          showFinal();
          return;
        }

        const startTime = performance.now();
        counter.textContent = "0";
        deals.textContent = "0";
        bar.style.width = "0%";

        function tick(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const moneyEase = 1 - Math.pow(1 - progress, 4);
          const dealsEase = 1 - Math.pow(1 - progress, 3);
          counter.textContent = formatInt(totalRub * moneyEase);
          deals.textContent = formatInt(totalDeals * dealsEase);
          bar.style.width = `${(progress * 100).toFixed(1)}%`;

          if (progress < 1) {
            frameId = requestAnimationFrame(tick);
          } else {
            frameId = null;
            showFinal();
          }
        }

        frameId = requestAnimationFrame(tick);
      }

      function startOnce() {
        if (started) return;
        started = true;
        runCounter();
      }

      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion || typeof window.IntersectionObserver !== "function") {
        startOnce();
      } else {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                startOnce();
                observer.disconnect();
              }
            });
          },
          { threshold: 0.25 }
        );
        observer.observe(machine || counter);
      }

      if (replay) {
        replay.addEventListener("click", () => {
          started = true;
          runCounter();
        });
      }

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && frameId) {
          // после возврата на вкладку счётчик досчитает до конца без зависания
          cancelAnimationFrame(frameId);
          frameId = null;
          showFinal();
        }
      });
    }

    setupGlobalHeader();
    renderDirectory();
    renderHomeShowcase();
    initCashMachine();
  }

  // ==========================================================================
  // Каталог: лоты выбранной игры или сервиса
  // ==========================================================================
  function initCatalogPage() {
    const serviceId = getParam("service") || "roblox";
    const service = SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
    const sectionMeta = SECTIONS_META.find((m) => m.id === service.section);

    let activeCategory = getParam("cat") || "Все категории";
    let lotSearch = "";
    let onlyOnline = false;
    let onlyAuto = false;
    let sortBy = "default";

    document.title = `${service.name} — Купить и продать на PayVault`;
    document.getElementById("crumbSection").textContent = sectionMeta ? sectionMeta.title : "";
    document.getElementById("crumbService").textContent = service.name;
    document.getElementById("serviceTitle").textContent = service.name;

    const sellBtn = document.getElementById("sellInServiceBtn");
    sellBtn.textContent = `+ Продать в ${service.name}`;
    sellBtn.href = `sales.html?service=${encodeURIComponent(service.id)}`;

    function renderTable() {
      if (activeCategory !== "Все категории" && !service.categories.includes(activeCategory)) {
        activeCategory = "Все категории";
      }

      const serviceOffers = state.offers.filter((o) => o.serviceId === service.id);
      const categories = ["Все категории", ...service.categories];

      const pillsContainer = document.getElementById("categoryPills");
      pillsContainer.innerHTML = categories
        .map((cat) => {
          const count =
            cat === "Все категории"
              ? serviceOffers.length
              : serviceOffers.filter((o) => o.category === cat).length;
          return `
            <button type="button" class="cat-pill ${activeCategory === cat ? "is-active" : ""}" data-cat="${escapeHtml(
            cat
          )}">
              ${escapeHtml(cat)} <span class="cat-pill__count">${count}</span>
            </button>
          `;
        })
        .join("");

      pillsContainer.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.dataset.cat;
          renderTable();
        });
      });

      let filtered = serviceOffers.filter((o) => {
        if (activeCategory !== "Все категории" && o.category !== activeCategory) return false;
        if (onlyOnline && !o.online) return false;
        if (onlyAuto && !o.autoDelivery) return false;
        if (lotSearch.trim()) {
          const q = lotSearch.trim().toLowerCase();
          const haystack = `${o.title} ${o.description || ""} ${o.seller} ${o.category}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });

      if (sortBy === "price-asc") {
        filtered = [...filtered].sort((a, b) => a.priceRub - b.priceRub);
      } else if (sortBy === "price-desc") {
        filtered = [...filtered].sort((a, b) => b.priceRub - a.priceRub);
      }

      const tbody = document.getElementById("offersTableBody");
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:24px; color:var(--text-muted);">Нет предложений по выбранным фильтрам.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map(
          (o) => `
        <tr onclick="window.location.href='lot.html?id=${o.id}'">
          <td>
            <div class="offer-desc">
              <span class="offer-tags">
                <span class="tag tag--cat">${escapeHtml(o.category)}</span>
                ${o.autoDelivery ? `<span class="tag tag--auto">Автовыдача</span>` : ""}
              </span>
              ${escapeHtml(o.title)}
            </div>
          </td>
          <td>
            <div class="seller-cell">
              <div class="seller-avatar">
                ${escapeHtml(o.seller.slice(0, 2).toUpperCase())}
                <span class="status-dot ${o.online ? "status-dot--online" : ""}"></span>
              </div>
              <div>
                <a class="seller-info__name seller-info__link" href="${sellerUrl(o.seller)}" onclick="event.stopPropagation()">${escapeHtml(
            o.seller
          )}</a>
                <div class="seller-info__meta"><span class="rating-stars">★ ${o.rating.toFixed(1)}</span> (${o.reviews})</div>
              </div>
            </div>
          </td>
          <td class="stock-cell">${o.stock} шт.</td>
          <td class="price-cell">${formatMoney(o.priceRub)}</td>
        </tr>
      `
        )
        .join("");
    }

    document.getElementById("lotSearchInput").addEventListener("input", (e) => {
      lotSearch = e.target.value;
      renderTable();
    });
    document.getElementById("onlyOnlineChk").addEventListener("change", (e) => {
      onlyOnline = e.target.checked;
      renderTable();
    });
    document.getElementById("onlyAutoChk").addEventListener("change", (e) => {
      onlyAuto = e.target.checked;
      renderTable();
    });
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      sortBy = e.target.value;
      renderTable();
    });

    setupGlobalHeader(renderTable);
    renderTable();
  }

  // ==========================================================================
  // Карточка лота и чат с продавцом
  // ==========================================================================
  function initLotPage() {
    const lotId = Number(getParam("id")) || 101;
    const offer = state.offers.find((o) => o.id === lotId) || state.offers[0];
    const service = SERVICES.find((s) => s.id === offer.serviceId) || SERVICES[0];

    clearUnread(offer.seller);

    document.title = `${offer.title} — PayVault`;
    const crumbService = document.getElementById("crumbService");
    crumbService.textContent = service.name;
    crumbService.href = `catalog.html?service=${encodeURIComponent(service.id)}`;
    document.getElementById("crumbCategory").textContent = offer.category;

    document.getElementById("lotTitle").textContent = offer.title;
    document.getElementById("specService").textContent = service.name;
    document.getElementById("specCategory").textContent = offer.category;
    document.getElementById("specDelivery").textContent = offer.autoDelivery
      ? "Мгновенная автовыдача 24/7"
      : "Передача продавцом в чате";
    document.getElementById("specStock").textContent = `${offer.stock} шт.`;
    document.getElementById("lotDescription").textContent = offer.description;

    const qtyInput = document.getElementById("buyQtyInput");
    qtyInput.max = Math.max(1, offer.stock);

    function updatePrices() {
      document.getElementById("specPrice").textContent = formatMoney(offer.priceRub);
      qtyInput.max = Math.max(1, offer.stock);
      const qty = Math.max(1, Math.min(Math.max(1, offer.stock), parseInt(qtyInput.value, 10) || 1));
      document.getElementById("buyTotalLabel").textContent = formatMoney(offer.priceRub * qty);
      document.getElementById("buyOfferBtn").disabled = offer.stock <= 0;
    }

    qtyInput.addEventListener("input", updatePrices);

    // Информация о продавце в шапке чата
    document.getElementById("sellerAvatar").innerHTML = `
      ${escapeHtml(offer.seller.slice(0, 2).toUpperCase())}
      <span class="status-dot ${offer.online ? "status-dot--online" : ""}"></span>
    `;
    const sellerNameEl = document.getElementById("sellerName");
    sellerNameEl.textContent = offer.seller;
    sellerNameEl.href = sellerUrl(offer.seller);
    document.getElementById("sellerProfileLink").href = sellerUrl(offer.seller);
    document.getElementById("sellerMeta").innerHTML = `<span class="rating-stars">★ ${offer.rating.toFixed(1)}</span> • ${
      offer.reviews
    } отзывов • ${offer.online ? "Онлайн" : "Был(а) недавно"}`;
    document.getElementById("dealChatInput").placeholder = `Написать продавцу ${offer.seller}...`;

    function renderSellerReviews() {
      const ownReviews = state.purchases
        .filter((purchase) => purchase.seller === offer.seller && purchase.review)
        .map((purchase) => ({
          author: "Вы",
          rating: purchase.rating,
          date: String(purchase.date || "").slice(0, 10),
          text: purchase.review
        }));

      const reviews = ownReviews.concat(getDemoReviews(offer.seller)).slice(0, 4);
      document.getElementById("reviewsSummary").textContent = `★ ${offer.rating.toFixed(1)} · ${offer.reviews} отзывов`;
      document.getElementById("sellerReviewsList").innerHTML = reviews
        .map(
          (review) => `
        <div class="review-item">
          <div class="review-item__top">
            <strong class="review-item__author">${escapeHtml(review.author)}</strong>
            ${review.rating ? `<span class="rating-stars">${starsFor(review.rating)}</span>` : ""}
            <span class="seller-info__meta">${escapeHtml(review.date)}</span>
          </div>
          <p class="review-item__text">${escapeHtml(review.text)}</p>
        </div>
      `
        )
        .join("");
    }

    function getChat() {
      if (!state.chats[offer.seller]) state.chats[offer.seller] = [];
      if (typeof state.unread[offer.seller] !== "number") state.unread[offer.seller] = 0;
      return state.chats[offer.seller];
    }

    function renderChat() {
      const box = document.getElementById("dealChatMessages");
      const messages = state.chats[offer.seller] || [];

      if (messages.length === 0) {
        box.innerHTML = `<div class="chat-empty">Задайте вопрос продавцу — сообщение появится здесь после отправки.</div>`;
        return;
      }

      box.innerHTML = messages
        .map(
          (m) => `
        <div class="chat-msg chat-msg--${m.from}">
          ${escapeHtml(m.text)}
          <span class="chat-msg__time">${escapeHtml(m.time)}</span>
        </div>
      `
        )
        .join("");
      box.scrollTop = box.scrollHeight;
    }

    document.getElementById("buyOfferBtn").addEventListener("click", () => {
      if (offer.stock <= 0) {
        showToast("Товар закончился.");
        return;
      }
      const qty = Math.max(1, Math.min(offer.stock, parseInt(qtyInput.value, 10) || 1));
      const totalRub = offer.priceRub * qty;

      if (state.balanceRub < totalRub) {
        showToast("Недостаточно средств на балансе. Пополните счёт в разделе «Финансы».");
        return;
      }

      state.balanceRub -= totalRub;
      state.frozenRub += totalRub;
      offer.stock = Math.max(0, offer.stock - qty);

      let orderId;
      do {
        orderId = "PV-" + Math.floor(1000 + Math.random() * 9000);
      } while (state.purchases.some((p) => p.id === orderId));
      const timeStr = new Date().toTimeString().slice(0, 5);
      const now = Date.now();

      const order = {
        id: orderId,
        offerId: offer.id,
        date: todayRu() + " " + timeStr,
        title: `${offer.title} (${qty} шт.)`,
        seller: offer.seller,
        amountRub: totalRub,
        status: "escrow",
        stage: offer.autoDelivery ? 3 : 1,
        autoDelivery: Boolean(offer.autoDelivery),
        paidAt: now
      };
      state.purchases.unshift(order);

      state.transactions.unshift({
        id: "TX-" + Math.floor(310 + Math.random() * 500),
        date: todayRu(),
        type: `Заморозка по заказу #${orderId}`,
        amountRub: -totalRub
      });

      const chat = getChat();
      chat.push({
        from: "system",
        text: `Оформлен заказ #${orderId} на сумму ${formatMoney(totalRub)}. Средства зарезервированы в Безопасной сделке.`,
        time: timeStr,
        ts: now
      });
      chat.push({
        from: "seller",
        text: buildSellerPurchaseReply(offer, order),
        time: timeStr,
        ts: now + 1
      });

      saveState(state);
      updateHeaderUI();
      qtyInput.value = Math.max(1, Math.min(offer.stock || 1, parseInt(qtyInput.value, 10) || 1));
      document.getElementById("specStock").textContent = `${offer.stock} шт.`;
      updatePrices();
      renderChat();
      showToast(`Заказ #${orderId} оплачен! Средства защищены Безопасной сделкой.`);
    });

    document.getElementById("dealChatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("dealChatInput");
      const text = input.value.trim();
      if (!text) return;

      getChat().push({
        from: "me",
        text,
        time: new Date().toTimeString().slice(0, 5),
        ts: Date.now()
      });
      input.value = "";
      saveState(state);
      updateHeaderUI();
      renderChat();

      setTimeout(() => {
        getChat().push({
          from: "seller",
          text: "Да, лот актуален! Можете оформлять покупку через кнопку слева, выдам сразу после оплаты.",
          time: new Date().toTimeString().slice(0, 5),
          ts: Date.now()
        });
        saveState(state);
        renderChat();
      }, 900);
    });

    setupGlobalHeader(updatePrices);
    updatePrices();
    renderChat();
    renderSellerReviews();
  }

  // ==========================================================================
  // Мои покупки
  // ==========================================================================
  const ORDER_STAGES = ["Оплачен", "В работе", "Товар выдан", "Подтверждён"];

  function syncOrderStages() {
    const changed = [];
    const now = Date.now();

    state.purchases.forEach((order) => {
      if (!order) return;

      if (order.status === "done") {
        if (order.stage !== 4) {
          order.stage = 4;
          changed.push(order);
        }
        return;
      }

      const current = typeof order.stage === "number" && order.stage >= 1 ? Math.min(3, order.stage) : 3;
      let next = current;

      if (typeof order.paidAt === "number") {
        const elapsed = now - order.paidAt;
        if (order.autoDelivery || elapsed >= 18000) next = 3;
        else if (elapsed >= 6000) next = 2;
        else next = 1;
      } else {
        // Старые заказы без времени оплаты не должны застревать в ожидании
        next = 3;
      }

      if (next > current) {
        order.stage = next;
        changed.push(order);

        if (next === 3 && !order.autoDelivery) {
          const offer = state.offers.find((o) => o.id === order.offerId);
          if (!state.chats[order.seller]) state.chats[order.seller] = [];
          state.chats[order.seller].push({
            from: "seller",
            text: buildSellerDeliveryReply(offer, order),
            time: new Date().toTimeString().slice(0, 5),
            ts: Date.now()
          });
          state.unread[order.seller] = (state.unread[order.seller] || 0) + 1;
        }
      }
    });

    if (changed.length > 0) saveState(state);
    return changed;
  }

  function renderOrderSteps(stage) {
    const current = Math.max(1, Math.min(4, Number(stage) || 1));
    const steps = ORDER_STAGES.map((label, index) => {
      const num = index + 1;
      const stateClass = num < current ? "is-done" : num === current ? "is-current" : "";
      return `
        <div class="order-step ${stateClass}">
          <span class="order-step__dot">${num < current ? "✓" : num}</span>
          <span class="order-step__label">${label}</span>
        </div>
      `;
    }).join("");
    return `<div class="order-steps" role="img" aria-label="Этап ${current} из 4: ${
      ORDER_STAGES[current - 1]
    }">${steps}</div>`;
  }

  function initPurchasesPage() {
    let pendingOrder = null;
    let selectedRating = 5;

    function renderPurchases() {
      const tbody = document.getElementById("purchasesTableBody");
      // Активные заказы сверху, завершённые — ниже
      const orders = state.purchases
        .slice()
        .sort((a, b) => Number(a.status === "done") - Number(b.status === "done"));

      if (orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px; color:var(--text-muted);">У вас пока нет покупок. <a href="index.html">Перейти в каталог</a></td></tr>`;
        return;
      }

      tbody.innerHTML = orders
        .map((order, orderIndex) => {
          const stage = order.status === "done" ? 4 : Math.max(1, Math.min(3, Number(order.stage) || 1));
          let actionHtml;
          if (order.status === "done") {
            actionHtml = `<span class="seller-info__meta">Закрыт</span>`;
          } else if (stage >= 3) {
            actionHtml = `<button type="button" class="btn btn--primary btn--sm" data-confirm-order="${escapeHtml(
              order.id
            )}" data-order-index="${orderIndex}">Подтвердить выполнение</button>`;
          } else {
            actionHtml = `<span class="seller-info__meta">Ожидайте выдачи</span>`;
          }

          return `
        <tr>
          <td><strong>#${escapeHtml(order.id)}</strong><br><span class="seller-info__meta order-date">${escapeHtml(order.date)}</span></td>
          <td>
            <div class="offer-desc">${escapeHtml(order.title)}</div>
            ${
              order.review
                ? `<div class="seller-info__meta" style="margin-top:4px;">Ваш отзыв: ${
                    order.rating ? `<span class="rating-stars">${starsFor(order.rating)}</span> ` : ""
                  }«${escapeHtml(order.review)}»</div>`
                : ""
            }
          </td>
          <td><a class="seller-info__link" href="${sellerUrl(order.seller)}">${escapeHtml(order.seller)}</a></td>
          <td class="order-stage-cell">${renderOrderSteps(stage)}</td>
          <td class="price-cell">${formatMoney(order.amountRub)}</td>
          <td style="text-align:right; white-space:nowrap;">${actionHtml}</td>
        </tr>
      `;
        })
        .join("");

      tbody.querySelectorAll("[data-confirm-order]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const order = orders[Number(btn.dataset.orderIndex)];
          if (!order || order.status === "done") return;
          pendingOrder = order;
          selectedRating = 5;
          document.getElementById("reviewOrderTitle").textContent = `Заказ #${order.id}: ${order.title}`;
          document.getElementById("reviewTextInput").value = "";
          document.querySelectorAll("#ratingPicker .star-btn").forEach((b) => {
            b.classList.toggle("active", Number(b.dataset.rating) === 5);
          });
          document.getElementById("reviewModal").classList.remove("hidden");
        });
      });
    }

    function closeModal() {
      document.getElementById("reviewModal").classList.add("hidden");
      pendingOrder = null;
    }

    document.getElementById("closeReviewModal").addEventListener("click", closeModal);
    document.getElementById("cancelReviewBtn").addEventListener("click", closeModal);

    const reviewModal = document.getElementById("reviewModal");
    reviewModal.addEventListener("click", (e) => {
      if (e.target === reviewModal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !reviewModal.classList.contains("hidden")) closeModal();
    });

    document.querySelectorAll("#ratingPicker .star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRating = Number(btn.dataset.rating);
        document.querySelectorAll("#ratingPicker .star-btn").forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.rating) === selectedRating);
        });
      });
    });

    document.getElementById("submitReviewBtn").addEventListener("click", () => {
      const order = pendingOrder;
      if (!order) {
        closeModal();
        return;
      }
      if (order.status !== "done") {
        order.status = "done";
        order.stage = 4;
        order.review =
          document.getElementById("reviewTextInput").value.trim() ||
          "Всё прошло хорошо, рекомендую продавца.";
        order.rating = selectedRating;
        state.frozenRub = Math.max(0, state.frozenRub - order.amountRub);
        saveState(state);
        updateHeaderUI();
        showToast(`Заказ #${order.id} подтверждён! Средства переведены продавцу.`);
      }
      closeModal();
      renderPurchases();
    });

    function refreshStages() {
      const changed = syncOrderStages();
      if (changed.length === 0) return;
      const delivered = changed.find((order) => order.status !== "done" && order.stage === 3);
      updateHeaderUI();
      renderPurchases();
      if (delivered) {
        showToast(`Заказ #${delivered.id} выдан — проверьте товар и подтвердите получение.`);
      }
    }

    syncOrderStages();
    setupGlobalHeader(renderPurchases);
    renderPurchases();
    setInterval(refreshStages, 2000);
  }

  // ==========================================================================
  // Мои продажи и добавление объявления
  // ==========================================================================
  function initSalesPage() {
    const defaultSrv = getParam("service") || SERVICES[0].id;
    const serviceSelect = document.getElementById("newOfferService");
    serviceSelect.innerHTML = SERVICES.map(
      (s) => `<option value="${s.id}" ${s.id === defaultSrv ? "selected" : ""}>${escapeHtml(s.name)}</option>`
    ).join("");

    const categorySelect = document.getElementById("newOfferCategory");

    function fillCategories() {
      const service = SERVICES.find((s) => s.id === serviceSelect.value) || SERVICES[0];
      categorySelect.innerHTML = service.categories
        .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
        .join("");
      categorySelect.value = service.categories[0];
    }

    serviceSelect.addEventListener("change", fillCategories);
    fillCategories();

    function renderListings() {
      const tbody = document.getElementById("myListingsBody");
      if (state.myListings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--text-muted);">У вас пока нет активных объявлений.</td></tr>`;
        return;
      }

      tbody.innerHTML = state.myListings
        .map((item) => {
          const srv = SERVICES.find((s) => s.id === item.serviceId);
          return `
          <tr>
            <td><strong>${escapeHtml(srv ? srv.name : item.serviceId)}</strong><br><span class="seller-info__meta">${escapeHtml(
            item.category
          )}</span></td>
            <td>${escapeHtml(item.title)}</td>
            <td>${item.stock} шт.</td>
            <td class="price-cell">${formatMoney(item.priceRub)}</td>
            <td style="text-align:right;">
              <button type="button" class="btn btn--secondary btn--sm" data-delete-listing="${item.id}">Снять</button>
            </td>
          </tr>
        `;
        })
        .join("");

      tbody.querySelectorAll("[data-delete-listing]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.deleteListing);
          state.myListings = state.myListings.filter((l) => l.id !== id);
          state.offers = state.offers.filter((o) => o.id !== id);
          saveState(state);
          updateHeaderUI();
          showToast("Объявление снято с публикации.");
          renderListings();
        });
      });
    }

    document.getElementById("newOfferForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const serviceId = serviceSelect.value;
      const category = categorySelect.value;
      const title = document.getElementById("newOfferTitle").value.trim();
      const description = document.getElementById("newOfferDesc").value.trim();
      const priceRub = Math.max(10, parseInt(document.getElementById("newOfferPrice").value, 10) || 100);
      const stock = Math.max(1, parseInt(document.getElementById("newOfferStock").value, 10) || 1);
      const autoDelivery = document.getElementById("newOfferAuto").checked;

      const newId = Date.now();
      state.myListings.unshift({ id: newId, serviceId, category, title, priceRub, stock, active: true });
      state.offers.unshift({
        id: newId,
        serviceId,
        category,
        title,
        description,
        seller: getUserName(),
        rating: 5.0,
        reviews: 12,
        online: true,
        autoDelivery,
        stock,
        priceRub
      });

      document.getElementById("newOfferTitle").value = "";
      document.getElementById("newOfferDesc").value = "";
      document.getElementById("newOfferAuto").checked = false;
      saveState(state);
      updateHeaderUI();
      showToast("Предложение опубликовано и добавлено в каталог!");
      renderListings();
    });

    setupGlobalHeader(renderListings);
    renderListings();
  }

  // ==========================================================================
  // Сообщения
  // ==========================================================================
  function initMessagesPage() {
    let activePartner = null;
    let draftPartner = null;
    const chatParam = getParam("chat");

    if (chatParam) {
      if (state.chats[chatParam]) activePartner = chatParam;
      else draftPartner = chatParam;
    }

    function lastActivity(partner) {
      const messages = state.chats[partner] || [];
      const last = messages[messages.length - 1];
      if (!last) return 0;
      if (typeof last.ts === "number") return last.ts;
      const [hours, minutes] = String(last.time || "0:0").split(":").map(Number);
      return (hours || 0) * 60 + (minutes || 0);
    }

    function appendSellerReply(partner) {
      const chat = state.chats[partner];
      if (!chat) return;
      chat.push({
        from: "seller",
        text: "Да, лот актуален! Можете оформлять покупку, выдам сразу после оплаты.",
        time: new Date().toTimeString().slice(0, 5),
        ts: Date.now()
      });
      if (draftPartner !== partner && activePartner !== partner) {
        state.unread[partner] = (state.unread[partner] || 0) + 1;
      }
      saveState(state);
      updateHeaderUI();
      renderMessenger();
    }

    function renderMessenger() {
      const partners = Object.keys(state.chats).sort((a, b) => lastActivity(b) - lastActivity(a));
      const dialogsList = document.getElementById("dialogsList");

      if (partners.length === 0 && !draftPartner) {
        activePartner = null;
        dialogsList.innerHTML = `<div class="dialog-empty">Пока нет диалогов</div>`;
        document.getElementById("activeDialogTitle").textContent = "Нет диалогов";
        document.getElementById("messengerScroll").innerHTML =
          `<div class="chat-empty">Начните диалог из карточки товара или лота.<br><a href="index.html">Перейти в каталог</a></div>`;
        document.getElementById("messengerInput").placeholder = "Введите сообщение...";
        return;
      }

      if (!draftPartner && (!activePartner || !state.chats[activePartner])) {
        activePartner = partners[0] || null;
      }

      if (activePartner && clearUnread(activePartner)) {
        updateHeaderUI();
      }

      let dialogsHtml = "";
      if (draftPartner) {
        dialogsHtml += `
          <div class="dialog-item is-active dialog-item--draft">
            <div class="dialog-item__top">
              <span>${escapeHtml(draftPartner)}</span>
              <span class="seller-info__meta">новый диалог</span>
            </div>
            <div class="dialog-item__preview">Сообщение ещё не отправлено</div>
          </div>
        `;
      }
      dialogsHtml += partners
        .map((partner) => {
          const msgs = state.chats[partner];
          const last = msgs[msgs.length - 1];
          const unread = state.unread[partner] || 0;
          return `
          <div class="dialog-item ${partner === activePartner && !draftPartner ? "is-active" : ""} ${
            unread > 0 ? "is-unread" : ""
          }" data-partner="${escapeHtml(partner)}">
            <div class="dialog-item__top">
              <span>${escapeHtml(partner)}</span>
              <span class="dialog-item__meta">
                ${unread > 0 ? `<span class="dialog-item__unread">${unread}</span>` : ""}
                <span class="seller-info__meta">${last ? escapeHtml(last.time) : ""}</span>
              </span>
            </div>
            <div class="dialog-item__preview">${last ? escapeHtml(last.text) : "Нет сообщений"}</div>
          </div>
        `;
        })
        .join("");

      dialogsList.innerHTML = dialogsHtml;

      dialogsList.querySelectorAll("[data-partner]").forEach((el) => {
        el.addEventListener("click", () => {
          activePartner = el.dataset.partner;
          draftPartner = null;
          renderMessenger();
        });
      });

      const scrollEl = document.getElementById("messengerScroll");
      const input = document.getElementById("messengerInput");

      if (draftPartner) {
        document.getElementById("activeDialogTitle").textContent = `Диалог с ${draftPartner}`;
        scrollEl.innerHTML = `<div class="chat-empty">Напишите продавцу ${escapeHtml(
          draftPartner
        )} — диалог сохранится после первого сообщения.</div>`;
        input.placeholder = `Написать ${draftPartner}...`;
        return;
      }

      document.getElementById("activeDialogTitle").innerHTML = `Диалог с <a class="seller-info__link" href="${sellerUrl(
        activePartner
      )}">${escapeHtml(activePartner)}</a>`;
      input.placeholder = "Введите сообщение...";
      const activeMsgs = state.chats[activePartner] || [];
      scrollEl.innerHTML = activeMsgs
        .map(
          (m) => `
        <div class="chat-msg chat-msg--${m.from}">
          ${escapeHtml(m.text)}
          <span class="chat-msg__time">${escapeHtml(m.time)}</span>
        </div>
      `
        )
        .join("");
      scrollEl.scrollTop = scrollEl.scrollHeight;
    }

    document.getElementById("messengerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("messengerInput");
      const text = input.value.trim();
      if (!text) return;

      const partner = draftPartner || activePartner;
      if (!partner) {
        showToast("Нет активного диалога для отправки сообщения.");
        return;
      }

      if (!state.chats[partner]) state.chats[partner] = [];
      if (draftPartner === partner) draftPartner = null;
      activePartner = partner;
      state.unread[partner] = 0;
      state.chats[partner].push({
        from: "me",
        text,
        time: new Date().toTimeString().slice(0, 5),
        ts: Date.now()
      });
      input.value = "";
      saveState(state);
      updateHeaderUI();
      renderMessenger();

      const replyPartner = partner;
      setTimeout(() => appendSellerReply(replyPartner), 1100);
    });

    setupGlobalHeader();
    renderMessenger();
  }

  // ==========================================================================
  // Финансы и баланс
  // ==========================================================================
  function initFinancePage() {
    const withdrawModal = document.getElementById("withdrawModal");
    const withdrawInput = document.getElementById("withdrawAmountInput");
    const withdrawError = document.getElementById("withdrawError");
    const withdrawAvailable = document.getElementById("withdrawAvailable");
    const withdrawAllBtn = document.getElementById("withdrawAllBtn");
    const confirmWithdrawBtn = document.getElementById("confirmWithdrawBtn");

    function renderFinance() {
      document.getElementById("financeCurrencyHint").textContent = `Отображение сумм в выбранной валюте региона (${
        CURRENCIES[state.currency].name
      }).`;
      document.getElementById("availableBalanceVal").textContent = formatMoney(state.balanceRub);
      document.getElementById("frozenBalanceVal").textContent = formatMoney(state.frozenRub);
      document.getElementById("topupBalanceBtn").textContent = `+ Пополнить на ${formatMoney(1000)}`;

      const tbody = document.getElementById("transactionsBody");
      if (state.transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:18px; color:var(--text-muted);">Операций пока нет.</td></tr>`;
        return;
      }
      tbody.innerHTML = state.transactions
        .map(
          (t) => `
        <tr>
          <td>${escapeHtml(t.id)}</td>
          <td>${escapeHtml(t.date)}</td>
          <td>${escapeHtml(t.type)}</td>
          <td class="price-cell" style="color:${t.amountRub >= 0 ? "var(--color-accent-hover)" : "var(--text-main)"};">
            ${t.amountRub >= 0 ? "+" : ""}${formatMoney(t.amountRub)}
          </td>
        </tr>
      `
        )
        .join("");
    }

    document.getElementById("topupBalanceBtn").addEventListener("click", () => {
      state.balanceRub += 1000;
      state.transactions.unshift({
        id: "TX-" + Math.floor(350 + Math.random() * 500),
        date: todayRu(),
        type: "Пополнение баланса (СБП / Карта)",
        amountRub: 1000
      });
      saveState(state);
      updateHeaderUI();
      showToast(`Баланс пополнен на ${formatMoney(1000)}`);
      renderFinance();
    });

    function setWithdrawError(message) {
      withdrawError.textContent = message || "";
      withdrawError.classList.toggle("hidden", !message);
    }

    function closeWithdrawModal() {
      withdrawModal.classList.add("hidden");
      setWithdrawError("");
    }

    function openWithdrawModal() {
      if (state.balanceRub < 500) {
        showToast(`Минимальная сумма для вывода — ${formatMoney(500)}.`);
        return;
      }
      withdrawAvailable.textContent = formatMoney(state.balanceRub);
      withdrawInput.value = "";
      withdrawInput.max = String(Math.floor(state.balanceRub));
      setWithdrawError("");
      withdrawModal.querySelectorAll("[data-withdraw-amount]").forEach((btn) => {
        btn.disabled = Number(btn.dataset.withdrawAmount) > state.balanceRub;
      });
      withdrawModal.classList.remove("hidden");
      withdrawInput.focus();
    }

    function submitWithdraw() {
      const amount = Math.floor(Number(withdrawInput.value));
      if (!Number.isFinite(amount) || amount <= 0) {
        setWithdrawError("Введите сумму вывода.");
        withdrawInput.focus();
        return;
      }
      if (amount < 500) {
        setWithdrawError(`Минимальная сумма для вывода — ${formatMoney(500)}.`);
        withdrawInput.focus();
        return;
      }
      if (amount > state.balanceRub) {
        setWithdrawError(`Недостаточно средств. Доступно: ${formatMoney(state.balanceRub)}.`);
        withdrawInput.focus();
        return;
      }

      state.balanceRub -= amount;
      state.transactions.unshift({
        id: "TX-" + Math.floor(350 + Math.random() * 500),
        date: todayRu(),
        type: "Заявка на вывод средств",
        amountRub: -amount
      });
      saveState(state);
      updateHeaderUI();
      closeWithdrawModal();
      showToast(`Заявка на вывод ${formatMoney(amount)} создана.`);
      renderFinance();
    }

    document.getElementById("withdrawBalanceBtn").addEventListener("click", openWithdrawModal);
    document.getElementById("closeWithdrawModal").addEventListener("click", closeWithdrawModal);
    document.getElementById("cancelWithdrawBtn").addEventListener("click", closeWithdrawModal);
    confirmWithdrawBtn.addEventListener("click", submitWithdraw);

    withdrawModal.addEventListener("click", (e) => {
      if (e.target === withdrawModal) closeWithdrawModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !withdrawModal.classList.contains("hidden")) closeWithdrawModal();
    });

    withdrawInput.addEventListener("input", () => setWithdrawError(""));
    withdrawInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitWithdraw();
      }
    });

    withdrawModal.querySelectorAll("[data-withdraw-amount]").forEach((btn) => {
      btn.addEventListener("click", () => {
        withdrawInput.value = btn.dataset.withdrawAmount;
        setWithdrawError("");
        withdrawInput.focus();
      });
    });

    withdrawAllBtn.addEventListener("click", () => {
      withdrawInput.value = String(Math.floor(state.balanceRub));
      setWithdrawError("");
      withdrawInput.focus();
    });

    setupGlobalHeader(renderFinance);
    renderFinance();
  }

  // ==========================================================================
  // Помощь и правила
  // ==========================================================================
  function initHelpPage() {
    setupGlobalHeader();

    const resetBtn = document.getElementById("resetDemoBtn");
    if (!resetBtn) return;

    const defaultLabel = resetBtn.textContent;
    let armed = false;
    let armTimer;

    resetBtn.addEventListener("click", () => {
      if (!armed) {
        armed = true;
        resetBtn.textContent = "Нажмите ещё раз для подтверждения";
        clearTimeout(armTimer);
        armTimer = setTimeout(() => {
          armed = false;
          resetBtn.textContent = defaultLabel;
        }, 5000);
        return;
      }
      clearTimeout(armTimer);
      saveState(createCleanState());
      window.location.reload();
    });
  }

  // ==========================================================================
  // Подбор лота: короткий квиз по каталогу
  // ==========================================================================
  const QUIZ_QUESTIONS = [
    {
      id: "goal",
      title: "Что вы хотите получить?",
      hint: "Выберите один вариант — потом можно вернуться и поменять.",
      options: [
        {
          value: "currency",
          label: "Игровую валюту или донат",
          desc: "Robux, VP, гемы, звёзды и пополнения",
          categories: ["Игровая валюта и донат"]
        },
        {
          value: "subscription",
          label: "Подписку или доступ к сервису",
          desc: "Telegram Premium, ChatGPT Plus, Spotify и другие",
          categories: ["Подписки"]
        },
        {
          value: "keys",
          label: "Ключ, аккаунт или подарочную карту",
          desc: "Активация игр и программ, готовые профили, коды пополнения",
          categories: ["Ключи активации", "Аккаунты", "Подарочные карты и промокоды"]
        },
        {
          value: "service",
          label: "Услугу или помощь",
          desc: "Прокачка, калибровка, совместная игра",
          categories: ["Услуги", "Прочее"]
        },
        {
          value: "any",
          label: "Пока не знаю — подберите",
          desc: "Покажем популярные лоты под ваш бюджет",
          categories: null
        }
      ]
    },
    {
      id: "section",
      title: "Какое направление ближе?",
      hint: "Так мы не будем смешивать игры, подписки и AI-сервисы.",
      options: [
        {
          value: "games",
          label: "Игры",
          desc: "Roblox, CS2, Dota 2, Brawl Stars, Genshin Impact..."
        },
        {
          value: "software",
          label: "Программы",
          desc: "Windows, Office, Adobe, JetBrains, антивирусы"
        },
        {
          value: "subscriptions",
          label: "Подписки",
          desc: "Telegram, Spotify, PlayStation, Xbox"
        },
        {
          value: "ai",
          label: "AI-сервисы",
          desc: "ChatGPT, Claude, Midjourney, Suno"
        },
        {
          value: "any",
          label: "Без разницы",
          desc: "Подберём среди всех направлений"
        }
      ]
    },
    {
      id: "budget",
      title: "На какой бюджет рассчитываете?",
      hint: "Если подходящих лотов мало, покажем ближайшие варианты.",
      options: [
        {
          value: "500",
          label: "До 500 ₽",
          desc: "Недорогие ключи, подписки и пополнения",
          max: 500
        },
        {
          value: "1000",
          label: "До 1000 ₽",
          desc: "Самый популярный диапазон",
          max: 1000
        },
        {
          value: "2000",
          label: "До 2000 ₽",
          desc: "Подписки и товары среднего ценника",
          max: 2000
        },
        {
          value: "any",
          label: "Без ограничений",
          desc: "Главное — подходящий лот",
          max: null
        }
      ]
    },
    {
      id: "priority",
      title: "Что для вас важнее?",
      hint: "По этому критерию отсортируем подборку.",
      options: [
        {
          value: "auto",
          label: "Мгновенная выдача",
          desc: "Автовыдача сразу после оплаты"
        },
        {
          value: "price",
          label: "Минимальная цена",
          desc: "Сначала самые доступные лоты"
        },
        {
          value: "rating",
          label: "Высокий рейтинг",
          desc: "Сначала продавцы с лучшими оценками"
        },
        {
          value: "reviews",
          label: "Много отзывов",
          desc: "Сначала продавцы с большим опытом"
        }
      ]
    }
  ];

  function initQuizPage() {
    let step = 0;
    let answers = {};

    const serviceById = {};
    SERVICES.forEach((service) => {
      serviceById[service.id] = service;
    });

    const sectionQuestion = QUIZ_QUESTIONS.find((question) => question.id === "section");

    function getSectionOptions() {
      const goal = answers.goal;
      if (!goal || !goal.categories) return sectionQuestion.options;

      const availableSections = {};
      state.offers.forEach((offer) => {
        if (!offer || offer.stock <= 0) return;
        if (!goal.categories.includes(offer.category)) return;
        const service = serviceById[offer.serviceId];
        if (!service) return;
        if (!availableSections[service.section]) availableSections[service.section] = [];
        if (availableSections[service.section].indexOf(service.name) === -1) {
          availableSections[service.section].push(service.name);
        }
      });

      const sections = Object.keys(availableSections);
      if (sections.length === 0) return sectionQuestion.options;

      return sectionQuestion.options
        .filter((option) => {
          if (option.value === "any") return sections.length > 1;
          return Boolean(availableSections[option.value]);
        })
        .map((option) => {
          if (option.value === "any") return option;
          if (goal.value === "currency" && option.value === "subscriptions") {
            return Object.assign({}, option, { desc: "Telegram Stars для мини-приложений и подарков" });
          }
          const services = availableSections[option.value];
          const desc = services.slice(0, 4).join(", ") + (services.length > 4 ? " и другие" : "");
          return Object.assign({}, option, { desc });
        });
    }

    function getOptionsForQuestion(question) {
      if (question.id === "section") return getSectionOptions();
      return question.options;
    }

    function getQuestionHint(question) {
      if (question.id === "section" && answers.goal && answers.goal.categories) {
        if (getSectionOptions().length === 1) {
          return "Для выбранной категории сейчас доступно только это направление.";
        }
        return "Показываем только направления, где есть подходящие лоты.";
      }
      return question.hint;
    }

    function getComparator(priority) {
      if (priority === "price") {
        return (a, b) => a.priceRub - b.priceRub || b.rating - a.rating;
      }
      if (priority === "rating") {
        return (a, b) => b.rating - a.rating || b.reviews - a.reviews || a.priceRub - b.priceRub;
      }
      if (priority === "reviews") {
        return (a, b) => b.reviews - a.reviews || b.rating - a.rating || a.priceRub - b.priceRub;
      }
      return (a, b) =>
        Number(b.autoDelivery) - Number(a.autoDelivery) ||
        b.rating - a.rating ||
        b.reviews - a.reviews ||
        a.priceRub - b.priceRub;
    }

    function buildResults() {
      const goal = answers.goal;
      const section = answers.section.value;
      const maxPrice = answers.budget.max;
      const compare = getComparator(answers.priority.value);

      const allOffers = state.offers.filter((offer) => offer && offer.stock > 0);
      if (allOffers.length === 0) return { offers: [], overBudget: false };

      const sectionOffers =
        section === "any"
          ? allOffers.slice()
          : allOffers.filter((offer) => {
              const service = serviceById[offer.serviceId];
              return service && service.section === section;
            });
      const pool = sectionOffers.length > 0 ? sectionOffers : allOffers.slice();

      const categoryOffers = goal.categories
        ? pool.filter((offer) => goal.categories.includes(offer.category))
        : pool.slice();

      let selected = categoryOffers.length > 0 ? categoryOffers : pool.slice();

      if (maxPrice != null) {
        const withinBudget = selected.filter((offer) => offer.priceRub <= maxPrice);
        if (withinBudget.length >= 2) {
          selected = withinBudget;
        } else if (withinBudget.length === 1) {
          const nearest = selected
            .filter((offer) => offer.priceRub > maxPrice)
            .sort((a, b) => a.priceRub - b.priceRub)
            .slice(0, 2);
          selected = withinBudget.concat(nearest);
        }
      }

      if (selected.length < 2) {
        const extras = pool.filter((offer) => selected.indexOf(offer) === -1).sort(compare);
        selected = selected.concat(extras).slice(0, 3);
      }

      const offers = selected
        .slice()
        .sort((a, b) => {
          const aGoal = goal.categories && !goal.categories.includes(a.category) ? 0 : 1;
          const bGoal = goal.categories && !goal.categories.includes(b.category) ? 0 : 1;
          if (aGoal !== bGoal) return bGoal - aGoal;
          if (maxPrice != null) {
            const aBudget = a.priceRub <= maxPrice ? 1 : 0;
            const bBudget = b.priceRub <= maxPrice ? 1 : 0;
            if (aBudget !== bBudget) return bBudget - aBudget;
          }
          return compare(a, b);
        })
        .slice(0, 3);
      const overBudget = maxPrice != null && offers.some((offer) => offer.priceRub > maxPrice);
      return { offers, overBudget };
    }

    function scrollToQuiz() {
      const card = document.querySelector(".quiz-card");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function restartQuiz() {
      step = 0;
      answers = {};
      renderQuiz();
      scrollToQuiz();
    }

    function renderResults(content) {
      if (!answers.goal || !answers.section || !answers.budget || !answers.priority) {
        step = 0;
        renderQuiz();
        return;
      }

      const result = buildResults();
      const chips = [
        answers.goal.label,
        answers.section.label,
        answers.budget.label,
        answers.priority.label
      ];

      document.getElementById("quizStepLabel").textContent = "Готово";
      document.getElementById("quizProgressBar").style.width = "100%";

      if (result.offers.length === 0) {
        content.innerHTML = `
          <h2 class="quiz-question">Пока нечего показать</h2>
          <p class="quiz-question-hint">В каталоге нет подходящих лотов. Попробуйте изменить ответы или посмотрите все предложения.</p>
          <div class="quiz-actions">
            <button type="button" class="btn btn--secondary" id="quizRestartBtn">Пройти заново</button>
            <a class="btn btn--primary" href="index.html">В каталог</a>
          </div>
        `;
        document.getElementById("quizRestartBtn").addEventListener("click", restartQuiz);
        return;
      }

      const cards = result.offers
        .map((offer) => {
          const service = serviceById[offer.serviceId];
          const serviceName = service ? service.name : offer.serviceId;
          return `
          <article class="quiz-result">
            <div class="quiz-result__main">
              <div class="quiz-result__tags">
                <span class="tag tag--cat">${escapeHtml(serviceName)}</span>
                ${offer.autoDelivery ? `<span class="tag tag--auto">Автовыдача</span>` : ""}
              </div>
              <a class="quiz-result__title" href="lot.html?id=${offer.id}">${escapeHtml(offer.title)}</a>
              <div class="quiz-result__meta">
                ${escapeHtml(offer.seller)} · <span class="rating-stars">★ ${offer.rating.toFixed(1)}</span> · ${
            offer.reviews
          } отзывов · ${escapeHtml(offer.category)}
              </div>
            </div>
            <div class="quiz-result__side">
              <div class="quiz-result__price">${formatMoney(offer.priceRub)}</div>
              <a class="btn btn--primary btn--sm" href="lot.html?id=${offer.id}">К лоту</a>
            </div>
          </article>
        `;
        })
        .join("");

      const budgetNote = result.overBudget
        ? `<div class="quiz-note">В выбранном направлении мало лотов до ${formatMoney(
            answers.budget.max
          )} — в подборку попали ближайшие варианты.</div>`
        : "";

      content.innerHTML = `
        <div class="quiz-result-head">
          <div>
            <h2 class="quiz-question">Готово — вот что подходит</h2>
            <p class="quiz-question-hint">Мы отсортировали предложения по вашим ответам. Заказ можно оформить через Безопасную сделку.</p>
          </div>
        </div>
        <div class="quiz-chips">
          ${chips.map((chip) => `<span class="quiz-chip">${escapeHtml(chip)}</span>`).join("")}
        </div>
        ${budgetNote}
        <div class="quiz-results">${cards}</div>
        <div class="quiz-actions">
          <button type="button" class="btn btn--secondary" id="quizRestartBtn">Пройти заново</button>
          <a class="btn btn--dark" href="index.html">Вернуться в каталог</a>
        </div>
      `;

      document.getElementById("quizRestartBtn").addEventListener("click", restartQuiz);
    }

    function renderQuiz() {
      const content = document.getElementById("quizContent");
      if (step >= QUIZ_QUESTIONS.length) {
        renderResults(content);
        return;
      }

      const question = QUIZ_QUESTIONS[step];
      const questionOptions = getOptionsForQuestion(question);
      const currentAnswer = answers[question.id];

      if (currentAnswer && !questionOptions.some((option) => option.value === currentAnswer.value)) {
        delete answers[question.id];
      }

      document.getElementById("quizStepLabel").textContent = `Шаг ${step + 1} из ${QUIZ_QUESTIONS.length}`;
      document.getElementById("quizProgressBar").style.width = `${Math.round(
        (step / QUIZ_QUESTIONS.length) * 100
      )}%`;

      const options = questionOptions
        .map((option, index) => {
          const selected = answers[question.id] && answers[question.id].value === option.value;
          return `
          <button type="button" class="quiz-option ${selected ? "is-selected" : ""}" data-option-index="${index}">
            <span class="quiz-option__label">${escapeHtml(option.label)}</span>
            <span class="quiz-option__desc">${escapeHtml(option.desc)}</span>
          </button>
        `;
        })
        .join("");

      content.innerHTML = `
        <h2 class="quiz-question">${escapeHtml(question.title)}</h2>
        <p class="quiz-question-hint">${escapeHtml(getQuestionHint(question))}</p>
        <div class="quiz-options">${options}</div>
        <div class="quiz-nav">
          ${
            step > 0
              ? `<button type="button" class="btn btn--secondary btn--sm" id="quizBackBtn">← Назад</button>`
              : `<span></span>`
          }
          <span class="quiz-nav__hint">Выберите вариант, чтобы продолжить</span>
        </div>
      `;

      content.querySelectorAll("[data-option-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
          answers[question.id] = questionOptions[Number(btn.dataset.optionIndex)];
          step += 1;
          renderQuiz();
          scrollToQuiz();
        });
      });

      const backBtn = document.getElementById("quizBackBtn");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          step -= 1;
          renderQuiz();
          scrollToQuiz();
        });
      }
    }

    setupGlobalHeader(renderQuiz);
    renderQuiz();
  }

  // ==========================================================================
  // Страница продавца
  // ==========================================================================
  function initSellerPage() {
    const sellerName = getParam("seller") || "";
    const isOwnProfile = sellerName !== "" && sellerName === getUserName();
    const offers = state.offers.filter((offer) => offer && offer.seller === sellerName);
    const grid = document.getElementById("sellerGrid");
    const notFound = document.getElementById("sellerNotFound");

    if (!sellerName || (offers.length === 0 && !isOwnProfile)) {
      grid.classList.add("hidden");
      notFound.classList.remove("hidden");
      document.getElementById("crumbSeller").textContent = "Не найден";
      document.title = "Продавец не найден — PayVault";
      setupGlobalHeader();
      return;
    }

    const lead = offers[0] || { rating: 5.0, reviews: 12, online: true };
    const online = offers.length === 0 ? true : offers.some((offer) => offer.online);
    const serviceById = {};
    SERVICES.forEach((service) => {
      serviceById[service.id] = service;
    });

    document.title = `${sellerName} — продавец на PayVault`;
    document.getElementById("crumbSeller").textContent = sellerName;
    document.getElementById("sellerPageName").textContent = sellerName;
    document.getElementById("sellerPageAvatar").innerHTML = `
      ${escapeHtml(sellerName.slice(0, 2).toUpperCase())}
      <span class="status-dot ${online ? "status-dot--online" : ""}"></span>
    `;
    document.getElementById("sellerPageStatus").innerHTML = `
      <span class="status-dot ${online ? "status-dot--online" : ""}"></span>
      ${online ? "Онлайн" : "Был(а) недавно"}
    `;
    document.getElementById("sellerPageRating").innerHTML = `<span class="rating-stars">★ ${lead.rating.toFixed(1)}</span>`;
    document.getElementById("sellerPageReviews").textContent = lead.reviews.toLocaleString("ru-RU");
    document.getElementById("sellerPageLots").textContent = offers.length;

    const chatBtn = document.getElementById("sellerChatBtn");
    const editNameBtn = document.getElementById("sellerEditNameBtn");
    const note = document.getElementById("sellerCardNote");

    const nicknameModal = document.getElementById("nicknameModal");
    const nicknameInput = document.getElementById("nicknameInput");
    const nicknameError = document.getElementById("nicknameError");
    const nicknameSaveBtn = document.getElementById("saveNicknameBtn");
    const nicknamePreviewName = document.getElementById("nicknamePreviewName");
    const nicknamePreviewInitials = document.getElementById("nicknamePreviewInitials");

    function setNicknameError(message) {
      if (!nicknameError) return;
      nicknameError.textContent = message || "";
      nicknameError.classList.toggle("hidden", !message);
    }

    function updateNicknamePreview() {
      const value = (nicknameInput ? nicknameInput.value : "").trim();
      const shown = value || getUserName();
      if (nicknamePreviewName) nicknamePreviewName.textContent = shown;
      if (nicknamePreviewInitials) nicknamePreviewInitials.textContent = shown.slice(0, 2).toUpperCase();
    }

    function closeNicknameModal() {
      if (nicknameModal) nicknameModal.classList.add("hidden");
    }

    function openNicknameModal() {
      if (!nicknameModal || !nicknameInput) return;
      nicknameInput.value = getUserName();
      setNicknameError("");
      updateNicknamePreview();
      nicknameModal.classList.remove("hidden");
      nicknameInput.focus();
      nicknameInput.select();
    }

    function validateNickname(raw) {
      const currentName = getUserName();
      const value = String(raw || "").trim();
      if (!value) return { error: "Введите ник." };
      if (value.length < 3) return { error: "Ник должен быть не короче 3 символов." };
      if (value.length > USER_NAME_MAX_LENGTH) {
        return { error: `Ник должен быть не длиннее ${USER_NAME_MAX_LENGTH} символов.` };
      }
      if (!isValidUserName(value)) {
        return { error: "Можно использовать буквы, цифры, «_» и «-», без пробелов." };
      }
      if (value === currentName) return { error: "Это ваш текущий ник." };

      const lower = value.toLowerCase();
      if (lower !== currentName.toLowerCase()) {
        const ownIds = new Set(state.myListings.map((listing) => listing.id));
        const taken = state.offers.some(
          (offer) =>
            offer &&
            !ownIds.has(offer.id) &&
            String(offer.seller || "").toLowerCase() === lower
        );
        if (taken) return { error: "Этот ник уже занят другим продавцом — выберите другой." };
        const reserved = [
          "admin",
          "administrator",
          "payvault",
          "support",
          "system",
          "админ",
          "модератор",
          "поддержка",
          "система"
        ];
        if (reserved.indexOf(lower) !== -1) {
          return { error: "Этот ник зарезервирован администрацией — выберите другой." };
        }
      }
      return { value };
    }

    function applyNicknameChange(newName) {
      const oldName = getUserName();
      state.userName = newName;

      const ownIds = new Set(state.myListings.map((listing) => listing.id));
      state.offers.forEach((offer) => {
        if (offer && ownIds.has(offer.id)) offer.seller = newName;
      });

      state.purchases.forEach((purchase) => {
        if (purchase && purchase.seller === oldName) purchase.seller = newName;
      });

      if (oldName !== newName && state.chats && state.chats[oldName]) {
        const oldChat = state.chats[oldName];
        delete state.chats[oldName];
        state.chats[newName] = (state.chats[newName] || []).concat(oldChat);
        if (state.unread && state.unread[oldName]) {
          state.unread[newName] = (state.unread[newName] || 0) + state.unread[oldName];
          delete state.unread[oldName];
        }
      }

      saveState(state);
    }

    function submitNicknameChange() {
      if (!nicknameInput) return;
      const result = validateNickname(nicknameInput.value);
      if (result.error) {
        setNicknameError(result.error);
        nicknameInput.focus();
        return;
      }
      applyNicknameChange(result.value);
      try {
        sessionStorage.setItem("payvault_flash", `Профиль обновлён. Новый ник: «${result.value}».`);
      } catch (e) {
        // sessionStorage может быть недоступен
      }
      window.location.href = sellerUrl(result.value);
    }

    if (nicknameModal) {
      const closeBtn = document.getElementById("closeNicknameModal");
      const cancelBtn = document.getElementById("cancelNicknameBtn");
      if (closeBtn) closeBtn.addEventListener("click", closeNicknameModal);
      if (cancelBtn) cancelBtn.addEventListener("click", closeNicknameModal);
      nicknameModal.addEventListener("click", (e) => {
        if (e.target === nicknameModal) closeNicknameModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !nicknameModal.classList.contains("hidden")) closeNicknameModal();
      });
      if (nicknameSaveBtn) nicknameSaveBtn.addEventListener("click", submitNicknameChange);
      if (nicknameInput) {
        nicknameInput.addEventListener("input", () => {
          setNicknameError("");
          updateNicknamePreview();
        });
        nicknameInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitNicknameChange();
          }
        });
      }
    }

    if (isOwnProfile) {
      chatBtn.classList.add("hidden");
      note.textContent = "Это ваш профиль — так его видят покупатели.";
      if (editNameBtn) {
        editNameBtn.classList.remove("hidden");
        editNameBtn.addEventListener("click", openNicknameModal);
      }
    } else {
      chatBtn.href = `messages.html?chat=${encodeURIComponent(sellerName)}`;
    }

    const lotsBody = document.getElementById("sellerLotsBody");

    function renderLots() {
      if (offers.length === 0) {
        lotsBody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:18px; color:var(--text-muted);">Активных лотов пока нет. <a href="sales.html">Разместить объявление</a></td></tr>`;
        return;
      }

      lotsBody.innerHTML = offers
        .map((offer) => {
          const service = serviceById[offer.serviceId];
          return `
          <tr onclick="window.location.href='lot.html?id=${offer.id}'">
            <td>
              <div class="offer-desc">
                <span class="offer-tags">
                  ${service ? `<span class="tag tag--cat">${escapeHtml(service.name)}</span>` : ""}
                  <span class="tag tag--cat">${escapeHtml(offer.category)}</span>
                  ${offer.autoDelivery ? `<span class="tag tag--auto">Автовыдача</span>` : ""}
                </span>
                ${escapeHtml(offer.title)}
              </div>
            </td>
            <td class="stock-cell">${offer.stock} шт.</td>
            <td class="price-cell">${formatMoney(offer.priceRub)}</td>
          </tr>
        `;
        })
        .join("");
    }

    const ownReviews = state.purchases
      .filter((purchase) => purchase.seller === sellerName && purchase.review)
      .map((purchase) => ({
        author: "Вы",
        rating: purchase.rating,
        date: String(purchase.date || "").slice(0, 10),
        text: purchase.review
      }));
    const reviews = ownReviews.concat(getAllDemoReviews(sellerName));

    document.getElementById("sellerReviewsSummary").textContent = `★ ${lead.rating.toFixed(
      1
    )} · ${lead.reviews.toLocaleString("ru-RU")} отзывов`;
    document.getElementById("sellerReviewsNote").textContent =
      reviews.length < lead.reviews ? `Показаны последние ${reviews.length} отзывов.` : "";
    document.getElementById("sellerReviewsList").innerHTML = reviews
      .map(
        (review) => `
      <div class="review-item">
        <div class="review-item__top">
          <strong class="review-item__author">${escapeHtml(review.author)}</strong>
          ${review.rating ? `<span class="rating-stars">${starsFor(review.rating)}</span>` : ""}
          <span class="seller-info__meta">${escapeHtml(review.date)}</span>
        </div>
        <p class="review-item__text">${escapeHtml(review.text)}</p>
      </div>
    `
      )
      .join("");

    setupGlobalHeader(renderLots);
    renderLots();

    try {
      const flash = sessionStorage.getItem("payvault_flash");
      if (flash) {
        sessionStorage.removeItem("payvault_flash");
        showToast(flash);
      }
    } catch (e) {
      // sessionStorage может быть недоступен
    }
  }

  // ==========================================================================
  // Роутинг по атрибуту data-page на <body>
  // ==========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "index") initIndexPage();
    else if (page === "catalog") initCatalogPage();
    else if (page === "lot") initLotPage();
    else if (page === "seller") initSellerPage();
    else if (page === "purchases") initPurchasesPage();
    else if (page === "sales") initSalesPage();
    else if (page === "messages") initMessagesPage();
    else if (page === "finance") initFinancePage();
    else if (page === "help") initHelpPage();
    else if (page === "quiz") initQuizPage();
  });
})();
