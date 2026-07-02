(function () {
  "use strict";

  const Data = window.ModaVitrineData;
  if (!Data) return;

  const SESSION_KEY = "modavitrine_admin_session";
  const DEMO_PASSWORD = "admin123";
  // Demo-only password protection.
  // This is not secure for production.
  // A real version requires backend authentication.

  const state = {
    store: Data.getStoreData(),
    activeTab: "overview",
    productSearch: "",
    productCollection: "todos",
    editingId: null,
    memoryAuthenticated: false
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const content = $("[data-admin-content]");
  const loginSection = $("[data-admin-login]");
  const app = $("[data-admin-app]");
  const modal = $("[data-admin-modal]");
  const modalBackdrop = $("[data-admin-modal-backdrop]");

  const icons = {
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16-1 5 5-1L19 9l-4-4L4 16Z"/><path d="m13 7 4 4"/></svg>',
    duplicate: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function hasAdminSession() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "authenticated";
    } catch (error) {
      return state.memoryAuthenticated;
    }
  }

  function createAdminSession() {
    state.memoryAuthenticated = true;
    try {
      sessionStorage.setItem(SESSION_KEY, "authenticated");
    } catch (error) {}
  }

  function clearAdminSession() {
    state.memoryAuthenticated = false;
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {}
  }

  function showToast(message, type = "success") {
    const region = $(".admin-toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    region.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => toast.remove(), 200);
    }, 2600);
  }

  function save(message = "Alterações salvas.") {
    state.store = Data.saveStoreData(state.store);
    applyAdminBrand();
    showToast(message);
  }

  function applyAdminBrand() {
    $$("[data-admin-store-name]").forEach((node) => {
      node.textContent = state.store.settings.storeName;
    });
    document.documentElement.style.setProperty(
      "--accent",
      state.store.settings.accentColor || "#C07D45"
    );
  }

  function collectionLabel(id) {
    return state.store.collections.find((item) => item.id === id)?.label || id;
  }

  function categoryLabel(id) {
    return state.store.categories.find((item) => item.id === id)?.label || id;
  }

  function pageHeader(title, description, actions = "") {
    return `
      <header class="admin-page-header">
        <div>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(description)}</p>
        </div>
        ${actions ? `<div class="admin-header-actions">${actions}</div>` : ""}
      </header>
    `;
  }

  function statsGrid() {
    const products = state.store.products;
    const available = products.filter((product) => product.available).length;
    const promotions = products.filter((product) => product.promotion).length;
    const featured = products.filter((product) => product.featured).length;
    return `
      <div class="admin-stat-grid">
        <article class="admin-stat">
          <span>Total de produtos</span>
          <strong>${products.length}</strong>
          <small>itens cadastrados</small>
        </article>
        <article class="admin-stat">
          <span>Disponíveis</span>
          <strong>${available}</strong>
          <small>visíveis para compra</small>
        </article>
        <article class="admin-stat">
          <span>Em promoção</span>
          <strong>${promotions}</strong>
          <small>com preço especial</small>
        </article>
        <article class="admin-stat">
          <span>Destaques</span>
          <strong>${featured}</strong>
          <small>na seleção principal</small>
        </article>
      </div>
    `;
  }

  function renderOverview() {
    const latest = state.store.products.slice(0, 5);
    content.innerHTML = `
      ${pageHeader(
        `Olá, ${state.store.settings.storeName}`,
        "Acompanhe a estrutura atual da sua vitrine e acesse as tarefas mais usadas.",
        '<a class="button button--outline" href="index.html" target="_blank">Abrir loja ↗</a><button class="button button--primary" type="button" data-admin-action="open-product">Adicionar produto</button>'
      )}
      ${statsGrid()}
      <div class="overview-grid">
        <section class="admin-panel">
          <div class="admin-panel-header">
            <div><h2>Produtos recentes</h2><p>Visão rápida dos primeiros itens do catálogo.</p></div>
            <button class="button button--outline button--small" type="button" data-admin-go="products">Ver todos</button>
          </div>
          <ul class="activity-list">
            ${latest
              .map(
                (product) => `
                  <li>
                    <div>
                      <strong>${escapeHtml(product.name)}</strong>
                      <span>${escapeHtml(collectionLabel(product.collection))}</span>
                    </div>
                    <strong>${Data.formatCurrency(product.price)}</strong>
                  </li>
                `
              )
              .join("")}
          </ul>
        </section>
        <section class="admin-panel">
          <div class="admin-panel-header">
            <div><h2>Ações rápidas</h2><p>Atalhos para manter a vitrine atualizada.</p></div>
          </div>
          <ul class="quick-list">
            <li><div><strong>Dados da loja</strong><span>Contato, slogan e endereço</span></div><button data-admin-go="store">Editar</button></li>
            <li><div><strong>Carrossel</strong><span>${state.store.slides.filter((item) => item.active).length} slides ativos</span></div><button data-admin-go="carousel">Gerenciar</button></li>
            <li><div><strong>Promoções</strong><span>${state.store.products.filter((item) => item.promotion).length} ofertas</span></div><button data-admin-go="promotions">Revisar</button></li>
            <li><div><strong>Backup</strong><span>Exporte seus dados em JSON</span></div><button data-admin-go="settings">Abrir</button></li>
          </ul>
        </section>
      </div>
    `;
  }

  function renderStore() {
    const settings = state.store.settings;
    content.innerHTML = `
      ${pageHeader("Loja", "Atualize as informações apresentadas aos clientes.")}
      <section class="admin-panel">
        <div class="admin-panel-header">
          <div><h2>Informações da marca</h2><p>Esses dados aparecem nas páginas públicas e no atendimento.</p></div>
        </div>
        <form class="admin-form admin-form-grid" data-store-form>
          <div class="admin-field">
            <label for="store-name">Nome da loja</label>
            <input id="store-name" name="storeName" required value="${escapeHtml(settings.storeName)}">
          </div>
          <div class="admin-field">
            <label for="store-slogan">Slogan</label>
            <input id="store-slogan" name="slogan" required value="${escapeHtml(settings.slogan)}">
          </div>
          <div class="admin-field">
            <label for="store-whatsapp">WhatsApp com DDI e DDD</label>
            <input id="store-whatsapp" name="whatsapp" inputmode="numeric" required value="${escapeHtml(settings.whatsapp)}">
          </div>
          <div class="admin-field">
            <label for="store-instagram">Instagram</label>
            <input id="store-instagram" name="instagram" value="${escapeHtml(settings.instagram)}">
          </div>
          <div class="admin-field">
            <label for="store-instagram-url">Link do Instagram</label>
            <input id="store-instagram-url" name="instagramUrl" type="url" value="${escapeHtml(settings.instagramUrl)}">
          </div>
          <div class="admin-field">
            <label for="store-email">E-mail</label>
            <input id="store-email" name="email" type="email" required value="${escapeHtml(settings.email)}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="store-address">Endereço</label>
            <input id="store-address" name="address" value="${escapeHtml(settings.address)}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="store-hours">Horário de funcionamento</label>
            <input id="store-hours" name="openingHours" value="${escapeHtml(settings.openingHours)}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="store-hero-subtitle">Texto de apoio do carrossel</label>
            <input id="store-hero-subtitle" name="heroSubtitle" value="${escapeHtml(settings.heroSubtitle)}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="store-footer">Texto do rodapé</label>
            <input id="store-footer" name="footerText" value="${escapeHtml(settings.footerText)}">
          </div>
          <div class="admin-form-actions">
            <button class="button button--primary" type="submit">Salvar informações</button>
          </div>
        </form>
      </section>
    `;
  }

  function filteredAdminProducts() {
    return state.store.products.filter((product) => {
      const query = state.productSearch.toLowerCase();
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesCollection =
        state.productCollection === "todos" || product.collection === state.productCollection;
      return matchesSearch && matchesCollection;
    });
  }

  function productRows(products) {
    if (!products.length) {
      return `<tr><td colspan="8"><div class="admin-empty">Nenhum produto encontrado.</div></td></tr>`;
    }
    return products
      .map(
        (product) => `
          <tr>
            <td>
              <div class="admin-product-cell">
                <img src="${escapeHtml(Data.resolveImage(product.image))}" alt="">
                <div><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(categoryLabel(product.category))}</span></div>
              </div>
            </td>
            <td>${escapeHtml(collectionLabel(product.collection))}</td>
            <td><strong>${Data.formatCurrency(product.price)}</strong></td>
            <td><span class="status-badge ${product.available ? "" : "status-badge--off"}">${product.available ? "Disponível" : "Indisponível"}</span></td>
            <td>
              <label class="admin-switch" aria-label="Alternar destaque">
                <input type="checkbox" data-admin-toggle="featured" data-id="${escapeHtml(product.id)}" ${product.featured ? "checked" : ""}>
                <span></span>
              </label>
            </td>
            <td>
              <label class="admin-switch" aria-label="Alternar promoção">
                <input type="checkbox" data-admin-toggle="promotion" data-id="${escapeHtml(product.id)}" ${product.promotion ? "checked" : ""}>
                <span></span>
              </label>
            </td>
            <td>
              <label class="admin-switch" aria-label="Alternar disponibilidade">
                <input type="checkbox" data-admin-toggle="available" data-id="${escapeHtml(product.id)}" ${product.available ? "checked" : ""}>
                <span></span>
              </label>
            </td>
            <td>
              <div class="row-actions">
                <button type="button" data-admin-action="edit-product" data-id="${escapeHtml(product.id)}" aria-label="Editar produto">${icons.edit}</button>
                <button type="button" data-admin-action="duplicate-product" data-id="${escapeHtml(product.id)}" aria-label="Duplicar produto">${icons.duplicate}</button>
                <button type="button" data-admin-action="delete-product" data-id="${escapeHtml(product.id)}" aria-label="Excluir produto">${icons.trash}</button>
              </div>
            </td>
          </tr>
        `
      )
      .join("");
  }

  function renderProducts() {
    const products = filteredAdminProducts();
    content.innerHTML = `
      ${pageHeader(
        "Produtos",
        "Gerencie o catálogo exibido na loja.",
        '<button class="button button--outline" type="button" data-admin-action="reset-products">Restaurar produtos</button><button class="button button--primary" type="button" data-admin-action="open-product">Adicionar produto</button>'
      )}
      ${statsGrid()}
      <section class="admin-panel">
        <div class="admin-filter-bar">
          <input type="search" data-product-search placeholder="Buscar produto..." value="${escapeHtml(state.productSearch)}" aria-label="Buscar produto">
          <select data-product-collection aria-label="Filtrar por coleção">
            <option value="todos">Todas as coleções</option>
            ${state.store.collections
              .filter((item) => item.id !== "todos" && item.id !== "promocoes")
              .map(
                (item) =>
                  `<option value="${escapeHtml(item.id)}" ${state.productCollection === item.id ? "selected" : ""}>${escapeHtml(item.label)}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr><th>Produto</th><th>Coleção</th><th>Preço</th><th>Status</th><th>Destaque</th><th>Promoção</th><th>Disponível</th><th>Ações</th></tr>
            </thead>
            <tbody>${productRows(products)}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderCategories() {
    content.innerHTML = `
      ${pageHeader("Categorias", "Edite os rótulos e a visibilidade dos filtros da vitrine.")}
      <form data-categories-form>
        <div class="settings-columns">
          <section class="admin-panel">
            <div class="admin-panel-header"><div><h2>Coleções</h2><p>Filtros principais exibidos no catálogo.</p></div></div>
            <div class="entity-list">
              ${state.store.collections
                .map(
                  (item, index) => `
                    <div class="entity-card">
                      <div>
                        <input type="text" name="collection-label-${index}" value="${escapeHtml(item.label)}" aria-label="Nome da coleção ${escapeHtml(item.label)}">
                        <span>${escapeHtml(item.id)}</span>
                      </div>
                      <label class="admin-switch" aria-label="Exibir ${escapeHtml(item.label)}">
                        <input type="checkbox" name="collection-active-${index}" ${item.active !== false ? "checked" : ""}>
                        <span></span>
                      </label>
                    </div>
                  `
                )
                .join("")}
            </div>
          </section>
          <section class="admin-panel">
            <div class="admin-panel-header"><div><h2>Categorias</h2><p>Classificações específicas de cada produto.</p></div></div>
            <div class="entity-list">
              ${state.store.categories
                .map(
                  (item, index) => `
                    <div class="entity-card">
                      <div>
                        <input type="text" name="category-label-${index}" value="${escapeHtml(item.label)}" aria-label="Nome da categoria ${escapeHtml(item.label)}">
                        <span>${escapeHtml(item.id)}</span>
                      </div>
                      <label class="admin-switch" aria-label="Exibir ${escapeHtml(item.label)}">
                        <input type="checkbox" name="category-active-${index}" ${item.active !== false ? "checked" : ""}>
                        <span></span>
                      </label>
                    </div>
                  `
                )
                .join("")}
            </div>
          </section>
        </div>
        <div class="admin-form-actions">
          <button class="button button--primary" type="submit">Salvar categorias</button>
        </div>
      </form>
    `;
  }

  function renderCarousel() {
    content.innerHTML = `
      ${pageHeader(
        "Carrossel",
        "Organize as campanhas exibidas no topo da página inicial.",
        '<button class="button button--primary" type="button" data-admin-action="open-slide">Adicionar slide</button>'
      )}
      <section class="admin-panel">
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Imagem</th><th>Campanha</th><th>Destino</th><th>Ativo</th><th>Ações</th></tr></thead>
            <tbody>
              ${
                state.store.slides.length
                  ? state.store.slides
                      .map(
                        (slide) => `
                          <tr>
                            <td><img class="admin-slide-thumb" src="${escapeHtml(Data.resolveImage(slide.image))}" alt=""></td>
                            <td><strong>${escapeHtml(slide.title)}</strong><br><span>${escapeHtml(slide.badge || "Sem selo")}</span></td>
                            <td>${escapeHtml(slide.target || "#colecao")}</td>
                            <td><label class="admin-switch"><input type="checkbox" data-admin-toggle-slide="${escapeHtml(slide.id)}" ${slide.active ? "checked" : ""}><span></span></label></td>
                            <td><div class="row-actions">
                              <button type="button" data-admin-action="edit-slide" data-id="${escapeHtml(slide.id)}" aria-label="Editar slide">${icons.edit}</button>
                              <button type="button" data-admin-action="delete-slide" data-id="${escapeHtml(slide.id)}" aria-label="Excluir slide">${icons.trash}</button>
                            </div></td>
                          </tr>
                        `
                      )
                      .join("")
                  : '<tr><td colspan="5"><div class="admin-empty">Nenhum slide cadastrado.</div></td></tr>'
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderPromotions() {
    const promotions = state.store.products.filter((product) => product.promotion);
    content.innerHTML = `
      ${pageHeader("Promoções", "Revise preços e produtos marcados como oferta.", '<button class="button button--primary" type="button" data-admin-go="products">Gerenciar produtos</button>')}
      <section class="admin-panel">
        <div class="admin-panel-header">
          <div><h2>Ofertas ativas</h2><p>${promotions.length} produtos aparecem na seção de promoções.</p></div>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Produto</th><th>Preço anterior</th><th>Preço atual</th><th>Desconto</th><th>Disponível</th><th>Ações</th></tr></thead>
            <tbody>
              ${
                promotions.length
                  ? promotions
                      .map((product) => {
                        const discount =
                          product.oldPrice > product.price
                            ? Math.round((1 - product.price / product.oldPrice) * 100)
                            : 0;
                        return `
                          <tr>
                            <td><div class="admin-product-cell"><img src="${escapeHtml(Data.resolveImage(product.image))}" alt=""><div><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(collectionLabel(product.collection))}</span></div></div></td>
                            <td>${product.oldPrice ? Data.formatCurrency(product.oldPrice) : "—"}</td>
                            <td><strong>${Data.formatCurrency(product.price)}</strong></td>
                            <td><span class="status-badge status-badge--promo">${discount ? `${discount}%` : "Oferta"}</span></td>
                            <td><span class="status-badge ${product.available ? "" : "status-badge--off"}">${product.available ? "Sim" : "Não"}</span></td>
                            <td><div class="row-actions"><button type="button" data-admin-action="edit-product" data-id="${escapeHtml(product.id)}" aria-label="Editar produto">${icons.edit}</button></div></td>
                          </tr>
                        `;
                      })
                      .join("")
                  : '<tr><td colspan="6"><div class="admin-empty">Nenhum produto marcado como promoção.</div></td></tr>'
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderTestimonials() {
    content.innerHTML = `
      ${pageHeader(
        "Depoimentos",
        "Gerencie relatos exibidos nas páginas públicas.",
        '<button class="button button--primary" type="button" data-admin-action="open-testimonial">Adicionar depoimento</button>'
      )}
      <section class="admin-panel">
        <div class="admin-card-grid">
          ${
            state.store.testimonials.length
              ? state.store.testimonials
                  .map(
                    (item) => `
                      <article class="testimonial-admin-card">
                        <div class="stars">${"★".repeat(Math.max(1, Math.min(5, Number(item.rating) || 5)))}</div>
                        <blockquote>“${escapeHtml(item.text)}”</blockquote>
                        <footer>
                          <strong>${escapeHtml(item.name)}</strong>
                          <div class="row-actions">
                            <button type="button" data-admin-action="edit-testimonial" data-id="${escapeHtml(item.id)}" aria-label="Editar depoimento">${icons.edit}</button>
                            <button type="button" data-admin-action="delete-testimonial" data-id="${escapeHtml(item.id)}" aria-label="Excluir depoimento">${icons.trash}</button>
                          </div>
                        </footer>
                      </article>
                    `
                  )
                  .join("")
              : '<div class="admin-empty">Nenhum depoimento cadastrado.</div>'
          }
        </div>
      </section>
    `;
  }

  function renderSettings() {
    content.innerHTML = `
      ${pageHeader("Configurações", "Personalize a cor principal e gerencie backups dos dados.")}
      <div class="settings-columns">
        <div>
          <section class="admin-panel">
            <div class="admin-panel-header"><div><h2>Aparência</h2><p>Escolha a cor de destaque usada na loja.</p></div></div>
            <form class="admin-form admin-form-grid" data-theme-form>
              <div class="admin-field admin-field--full">
                <label for="accent-color">Cor principal</label>
                <input id="accent-color" name="accentColor" type="color" value="${escapeHtml(state.store.settings.accentColor || "#C07D45")}">
              </div>
              <div class="admin-form-actions"><button class="button button--primary" type="submit">Salvar aparência</button></div>
            </form>
          </section>
          <section class="admin-panel danger-zone">
            <div class="admin-panel-header"><div><h2>Restaurar demonstração</h2><p>Substitui os dados personalizados pelos dados iniciais.</p></div></div>
            <div class="admin-form">
              <button class="button button--outline" type="button" data-admin-action="reset-all">Restaurar todos os dados</button>
            </div>
          </section>
        </div>
        <div>
          <section class="admin-panel">
            <div class="admin-panel-header">
              <div><h2>Exportar e importar</h2><p>Use JSON para criar ou restaurar uma cópia local.</p></div>
              <button class="button button--outline button--small" type="button" data-admin-action="export-json">Exportar JSON</button>
            </div>
            <div class="import-box">
              <label class="admin-field">
                <span>Dados em JSON</span>
                <textarea data-import-json spellcheck="false" placeholder="Cole aqui um arquivo JSON exportado pelo painel."></textarea>
              </label>
              <button class="button button--primary" type="button" data-admin-action="import-json">Importar dados</button>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderActiveTab() {
    state.store = Data.getStoreData();
    const tabLabels = {
      overview: "Visão geral",
      store: "Loja",
      products: "Produtos",
      categories: "Categorias",
      carousel: "Carrossel",
      promotions: "Promoções",
      testimonials: "Depoimentos",
      settings: "Configurações"
    };
    const renderers = {
      overview: renderOverview,
      store: renderStore,
      products: renderProducts,
      categories: renderCategories,
      carousel: renderCarousel,
      promotions: renderPromotions,
      testimonials: renderTestimonials,
      settings: renderSettings
    };
    (renderers[state.activeTab] || renderOverview)();
    $$("[data-admin-tab]").forEach((button) =>
      button.classList.toggle("is-active", button.dataset.adminTab === state.activeTab)
    );
    $$("[data-admin-current-section]").forEach((node) => {
      node.textContent = tabLabels[state.activeTab] || "Visão geral";
    });
    closeSidebar();
  }

  function openModal(title, body) {
    $(".admin-toast-region")?.replaceChildren();
    modal.innerHTML = `
      <header class="admin-modal-header">
        <h2 id="admin-modal-title">${escapeHtml(title)}</h2>
        <button type="button" data-admin-action="close-modal" aria-label="Fechar">${icons.close}</button>
      </header>
      ${body}
    `;
    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("is-open");
    modalBackdrop.hidden = false;
    requestAnimationFrame(() => modalBackdrop.classList.add("is-visible"));
    document.body.classList.add("is-locked");
    $("[data-admin-action='close-modal']", modal)?.focus();
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    modalBackdrop.classList.remove("is-visible");
    document.body.classList.remove("is-locked");
    setTimeout(() => {
      modalBackdrop.hidden = true;
      modal.innerHTML = "";
    }, 190);
  }

  function productForm(product) {
    const current = product || {
      id: "",
      name: "",
      price: "",
      oldPrice: "",
      description: "",
      collection: "feminino-adulto",
      category: "vestido",
      sizes: ["P", "M", "G"],
      colors: ["Preto"],
      image: "assets/products/vestido-terracota.png",
      badge: "Novo",
      featured: false,
      promotion: false,
      available: true
    };
    openModal(
      product ? "Editar produto" : "Adicionar produto",
      `
        <form class="admin-form admin-form-grid" data-product-form>
          <input type="hidden" name="id" value="${escapeHtml(current.id)}">
          <div class="admin-field admin-field--full">
            <label for="product-name">Nome do produto</label>
            <input id="product-name" name="name" required value="${escapeHtml(current.name)}">
          </div>
          <div class="admin-field">
            <label for="product-price">Preço</label>
            <input id="product-price" name="price" type="number" min="0" step="0.01" required value="${escapeHtml(current.price)}">
          </div>
          <div class="admin-field">
            <label for="product-old-price">Preço anterior</label>
            <input id="product-old-price" name="oldPrice" type="number" min="0" step="0.01" value="${escapeHtml(current.oldPrice ?? "")}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="product-description">Descrição</label>
            <textarea id="product-description" name="description" required>${escapeHtml(current.description)}</textarea>
          </div>
          <div class="admin-field">
            <label for="product-collection">Coleção</label>
            <select id="product-collection" name="collection">
              ${state.store.collections
                .filter((item) => !["todos", "promocoes"].includes(item.id))
                .map(
                  (item) =>
                    `<option value="${escapeHtml(item.id)}" ${item.id === current.collection ? "selected" : ""}>${escapeHtml(item.label)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="admin-field">
            <label for="product-category">Categoria</label>
            <select id="product-category" name="category">
              ${state.store.categories
                .map(
                  (item) =>
                    `<option value="${escapeHtml(item.id)}" ${item.id === current.category ? "selected" : ""}>${escapeHtml(item.label)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="admin-field">
            <label for="product-sizes">Tamanhos disponíveis</label>
            <input id="product-sizes" name="sizes" value="${escapeHtml((current.sizes || []).join(", "))}">
            <small class="admin-field-help">Separe por vírgulas. Exemplo: P, M, G, GG</small>
          </div>
          <div class="admin-field">
            <label for="product-colors">Cores disponíveis</label>
            <input id="product-colors" name="colors" value="${escapeHtml((current.colors || []).join(", "))}">
            <small class="admin-field-help">Separe por vírgulas. Exemplo: Preto, Branco, Nude</small>
          </div>
          <div class="admin-field admin-field--full">
            <label for="product-image">Imagem (caminho ou URL)</label>
            <input id="product-image" name="image" required value="${escapeHtml(current.image)}">
          </div>
          <div class="admin-field admin-field--full">
            <label for="product-badge">Selo</label>
            <select id="product-badge" name="badge">
              ${["Novo", "Promoção", "Mais vendido", "Indisponível", ""]
                .map(
                  (badge) =>
                    `<option value="${escapeHtml(badge)}" ${badge === current.badge ? "selected" : ""}>${escapeHtml(badge || "Sem selo")}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="admin-field admin-field--full">
            <label>Exibição</label>
            <div class="check-row">
              <label><input type="checkbox" name="available" ${current.available ? "checked" : ""}> Disponível</label>
              <label><input type="checkbox" name="featured" ${current.featured ? "checked" : ""}> Destaque</label>
              <label><input type="checkbox" name="promotion" ${current.promotion ? "checked" : ""}> Promoção</label>
            </div>
          </div>
          <div class="admin-form-actions">
            <button class="button button--outline" type="button" data-admin-action="close-modal">Cancelar</button>
            <button class="button button--primary" type="submit">Salvar produto</button>
          </div>
        </form>
      `
    );
  }

  function slideForm(slide) {
    const current = slide || {
      id: "",
      title: "",
      subtitle: "",
      badge: "",
      image: "assets/banners/hero-colecao.png",
      target: "#colecao",
      active: true
    };
    openModal(
      slide ? "Editar slide" : "Adicionar slide",
      `
        <form class="admin-form admin-form-grid" data-slide-form>
          <input type="hidden" name="id" value="${escapeHtml(current.id)}">
          <div class="admin-field admin-field--full"><label for="slide-title">Título</label><input id="slide-title" name="title" required value="${escapeHtml(current.title)}"></div>
          <div class="admin-field admin-field--full"><label for="slide-subtitle">Subtítulo</label><textarea id="slide-subtitle" name="subtitle" required>${escapeHtml(current.subtitle)}</textarea></div>
          <div class="admin-field"><label for="slide-badge">Selo</label><input id="slide-badge" name="badge" value="${escapeHtml(current.badge)}"></div>
          <div class="admin-field"><label for="slide-target">Destino do botão</label>
            <select id="slide-target" name="target">
              ${["#colecao", "#produtos", "#promocoes"]
                .map(
                  (target) =>
                    `<option value="${target}" ${target === current.target ? "selected" : ""}>${target}</option>`
                )
                .join("")}
            </select>
          </div>
          <div class="admin-field admin-field--full"><label for="slide-image">Imagem (caminho ou URL)</label><input id="slide-image" name="image" required value="${escapeHtml(current.image)}"></div>
          <div class="admin-field admin-field--full"><label><input type="checkbox" name="active" ${current.active ? "checked" : ""}> Slide ativo</label></div>
          <div class="admin-form-actions">
            <button class="button button--outline" type="button" data-admin-action="close-modal">Cancelar</button>
            <button class="button button--primary" type="submit">Salvar slide</button>
          </div>
        </form>
      `
    );
  }

  function testimonialForm(item) {
    const current = item || { id: "", name: "", text: "", rating: 5 };
    openModal(
      item ? "Editar depoimento" : "Adicionar depoimento",
      `
        <form class="admin-form admin-form-grid" data-testimonial-form>
          <input type="hidden" name="id" value="${escapeHtml(current.id)}">
          <div class="admin-field admin-field--full"><label for="testimonial-name">Nome do cliente</label><input id="testimonial-name" name="name" required value="${escapeHtml(current.name)}"></div>
          <div class="admin-field admin-field--full"><label for="testimonial-text">Depoimento</label><textarea id="testimonial-text" name="text" required>${escapeHtml(current.text)}</textarea></div>
          <div class="admin-field"><label for="testimonial-rating">Avaliação</label><select id="testimonial-rating" name="rating">${[5, 4, 3, 2, 1].map((rating) => `<option value="${rating}" ${Number(current.rating) === rating ? "selected" : ""}>${rating} estrelas</option>`).join("")}</select></div>
          <div class="admin-form-actions">
            <button class="button button--outline" type="button" data-admin-action="close-modal">Cancelar</button>
            <button class="button button--primary" type="submit">Salvar depoimento</button>
          </div>
        </form>
      `
    );
  }

  function parseList(value) {
    return String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function submitProduct(form) {
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const existingId = values.get("id");
    const id = existingId || `${Data.slugify(values.get("name"))}-${Date.now().toString().slice(-5)}`;
    const product = {
      id,
      name: String(values.get("name")).trim(),
      price: Number(values.get("price")) || 0,
      oldPrice: values.get("oldPrice") ? Number(values.get("oldPrice")) : null,
      description: String(values.get("description")).trim(),
      collection: values.get("collection"),
      category: values.get("category"),
      sizes: parseList(values.get("sizes")),
      colors: parseList(values.get("colors")),
      image: String(values.get("image")).trim(),
      badge: values.get("badge"),
      available: values.has("available"),
      featured: values.has("featured"),
      promotion: values.has("promotion")
    };
    const index = state.store.products.findIndex((item) => item.id === existingId);
    if (index >= 0) state.store.products[index] = product;
    else state.store.products.unshift(product);
    save(index >= 0 ? "Produto atualizado." : "Produto adicionado.");
    closeModal();
    renderActiveTab();
  }

  function submitSlide(form) {
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const existingId = values.get("id");
    const slide = {
      id: existingId || `${Data.slugify(values.get("title"))}-${Date.now().toString().slice(-5)}`,
      title: String(values.get("title")).trim(),
      subtitle: String(values.get("subtitle")).trim(),
      badge: String(values.get("badge")).trim(),
      image: String(values.get("image")).trim(),
      target: values.get("target"),
      active: values.has("active")
    };
    const index = state.store.slides.findIndex((item) => item.id === existingId);
    if (index >= 0) state.store.slides[index] = slide;
    else state.store.slides.push(slide);
    save(index >= 0 ? "Slide atualizado." : "Slide adicionado.");
    closeModal();
    renderActiveTab();
  }

  function submitTestimonial(form) {
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const existingId = values.get("id");
    const item = {
      id: existingId || `${Data.slugify(values.get("name"))}-${Date.now().toString().slice(-5)}`,
      name: String(values.get("name")).trim(),
      text: String(values.get("text")).trim(),
      rating: Number(values.get("rating")) || 5
    };
    const index = state.store.testimonials.findIndex((entry) => entry.id === existingId);
    if (index >= 0) state.store.testimonials[index] = item;
    else state.store.testimonials.push(item);
    save(index >= 0 ? "Depoimento atualizado." : "Depoimento adicionado.");
    closeModal();
    renderActiveTab();
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state.store, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `modavitrine-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Backup exportado.");
  }

  function importJson() {
    const textarea = $("[data-import-json]");
    if (!textarea?.value.trim()) {
      showToast("Cole um JSON antes de importar.", "error");
      return;
    }
    try {
      const parsed = JSON.parse(textarea.value);
      if (
        !parsed ||
        !Array.isArray(parsed.products) ||
        !Array.isArray(parsed.slides) ||
        typeof parsed.settings !== "object"
      ) {
        throw new Error("Estrutura incompatível");
      }
      state.store = Data.saveStoreData(parsed);
      showToast("Dados importados com sucesso.");
      renderActiveTab();
    } catch (error) {
      showToast("O JSON informado é inválido ou incompatível.", "error");
    }
  }

  function deleteEntity(type, id) {
    const labels = {
      product: "este produto",
      slide: "este slide",
      testimonial: "este depoimento"
    };
    if (!window.confirm(`Deseja excluir ${labels[type]}?`)) return;
    if (type === "product") state.store.products = state.store.products.filter((item) => item.id !== id);
    if (type === "slide") state.store.slides = state.store.slides.filter((item) => item.id !== id);
    if (type === "testimonial") {
      state.store.testimonials = state.store.testimonials.filter((item) => item.id !== id);
    }
    save("Item excluído.");
    renderActiveTab();
  }

  function closeSidebar() {
    const sidebar = $("[data-admin-sidebar]");
    const button = $("[data-admin-action='toggle-sidebar']");
    sidebar?.classList.remove("is-open");
    button?.setAttribute("aria-expanded", "false");
  }

  function handleAction(action, target) {
    const id = target.dataset.id;
    if (action === "logout") {
      clearAdminSession();
      app.classList.remove("is-ready");
      app.hidden = true;
      loginSection.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
      $("#admin-password")?.focus();
    }
    if (action === "toggle-sidebar") {
      const sidebar = $("[data-admin-sidebar]");
      const open = sidebar.classList.toggle("is-open");
      target.setAttribute("aria-expanded", String(open));
    }
    if (action === "close-modal") closeModal();
    if (action === "open-product") productForm();
    if (action === "edit-product") {
      productForm(state.store.products.find((item) => item.id === id));
    }
    if (action === "duplicate-product") {
      const original = state.store.products.find((item) => item.id === id);
      if (!original) return;
      state.store.products.unshift({
        ...Data.deepClone(original),
        id: `${original.id}-copia-${Date.now().toString().slice(-5)}`,
        name: `${original.name} — Cópia`
      });
      save("Produto duplicado.");
      renderActiveTab();
    }
    if (action === "delete-product") deleteEntity("product", id);
    if (action === "reset-products") {
      if (!window.confirm("Restaurar apenas os produtos da demonstração?")) return;
      state.store.products = Data.deepClone(Data.DEFAULT_STORE_DATA.products);
      save("Produtos restaurados.");
      renderActiveTab();
    }
    if (action === "open-slide") slideForm();
    if (action === "edit-slide") slideForm(state.store.slides.find((item) => item.id === id));
    if (action === "delete-slide") deleteEntity("slide", id);
    if (action === "open-testimonial") testimonialForm();
    if (action === "edit-testimonial") {
      testimonialForm(state.store.testimonials.find((item) => item.id === id));
    }
    if (action === "delete-testimonial") deleteEntity("testimonial", id);
    if (action === "export-json") exportJson();
    if (action === "import-json") importJson();
    if (action === "reset-all") {
      if (!window.confirm("Todos os dados personalizados serão substituídos. Continuar?")) return;
      state.store = Data.resetStoreData();
      applyAdminBrand();
      showToast("Dados da demonstração restaurados.");
      renderActiveTab();
    }
  }

  function bindEvents() {
    $("[data-login-form]")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const password = new FormData(event.currentTarget).get("password");
      const error = $("[data-login-error]");
      if (password !== DEMO_PASSWORD) {
        error.hidden = false;
        return;
      }
      error.hidden = true;
      createAdminSession();
      showApp();
    });

    document.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-admin-tab]");
      if (tab) {
        state.activeTab = tab.dataset.adminTab;
        renderActiveTab();
        return;
      }
      const go = event.target.closest("[data-admin-go]");
      if (go) {
        state.activeTab = go.dataset.adminGo;
        renderActiveTab();
        return;
      }
      const actionTarget = event.target.closest("[data-admin-action]");
      if (actionTarget) handleAction(actionTarget.dataset.adminAction, actionTarget);
    });

    document.addEventListener("change", (event) => {
      const toggle = event.target.closest("[data-admin-toggle]");
      if (toggle) {
        const product = state.store.products.find((item) => item.id === toggle.dataset.id);
        if (!product) return;
        product[toggle.dataset.adminToggle] = toggle.checked;
        save("Produto atualizado.");
        return;
      }
      const slideToggle = event.target.closest("[data-admin-toggle-slide]");
      if (slideToggle) {
        const slide = state.store.slides.find(
          (item) => item.id === slideToggle.dataset.adminToggleSlide
        );
        if (!slide) return;
        slide.active = slideToggle.checked;
        save("Status do slide atualizado.");
      }
      if (event.target.matches("[data-product-collection]")) {
        state.productCollection = event.target.value;
        renderProducts();
      }
    });

    document.addEventListener("input", (event) => {
      if (event.target.matches("[data-product-search]")) {
        state.productSearch = event.target.value;
        const tbody = $(".admin-table tbody");
        if (tbody) tbody.innerHTML = productRows(filteredAdminProducts());
      }
    });

    document.addEventListener("submit", (event) => {
      if (event.target.matches("[data-product-form]")) {
        event.preventDefault();
        submitProduct(event.target);
      }
      if (event.target.matches("[data-slide-form]")) {
        event.preventDefault();
        submitSlide(event.target);
      }
      if (event.target.matches("[data-testimonial-form]")) {
        event.preventDefault();
        submitTestimonial(event.target);
      }
      if (event.target.matches("[data-store-form]")) {
        event.preventDefault();
        if (!event.target.reportValidity()) return;
        const values = Object.fromEntries(new FormData(event.target));
        state.store.settings = { ...state.store.settings, ...values };
        save("Informações da loja atualizadas.");
        renderActiveTab();
      }
      if (event.target.matches("[data-theme-form]")) {
        event.preventDefault();
        state.store.settings.accentColor = new FormData(event.target).get("accentColor");
        save("Aparência atualizada.");
        renderActiveTab();
      }
      if (event.target.matches("[data-categories-form]")) {
        event.preventDefault();
        const form = event.target;
        state.store.collections = state.store.collections.map((item, index) => ({
          ...item,
          label: form.elements[`collection-label-${index}`].value.trim() || item.label,
          active: form.elements[`collection-active-${index}`].checked
        }));
        state.store.categories = state.store.categories.map((item, index) => ({
          ...item,
          label: form.elements[`category-label-${index}`].value.trim() || item.label,
          active: form.elements[`category-active-${index}`].checked
        }));
        save("Categorias atualizadas.");
        renderActiveTab();
      }
    });

    modalBackdrop?.addEventListener("click", closeModal);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal();
        closeSidebar();
      }
    });
    document.addEventListener(
      "error",
      (event) => {
        if (event.target instanceof HTMLImageElement) {
          event.target.src = Data.FALLBACK_IMAGE;
        }
      },
      true
    );
  }

  function showApp() {
    loginSection.hidden = true;
    app.classList.remove("is-ready");
    app.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    state.store = Data.getStoreData();
    applyAdminBrand();
    renderActiveTab();
    requestAnimationFrame(() => app.classList.add("is-ready"));
  }

  function init() {
    bindEvents();
    applyAdminBrand();
    if (hasAdminSession()) {
      showApp();
    } else {
      loginSection.hidden = false;
      app.hidden = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
