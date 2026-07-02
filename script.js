(function () {
  "use strict";

  const Data = window.ModaVitrineData;
  if (!Data) {
    console.error("ModaVitrine: data.js deve ser carregado antes de script.js.");
    return;
  }

  const state = {
    store: Data.getStoreData(),
    collection: "todos",
    category: "todos",
    sort: "featured",
    slide: 0,
    carouselTimer: null,
    modalProductId: null,
    modalSize: "",
    modalColor: "",
    modalQuantity: 1,
    lastFocusedElement: null
  };
  const CAROUSEL_INTERVAL = 2300;

  const page = document.body.dataset.page || "";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const icons = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 8.5h11l1 11h-13l1-11Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>'
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function collectionLabel(id) {
    return state.store.collections.find((item) => item.id === id)?.label || id || "Coleção";
  }

  function categoryLabel(id) {
    return state.store.categories.find((item) => item.id === id)?.label || id || "Categoria";
  }

  function productById(id) {
    return state.store.products.find((product) => product.id === id);
  }

  function applyStoreSettings() {
    const settings = state.store.settings;
    document.documentElement.style.setProperty("--accent", settings.accentColor || "#C07D45");
    $$("[data-store-name]").forEach((node) => {
      node.textContent = settings.storeName;
    });
    $$("[data-store-slogan]").forEach((node) => {
      node.textContent = settings.slogan;
    });
    $$("[data-footer-text]").forEach((node) => {
      node.textContent = settings.footerText;
    });
    $$("[data-store-email]").forEach((node) => {
      node.textContent = settings.email;
      if (node.tagName === "A") node.href = `mailto:${settings.email}`;
    });
    $$("[data-store-address]").forEach((node) => {
      node.textContent = settings.address;
    });
    $$("[data-store-hours]").forEach((node) => {
      node.textContent = settings.openingHours;
    });
    $$("[data-store-instagram]").forEach((node) => {
      node.textContent = settings.instagram;
      if (node.tagName === "A") node.href = settings.instagramUrl || "https://instagram.com/";
    });
  }

  function createGlobalUI() {
    if (!document.body.dataset.publicPage) return;
    document.body.insertAdjacentHTML(
      "beforeend",
      `
        <div class="ui-overlay" data-overlay hidden></div>
        <aside class="cart-drawer" id="cart-drawer" aria-hidden="true" aria-labelledby="cart-title">
          <div class="drawer-header">
            <div>
              <span class="section-label">Sua seleção</span>
              <h2 id="cart-title">Sacola</h2>
            </div>
            <button class="icon-button" type="button" data-action="close-cart" aria-label="Fechar sacola">${icons.close}</button>
          </div>
          <div class="cart-items" data-cart-items></div>
          <div class="cart-footer" data-cart-footer></div>
        </aside>
        <div class="product-modal" id="product-modal" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="modal-product-title">
          <button class="icon-button modal-close" type="button" data-action="close-product" aria-label="Fechar detalhes">${icons.close}</button>
          <div data-product-modal-content></div>
        </div>
        <div class="toast-region" aria-live="polite" aria-atomic="true"></div>
        <div class="mobile-floating-actions" aria-label="Ações rápidas">
          <a class="floating-action favorite-float" href="favoritos.html" aria-label="Abrir favoritos">
            ${icons.heart}<span class="floating-count" data-favorite-count>0</span>
          </a>
          <button class="floating-action cart-float" type="button" data-action="open-cart" aria-label="Abrir sacola">
            ${icons.bag}<span class="floating-count" data-cart-count>0</span>
          </button>
        </div>
      `
    );
  }

  function setBodyLocked(locked) {
    document.body.classList.toggle("is-locked", locked);
  }

  function setOverlay(visible) {
    const overlay = $("[data-overlay]");
    if (!overlay) return;
    overlay.hidden = !visible;
    requestAnimationFrame(() => overlay.classList.toggle("is-visible", visible));
  }

  function showToast(message, type = "success") {
    const region = $(".toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `${type === "success" ? icons.check : ""}<span>${escapeHtml(message)}</span>`;
    region.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    window.setTimeout(() => {
      toast.classList.remove("is-visible");
      window.setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function initHeader() {
    const header = $(".site-header");
    const menuButton = $("[data-menu-toggle]");
    const mobileNav = $("[data-mobile-nav]");

    if (menuButton && mobileNav) {
      menuButton.innerHTML = icons.menu;
      menuButton.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("is-open");
        menuButton.innerHTML = open ? icons.close : icons.menu;
        menuButton.setAttribute("aria-expanded", String(open));
        setBodyLocked(open);
      });
      $$("a", mobileNav).forEach((link) =>
        link.addEventListener("click", () => {
          mobileNav.classList.remove("is-open");
          menuButton.innerHTML = icons.menu;
          menuButton.setAttribute("aria-expanded", "false");
          setBodyLocked(false);
        })
      );
    }

    const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 16);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    $$(".desktop-nav a, .mobile-nav a").forEach((link) => {
      const hrefFile = link.getAttribute("href")?.split("#")[0] || "";
      if (
        hrefFile === currentFile ||
        (currentFile === "" && hrefFile === "index.html") ||
        (currentFile === "index.html" && hrefFile === "index.html")
      ) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initFloatingActions() {
    const actions = $(".mobile-floating-actions");
    if (!actions) return;
    const update = () => {
      const shouldShow =
        window.innerWidth <= 900 &&
        window.scrollY > Math.min(520, Math.max(260, window.innerHeight * 0.55));
      actions.classList.toggle("is-visible", shouldShow);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  function updateCounts() {
    const cartCount = Data.getCart().reduce((total, item) => total + item.quantity, 0);
    const favoriteCount = Data.getFavorites().length;
    $$("[data-cart-count]").forEach((node) => {
      node.textContent = cartCount;
      node.classList.toggle("is-empty", cartCount === 0);
      node.classList.remove("is-bouncing");
      void node.offsetWidth;
      node.classList.add("is-bouncing");
    });
    $$("[data-favorite-count]").forEach((node) => {
      node.textContent = favoriteCount;
      node.classList.toggle("is-empty", favoriteCount === 0);
    });
  }

  function addToCart(productId, selectedSize = "", selectedColor = "", quantity = 1) {
    const product = productById(productId);
    if (!product || !product.available) {
      showToast("Este produto está indisponível no momento.", "error");
      return false;
    }
    const requiresSize = Array.isArray(product.sizes) && product.sizes.length > 0;
    const requiresColor = Array.isArray(product.colors) && product.colors.length > 0;
    if ((requiresSize && !selectedSize) || (requiresColor && !selectedColor)) {
      showToast("Escolha um tamanho e uma cor antes de adicionar à sacola.", "error");
      return false;
    }
    const cart = Data.getCart();
    const existing = cart.find(
      (item) =>
        item.productId === productId &&
        item.selectedSize === selectedSize &&
        item.selectedColor === selectedColor
    );
    if (existing) {
      existing.quantity += Math.max(1, Number(quantity) || 1);
    } else {
      cart.push({
        productId,
        name: product.name,
        price: product.price,
        image: product.image,
        selectedSize,
        selectedColor,
        quantity: Math.max(1, Number(quantity) || 1)
      });
    }
    Data.saveCart(cart);
    showToast(`${product.name} foi adicionado à sacola.`);
    return true;
  }

  function toggleFavorite(productId) {
    const product = productById(productId);
    if (!product) return;
    const favorites = Data.getFavorites();
    const index = favorites.indexOf(productId);
    if (index >= 0) {
      favorites.splice(index, 1);
      showToast(`${product.name} foi removido dos favoritos.`);
    } else {
      favorites.push(productId);
      showToast(`${product.name} foi salvo nos favoritos.`);
    }
    Data.saveFavorites(favorites);
    refreshFavoriteStates();
    if (page === "favoritos") renderFavoritesPage();
  }

  function refreshFavoriteStates() {
    const favorites = new Set(Data.getFavorites());
    $$("[data-action='toggle-favorite']").forEach((button) => {
      const active = favorites.has(button.dataset.productId);
      button.classList.toggle("is-favorite", active);
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute(
        "aria-label",
        active ? "Remover dos favoritos" : "Adicionar aos favoritos"
      );
    });
  }

  function productCard(product, variant = "") {
    const favorites = Data.getFavorites();
    const isFavorite = favorites.includes(product.id);
    const oldPrice =
      product.oldPrice && Number(product.oldPrice) > Number(product.price)
        ? `<span class="old-price">${Data.formatCurrency(product.oldPrice)}</span>`
        : "";
    const sizes = (product.sizes || [])
      .slice(0, 5)
      .map((size) => `<span>${escapeHtml(size)}</span>`)
      .join("");
    const badge = !product.available ? "Indisponível" : product.badge || "";
    return `
      <article class="product-card ${variant ? `product-card--${variant}` : ""} reveal"
        data-product-card="${escapeHtml(product.id)}" tabindex="0"
        aria-label="Abrir detalhes de ${escapeHtml(product.name)}">
        <div class="product-media">
          <img src="${escapeHtml(Data.resolveImage(product.image))}" alt="${escapeHtml(product.name)}" loading="lazy">
          ${badge ? `<span class="product-badge">${escapeHtml(badge)}</span>` : ""}
          <button class="favorite-button ${isFavorite ? "is-favorite" : ""}" type="button"
            data-action="toggle-favorite" data-product-id="${escapeHtml(product.id)}"
            aria-label="${isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
            aria-pressed="${String(isFavorite)}">${icons.heart}</button>
        </div>
        <div class="product-info">
          <p class="product-taxonomy">${escapeHtml(collectionLabel(product.collection))} · ${escapeHtml(categoryLabel(product.category))}</p>
          <h3>${escapeHtml(product.name)}</h3>
          <div class="product-price">${oldPrice}<strong>${Data.formatCurrency(product.price)}</strong></div>
          <div class="product-sizes" aria-label="Tamanhos disponíveis">${sizes || "<span>Único</span>"}</div>
          <div class="product-actions">
            <button class="button button--outline button--small" type="button" data-action="open-product" data-product-id="${escapeHtml(product.id)}">Ver detalhes</button>
            <button class="button button--primary button--small" type="button" data-action="quick-add" data-product-id="${escapeHtml(product.id)}" ${product.available ? "" : "disabled"}>${product.available ? "Adicionar à sacola" : "Indisponível"}</button>
          </div>
        </div>
      </article>
    `;
  }

  function initCarousel() {
    const root = $("[data-carousel]");
    if (!root) return;
    window.clearInterval(state.carouselTimer);
    state.carouselTimer = null;
    const slides = state.store.slides.filter((slide) => slide.active !== false);
    if (!slides.length) {
      root.innerHTML = `<div class="hero-empty"><h1>Moda para o seu momento</h1><a class="button button--primary" href="#produtos">Ver produtos</a></div>`;
      return;
    }
    state.slide = 0;
    root.innerHTML = `
      <div class="hero-track">
        ${slides
          .map(
            (slide, index) => `
              <article class="hero-slide ${index === 0 ? "is-active" : ""}" data-slide="${index}" aria-hidden="${index !== 0}">
                <div class="hero-copy">
                  ${slide.badge ? `<span class="hero-badge">${escapeHtml(slide.badge)}</span>` : ""}
                  <h1>${escapeHtml(slide.title)}</h1>
                  <p>${escapeHtml(slide.subtitle || state.store.settings.heroSubtitle)}</p>
                  <div class="hero-actions">
                    <a class="button button--primary" href="${escapeHtml(slide.target || "#colecao")}">Ver coleção</a>
                    <a class="button button--outline" href="#produtos">Ver produtos</a>
                  </div>
                </div>
                <div class="hero-image">
                  <img src="${escapeHtml(Data.resolveImage(slide.image))}" alt="${escapeHtml(slide.title)}" ${index === 0 ? "" : 'loading="lazy"'}>
                </div>
              </article>
            `
          )
          .join("")}
      </div>
      <div class="hero-controls container">
        <div class="carousel-dots" role="tablist" aria-label="Escolher destaque">
          ${slides
            .map(
              (_, index) =>
                `<button type="button" class="${index === 0 ? "is-active" : ""}" data-action="go-slide" data-index="${index}" aria-label="Ir para destaque ${index + 1}"></button>`
            )
            .join("")}
        </div>
        <div class="carousel-arrows">
          <button class="icon-button" type="button" data-action="prev-slide" aria-label="Destaque anterior">${icons.arrowLeft}</button>
          <button class="icon-button" type="button" data-action="next-slide" aria-label="Próximo destaque">${icons.arrowRight}</button>
        </div>
      </div>
    `;

    const showSlide = (index) => {
      state.slide = (index + slides.length) % slides.length;
      $$(".hero-slide", root).forEach((slide, slideIndex) => {
        const active = slideIndex === state.slide;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      $$(".carousel-dots button", root).forEach((dot, dotIndex) =>
        dot.classList.toggle("is-active", dotIndex === state.slide)
      );
    };

    const stopAutoplay = () => {
      window.clearInterval(state.carouselTimer);
      state.carouselTimer = null;
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (slides.length <= 1 || document.hidden) return;
      state.carouselTimer = window.setInterval(() => {
        showSlide((state.slide + 1) % slides.length);
      }, CAROUSEL_INTERVAL);
    };

    root.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (action === "prev-slide") showSlide(state.slide - 1);
      if (action === "next-slide") showSlide(state.slide + 1);
      if (action === "go-slide") {
        showSlide(Number(event.target.closest("[data-index]").dataset.index));
      }
      if (["prev-slide", "next-slide", "go-slide"].includes(action)) startAutoplay();
    });
    root.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        showSlide(state.slide - 1);
        startAutoplay();
      }
      if (event.key === "ArrowRight") {
        showSlide(state.slide + 1);
        startAutoplay();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });
    startAutoplay();
  }

  function renderCollectionFilters() {
    const filters = $("[data-collection-filters]");
    if (!filters) return;
    filters.innerHTML = state.store.collections
      .filter((collection) => collection.active !== false)
      .map(
        (collection) => `
          <button type="button" class="filter-button ${state.collection === collection.id ? "is-active" : ""}"
            data-action="filter-collection" data-collection="${escapeHtml(collection.id)}">
            ${escapeHtml(collection.label)}
          </button>
        `
      )
      .join("");
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-collection]");
      if (!button) return;
      state.collection = button.dataset.collection;
      $$(".filter-button", filters).forEach((item) =>
        item.classList.toggle("is-active", item === button)
      );
      renderProducts();
    });
  }

  function initCatalogControls() {
    const category = $("[data-category-filter]");
    const sort = $("[data-sort-filter]");
    if (category) {
      category.innerHTML = `<option value="todos">Todas as categorias</option>${state.store.categories
        .filter((item) => item.active !== false)
        .map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.label)}</option>`)
        .join("")}`;
      category.addEventListener("change", () => {
        state.category = category.value;
        renderProducts();
      });
    }
    if (sort) {
      sort.addEventListener("change", () => {
        state.sort = sort.value;
        renderProducts();
      });
    }
  }

  function filteredProducts() {
    let products = [...state.store.products];
    if (state.collection === "promocoes") {
      products = products.filter((product) => product.promotion);
    } else if (state.collection !== "todos") {
      products = products.filter((product) => product.collection === state.collection);
    }
    if (state.category !== "todos") {
      products = products.filter((product) => product.category === state.category);
    }
    if (state.sort === "price-asc") products.sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") products.sort((a, b) => b.price - a.price);
    if (state.sort === "name") products.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (state.sort === "featured") {
      products.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return products;
  }

  function renderProducts() {
    const grid = $("[data-products-grid]");
    const count = $("[data-product-count]");
    if (!grid) return;
    const products = filteredProducts();
    if (count) count.textContent = `${products.length} ${products.length === 1 ? "peça" : "peças"}`;
    grid.innerHTML = products.length
      ? products.map((product) => productCard(product)).join("")
      : `
        <div class="empty-state">
          <span class="empty-state-mark">MV</span>
          <h3>Nenhuma peça encontrada</h3>
          <p>Tente outra combinação de coleção e categoria.</p>
          <button class="button button--outline" type="button" data-action="clear-filters">Limpar filtros</button>
        </div>
      `;
    observeReveals();
    refreshFavoriteStates();
  }

  function renderFeatured() {
    const grid = $("[data-featured-grid]");
    if (!grid) return;
    const products = state.store.products.filter((product) => product.featured).slice(0, 4);
    grid.innerHTML = products.map((product) => productCard(product, "featured")).join("");
  }

  function renderPromotions() {
    const grid = $("[data-promotions-grid]");
    if (!grid) return;
    const products = state.store.products.filter((product) => product.promotion).slice(0, 4);
    grid.innerHTML = products.map((product) => productCard(product, "promotion")).join("");
  }

  function renderTestimonials() {
    const grid = $("[data-testimonials]");
    if (!grid) return;
    const latestTestimonials = state.store.testimonials.slice(-3).reverse();
    grid.innerHTML = latestTestimonials
      .map(
        (item) => `
          <figure class="testimonial reveal">
            <div class="stars" aria-label="${Number(item.rating) || 5} de 5 estrelas">${"★".repeat(
              Math.max(1, Math.min(5, Number(item.rating) || 5))
            )}</div>
            <blockquote>“${escapeHtml(item.text)}”</blockquote>
            <figcaption>${escapeHtml(item.name)}</figcaption>
          </figure>
        `
      )
      .join("");
  }

  function openProductModal(productId) {
    const product = productById(productId);
    const modal = $("#product-modal");
    const content = $("[data-product-modal-content]");
    if (!product || !modal || !content) return;
    state.modalProductId = product.id;
    state.modalSize = "";
    state.modalColor = "";
    state.modalQuantity = 1;
    state.lastFocusedElement = document.activeElement;
    const isFavorite = Data.getFavorites().includes(product.id);
    const oldPrice =
      product.oldPrice && Number(product.oldPrice) > Number(product.price)
        ? `<span class="old-price">${Data.formatCurrency(product.oldPrice)}</span>`
        : "";
    content.innerHTML = `
      <div class="product-modal-layout">
        <div class="modal-product-image">
          <img src="${escapeHtml(Data.resolveImage(product.image))}" alt="${escapeHtml(product.name)}">
        </div>
        <div class="modal-product-details">
          <p class="product-taxonomy">${escapeHtml(collectionLabel(product.collection))} · ${escapeHtml(categoryLabel(product.category))}</p>
          <h2 id="modal-product-title">${escapeHtml(product.name)}</h2>
          <div class="modal-price">${oldPrice}<strong>${Data.formatCurrency(product.price)}</strong></div>
          <p class="modal-description">${escapeHtml(product.description)}</p>
          <div class="product-status ${product.available ? "is-available" : "is-unavailable"}">${product.available ? "Disponível" : "Indisponível"}</div>
          <fieldset class="choice-group">
            <legend>Tamanhos disponíveis</legend>
            <div class="choice-row">
              ${(product.sizes?.length ? product.sizes : [])
                .map(
                  (size) => `
                    <button class="choice-button" type="button"
                      data-action="select-size" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>
                  `
                )
                .join("") || '<span class="option-not-required">Este produto não possui variação de tamanho.</span>'}
            </div>
          </fieldset>
          <fieldset class="choice-group">
            <legend>Cores disponíveis</legend>
            <div class="choice-row">
              ${(product.colors?.length ? product.colors : [])
                .map(
                  (color) => `
                    <button class="choice-button choice-button--color" type="button"
                      data-action="select-color" data-color="${escapeHtml(color)}">${escapeHtml(color)}</button>
                  `
                )
                .join("") || '<span class="option-not-required">Este produto não possui variação de cor.</span>'}
            </div>
          </fieldset>
          <div class="quantity-row">
            <span>Quantidade</span>
            <div class="quantity-control">
              <button type="button" data-action="modal-quantity-minus" aria-label="Diminuir quantidade">${icons.minus}</button>
              <span data-modal-quantity>1</span>
              <button type="button" data-action="modal-quantity-plus" aria-label="Aumentar quantidade">${icons.plus}</button>
            </div>
          </div>
          <p class="option-message" data-option-message role="alert" hidden>
            Escolha um tamanho e uma cor antes de adicionar à sacola.
          </p>
          <div class="modal-actions">
            <button class="button button--outline favorite-wide ${isFavorite ? "is-favorite" : ""}" type="button"
              data-action="toggle-favorite" data-product-id="${escapeHtml(product.id)}" aria-pressed="${String(isFavorite)}">
              ${icons.heart}<span>${isFavorite ? "Favoritado" : "Favoritar"}</span>
            </button>
            <button class="button button--primary modal-add" type="button" data-action="modal-add" ${product.available ? "" : "disabled"}>
              ${product.available ? "Adicionar à sacola" : "Produto indisponível"}
            </button>
          </div>
        </div>
      </div>
    `;
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("is-open");
    setOverlay(true);
    setBodyLocked(true);
    $(".modal-close", modal)?.focus();
  }

  function closeProductModal() {
    const modal = $("#product-modal");
    if (!modal?.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    setOverlay(false);
    setBodyLocked(false);
    state.lastFocusedElement?.focus?.();
  }

  function cartViewModel() {
    return Data.getCart()
      .map((item) => {
        const liveProduct = productById(item.productId);
        const product =
          liveProduct ||
          (item.name
            ? {
                id: item.productId,
                name: item.name,
                price: item.price,
                image: item.image || Data.FALLBACK_IMAGE
              }
            : null);
        return product
          ? {
              ...item,
              product,
              unitPrice: Number(product.price) || Number(item.price) || 0,
              lineTotal:
                (Number(product.price) || Number(item.price) || 0) * item.quantity
            }
          : null;
      })
      .filter(Boolean);
  }

  function renderCart() {
    const itemsRoot = $("[data-cart-items]");
    const footer = $("[data-cart-footer]");
    if (!itemsRoot || !footer) return;
    const items = cartViewModel();
    if (!items.length) {
      itemsRoot.innerHTML = `
        <div class="empty-state empty-state--cart">
          <span class="empty-state-mark">${icons.bag}</span>
          <h3>Sua sacola está vazia</h3>
          <p>Escolha suas peças favoritas e volte aqui para revisar o pedido.</p>
          <button class="button button--outline" type="button" data-action="close-cart">Continuar comprando</button>
        </div>
      `;
      footer.innerHTML = "";
      return;
    }
    const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
    itemsRoot.innerHTML = items
      .map(
        (item) => `
          <article class="cart-item">
            <img src="${escapeHtml(Data.resolveImage(item.product.image))}" alt="${escapeHtml(item.product.name)}">
            <div class="cart-item-info">
              <div class="cart-item-top">
                <div>
                  <h3>${escapeHtml(item.product.name)}</h3>
                  <ul class="cart-option-list">
                    ${
                      item.selectedSize
                        ? `<li><span>Tamanho</span><strong>${escapeHtml(item.selectedSize)}</strong></li>`
                        : ""
                    }
                    ${
                      item.selectedColor
                        ? `<li><span>Cor</span><strong>${escapeHtml(item.selectedColor)}</strong></li>`
                        : ""
                    }
                  </ul>
                </div>
                <button class="remove-button" type="button" data-action="remove-cart-item"
                  data-product-id="${escapeHtml(item.productId)}"
                  data-selected-size="${escapeHtml(item.selectedSize)}"
                  data-selected-color="${escapeHtml(item.selectedColor)}"
                  aria-label="Remover ${escapeHtml(item.product.name)}">${icons.trash}</button>
              </div>
              <div class="cart-item-bottom">
                <div class="quantity-control">
                  <button type="button" data-action="cart-quantity-minus" data-product-id="${escapeHtml(
                    item.productId
                  )}" data-selected-size="${escapeHtml(
                    item.selectedSize
                  )}" data-selected-color="${escapeHtml(
                    item.selectedColor
                  )}" aria-label="Diminuir quantidade">${icons.minus}</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-action="cart-quantity-plus" data-product-id="${escapeHtml(
                    item.productId
                  )}" data-selected-size="${escapeHtml(
                    item.selectedSize
                  )}" data-selected-color="${escapeHtml(
                    item.selectedColor
                  )}" aria-label="Aumentar quantidade">${icons.plus}</button>
                </div>
                <div class="cart-price-detail">
                  <span>${Data.formatCurrency(item.unitPrice)} cada</span>
                  <strong>${Data.formatCurrency(item.lineTotal)}</strong>
                </div>
              </div>
            </div>
          </article>
        `
      )
      .join("");
    footer.innerHTML = `
      <div class="cart-total"><span>Total</span><strong>${Data.formatCurrency(total)}</strong></div>
      <p>Entrega, retirada e pagamento serão combinados no atendimento.</p>
      <button class="button button--whatsapp button--full" type="button" data-action="checkout-whatsapp">
        Finalizar pelo WhatsApp
      </button>
      <button class="text-button" type="button" data-action="clear-cart">Limpar sacola</button>
    `;
  }

  function openCart() {
    const drawer = $("#cart-drawer");
    if (!drawer) return;
    state.lastFocusedElement = document.activeElement;
    renderCart();
    drawer.setAttribute("aria-hidden", "false");
    drawer.classList.add("is-open");
    setOverlay(true);
    setBodyLocked(true);
    $("[data-action='close-cart']", drawer)?.focus();
  }

  function closeCart() {
    const drawer = $("#cart-drawer");
    if (!drawer?.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    setOverlay(false);
    setBodyLocked(false);
    state.lastFocusedElement?.focus?.();
  }

  function updateCartItem(productId, selectedSize, selectedColor, delta) {
    const cart = Data.getCart();
    const item = cart.find(
      (entry) =>
        entry.productId === productId &&
        entry.selectedSize === selectedSize &&
        entry.selectedColor === selectedColor
    );
    if (!item) return;
    item.quantity += delta;
    const normalized = cart.filter((entry) => entry.quantity > 0);
    Data.saveCart(normalized);
  }

  function removeCartItem(productId, selectedSize, selectedColor) {
    const cart = Data.getCart().filter(
      (entry) =>
        !(
          entry.productId === productId &&
          entry.selectedSize === selectedSize &&
          entry.selectedColor === selectedColor
        )
    );
    Data.saveCart(cart);
  }

  function checkoutWhatsApp() {
    const items = cartViewModel();
    if (!items.length) {
      showToast("Adicione pelo menos uma peça antes de finalizar.", "error");
      return;
    }
    const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const list = items
      .map(
        (item, index) => {
          const details = [
            `${index + 1}. ${item.product.name}`,
            item.selectedSize ? `Tamanho: ${item.selectedSize}` : "",
            item.selectedColor ? `Cor: ${item.selectedColor}` : "",
            `Quantidade: ${item.quantity}`,
            `Valor unitário: ${Data.formatCurrency(item.unitPrice)}`,
            `Subtotal: ${Data.formatCurrency(item.lineTotal)}`
          ].filter(Boolean);
          return details.join("\n");
        }
      )
      .join("\n\n");
    const message = `Olá! Gostaria de fazer um pedido na ${state.store.settings.storeName}:\n\n${list}\n\nTotal: ${Data.formatCurrency(
      total
    )}\n\nAinda está disponível?`;
    window.open(Data.generateWhatsAppUrl(message, state.store.settings.whatsapp), "_blank", "noopener");
  }

  function renderFavoritesPage() {
    const root = $("[data-favorites-grid]");
    const summary = $("[data-favorites-summary]");
    if (!root) return;
    const favoriteIds = Data.getFavorites();
    const products = favoriteIds.map(productById).filter(Boolean);
    if (summary) {
      summary.textContent = products.length
        ? `${products.length} ${products.length === 1 ? "peça salva" : "peças salvas"}`
        : "Sua curadoria pessoal";
    }
    root.innerHTML = products.length
      ? products.map((product) => productCard(product, "favorite-page")).join("")
      : `
        <div class="empty-state empty-state--large">
          <span class="empty-state-mark">${icons.heart}</span>
          <h2>Seus favoritos aparecerão aqui</h2>
          <p>Use o coração nos produtos para montar sua seleção pessoal.</p>
          <a class="button button--primary" href="index.html#produtos">Explorar produtos</a>
        </div>
      `;
    observeReveals();
    refreshFavoriteStates();
  }

  function initContactPage() {
    const whatsappButton = $("[data-help-whatsapp]");
    if (whatsappButton) {
      whatsappButton.href = Data.generateWhatsAppUrl(
        "Olá! Gostaria de uma ajuda na ModaVitrine.",
        state.store.settings.whatsapp
      );
    }
    const form = $("[data-contact-form]");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const category = values.get("category");
      const subject = `Ajuda ModaVitrine — ${category}`;
      const body = [
        `Nome: ${values.get("name")}`,
        `E-mail: ${values.get("email")}`,
        `Categoria: ${category}`,
        "",
        String(values.get("message"))
      ].join("\n");
      window.location.href = `mailto:${encodeURIComponent(
        String(state.store.settings.email).trim()
      ).replace(/%40/g, "@")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Seu aplicativo de e-mail será aberto.");
    });
  }

  function observeReveals() {
    const items = $$(".reveal:not(.is-revealed)");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            instance.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px" }
    );
    items.forEach((item) => observer.observe(item));
  }

  function bindGlobalEvents() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      const action = target?.dataset.action;
      if (!action) {
        const productCardTarget = event.target.closest("[data-product-card]");
        if (productCardTarget && window.matchMedia("(max-width: 900px)").matches) {
          openProductModal(productCardTarget.dataset.productCard);
        }
        return;
      }
      event.stopPropagation();

      if (action === "open-cart") openCart();
      if (action === "close-cart") closeCart();
      if (action === "open-product") openProductModal(target.dataset.productId);
      if (action === "close-product") closeProductModal();
      if (action === "toggle-favorite") toggleFavorite(target.dataset.productId);
      if (action === "quick-add") openProductModal(target.dataset.productId);
      if (action === "select-size") {
        state.modalSize = target.dataset.size;
        $$(".choice-button", target.parentElement).forEach((button) =>
          button.classList.toggle("is-selected", button === target)
        );
        const message = $("[data-option-message]");
        if (message) message.hidden = true;
      }
      if (action === "select-color") {
        state.modalColor = target.dataset.color;
        $$(".choice-button", target.parentElement).forEach((button) =>
          button.classList.toggle("is-selected", button === target)
        );
        const message = $("[data-option-message]");
        if (message) message.hidden = true;
      }
      if (action === "modal-quantity-minus") {
        state.modalQuantity = Math.max(1, state.modalQuantity - 1);
        $("[data-modal-quantity]").textContent = state.modalQuantity;
      }
      if (action === "modal-quantity-plus") {
        state.modalQuantity += 1;
        $("[data-modal-quantity]").textContent = state.modalQuantity;
      }
      if (action === "modal-add") {
        const product = productById(state.modalProductId);
        const missingSize = Boolean(product?.sizes?.length) && !state.modalSize;
        const missingColor = Boolean(product?.colors?.length) && !state.modalColor;
        if (missingSize || missingColor) {
          const message = $("[data-option-message]");
          if (message) message.hidden = false;
          showToast("Escolha um tamanho e uma cor antes de adicionar à sacola.", "error");
          return;
        }
        const added = addToCart(
          state.modalProductId,
          state.modalSize,
          state.modalColor,
          state.modalQuantity
        );
        if (!added) return;
        closeProductModal();
        window.setTimeout(() => {
          $(".toast-region")?.replaceChildren();
          openCart();
        }, 240);
      }
      if (action === "cart-quantity-minus") {
        updateCartItem(
          target.dataset.productId,
          target.dataset.selectedSize || "",
          target.dataset.selectedColor || "",
          -1
        );
      }
      if (action === "cart-quantity-plus") {
        updateCartItem(
          target.dataset.productId,
          target.dataset.selectedSize || "",
          target.dataset.selectedColor || "",
          1
        );
      }
      if (action === "remove-cart-item") {
        removeCartItem(
          target.dataset.productId,
          target.dataset.selectedSize || "",
          target.dataset.selectedColor || ""
        );
      }
      if (action === "clear-cart") {
        if (window.confirm("Deseja remover todos os itens da sacola?")) Data.saveCart([]);
      }
      if (action === "checkout-whatsapp") checkoutWhatsApp();
      if (action === "clear-filters") {
        state.collection = "todos";
        state.category = "todos";
        const category = $("[data-category-filter]");
        if (category) category.value = "todos";
        renderCollectionFilters();
        renderProducts();
      }
    });

    $("[data-overlay]")?.addEventListener("click", () => {
      closeCart();
      closeProductModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeCart();
        closeProductModal();
      }
      if (
        ["Enter", " "].includes(event.key) &&
        event.target.matches("[data-product-card]")
      ) {
        event.preventDefault();
        openProductModal(event.target.dataset.productCard);
      }
    });
    document.addEventListener(
      "error",
      (event) => {
        if (event.target instanceof HTMLImageElement) {
          event.target.src = Data.FALLBACK_IMAGE;
          event.target.classList.add("image-fallback");
        }
      },
      true
    );
    window.addEventListener("modavitrine:cartchange", () => {
      updateCounts();
      renderCart();
    });
    window.addEventListener("modavitrine:favoriteschange", updateCounts);
  }

  function initHome() {
    initCarousel();
    renderCollectionFilters();
    initCatalogControls();
    renderProducts();
    renderFeatured();
    renderPromotions();
    renderTestimonials();
  }

  function initialize() {
    createGlobalUI();
    applyStoreSettings();
    initHeader();
    initFloatingActions();
    bindGlobalEvents();
    updateCounts();

    if (page === "home") initHome();
    if (page === "favoritos") renderFavoritesPage();
    if (page === "contato") initContactPage();
    if (page === "sobre") renderTestimonials();

    observeReveals();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
