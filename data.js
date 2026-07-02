(function () {
  "use strict";

  const STORAGE_KEYS = {
    store: "modavitrine_store_data_v1",
    cart: "modavitrine_cart_v1",
    favorites: "modavitrine_favorites_v1"
  };

  const FALLBACK_IMAGE = "assets/banners/hero-colecao.png";
  const DEFAULT_WHATSAPP_NUMBER = "5599999999999";
  const memoryStorage = new Map();

  const DEFAULT_STORE_DATA = {
    settings: {
      storeName: "ModaVitrine",
      slogan: "Sua coleção online pronta para vender.",
      whatsapp: DEFAULT_WHATSAPP_NUMBER,
      instagram: "@modavitrine",
      instagramUrl: "https://instagram.com/",
      email: "contato@modavitrine.com.br",
      address: "Rua das Flores, 120 — Centro",
      openingHours: "Segunda a sexta, 9h às 18h • Sábado, 9h às 13h",
      heroSubtitle: "Peças selecionadas para renovar seu estilo.",
      footerText: "Moda feita para acompanhar seus melhores momentos.",
      accentColor: "#C07D45"
    },
    collections: [
      { id: "todos", label: "Todos", active: true },
      { id: "feminino-adulto", label: "Feminino Adulto", active: true },
      { id: "feminino-infantil", label: "Feminino Infantil", active: true },
      { id: "masculino-adulto", label: "Masculino Adulto", active: true },
      { id: "masculino-infantil", label: "Masculino Infantil", active: true },
      { id: "promocoes", label: "Promoções", active: true },
      { id: "acessorios", label: "Acessórios", active: true },
      { id: "calcados", label: "Calçados", active: true }
    ],
    categories: [
      { id: "blusa-feminina", label: "Blusa feminina", active: true },
      { id: "camisa-feminina", label: "Camisa feminina", active: true },
      { id: "vestido", label: "Vestido", active: true },
      { id: "calca-feminina", label: "Calça feminina", active: true },
      { id: "saia", label: "Saia", active: true },
      { id: "short-feminino", label: "Short feminino", active: true },
      { id: "blusa-masculina", label: "Blusa masculina", active: true },
      { id: "camisa-masculina", label: "Camisa masculina", active: true },
      { id: "calca-masculina", label: "Calça masculina", active: true },
      { id: "bermuda", label: "Bermuda", active: true },
      { id: "conjunto-infantil-feminino", label: "Conjunto infantil feminino", active: true },
      { id: "conjunto-infantil-masculino", label: "Conjunto infantil masculino", active: true },
      { id: "tenis", label: "Tênis", active: true },
      { id: "bolsa", label: "Bolsa", active: true },
      { id: "bone", label: "Boné", active: true },
      { id: "cinto", label: "Cinto", active: true }
    ],
    products: [
      {
        id: "vestido-midi-aurora",
        name: "Vestido Midi Aurora",
        price: 239.9,
        oldPrice: 299.9,
        description: "Vestido midi em tecido leve, cintura marcada e caimento fluido para ocasiões especiais.",
        collection: "feminino-adulto",
        category: "vestido",
        sizes: ["P", "M", "G", "GG"],
        colors: ["Terracota", "Preto"],
        image: "assets/products/vestido-terracota.png",
        badge: "Novo",
        featured: true,
        promotion: true,
        available: true
      },
      {
        id: "blusa-canelada-essencial",
        name: "Blusa Canelada Essencial",
        price: 89.9,
        oldPrice: null,
        description: "Blusa canelada sem mangas, toque macio e modelagem versátil para composições elegantes.",
        collection: "feminino-adulto",
        category: "blusa-feminina",
        sizes: ["P", "M", "G"],
        colors: ["Marfim", "Cacau", "Preto"],
        image: "assets/products/look-cacau.png",
        badge: "Mais vendido",
        featured: true,
        promotion: false,
        available: true
      },
      {
        id: "calca-alfaiataria-cacau",
        name: "Calça Alfaiataria Cacau",
        price: 169.9,
        oldPrice: 199.9,
        description: "Calça de alfaiataria com cintura alta, pregas frontais e acabamento preciso.",
        collection: "feminino-adulto",
        category: "calca-feminina",
        sizes: ["36", "38", "40", "42", "44"],
        colors: ["Cacau", "Areia"],
        image: "assets/products/look-cacau.png",
        badge: "Promoção",
        featured: false,
        promotion: true,
        available: true
      },
      {
        id: "camisa-linho-essencial",
        name: "Camisa Linho Essencial",
        price: 159.9,
        oldPrice: 189.9,
        description: "Camisa masculina em linho misto, corte confortável e acabamento sofisticado.",
        collection: "masculino-adulto",
        category: "camisa-masculina",
        sizes: ["P", "M", "G", "GG"],
        colors: ["Areia", "Branco"],
        image: "assets/banners/hero-colecao.png",
        badge: "Mais vendido",
        featured: true,
        promotion: true,
        available: true
      },
      {
        id: "camiseta-premium-olive",
        name: "Camiseta Premium Olive",
        price: 79.9,
        oldPrice: 109.9,
        description: "Camiseta masculina de algodão premium, toque encorpado e corte contemporâneo.",
        collection: "masculino-adulto",
        category: "blusa-masculina",
        sizes: ["P", "M", "G", "GG"],
        colors: ["Oliva", "Carvão"],
        image: "assets/banners/hero-promocoes.png",
        badge: "Promoção",
        featured: false,
        promotion: true,
        available: true
      },
      {
        id: "calca-reta-sand",
        name: "Calça Reta Sand",
        price: 179.9,
        oldPrice: null,
        description: "Calça masculina reta em sarja leve, visual limpo e conforto para o dia inteiro.",
        collection: "masculino-adulto",
        category: "calca-masculina",
        sizes: ["38", "40", "42", "44", "46"],
        colors: ["Areia", "Grafite"],
        image: "assets/banners/hero-momentos.png",
        badge: "Novo",
        featured: true,
        promotion: false,
        available: true
      },
      {
        id: "conjunto-mini-solar",
        name: "Conjunto Mini Solar",
        price: 129.9,
        oldPrice: 159.9,
        description: "Conjunto infantil feminino leve e alegre, com acabamento confortável para brincar.",
        collection: "feminino-infantil",
        category: "conjunto-infantil-feminino",
        sizes: ["2", "4", "6", "8", "10"],
        colors: ["Solar", "Off-white"],
        image: "assets/banners/hero-colecao.png",
        badge: "Novo",
        featured: true,
        promotion: true,
        available: true
      },
      {
        id: "conjunto-mini-aventura",
        name: "Conjunto Mini Aventura",
        price: 119.9,
        oldPrice: null,
        description: "Conjunto infantil masculino com camiseta e bermuda em tecidos resistentes e macios.",
        collection: "masculino-infantil",
        category: "conjunto-infantil-masculino",
        sizes: ["2", "4", "6", "8", "10"],
        colors: ["Oliva", "Areia"],
        image: "assets/banners/hero-momentos.png",
        badge: "Novo",
        featured: false,
        promotion: false,
        available: true
      },
      {
        id: "tenis-urban-soft",
        name: "Tênis Urban Soft",
        price: 199.9,
        oldPrice: 249.9,
        description: "Tênis casual de linhas minimalistas, palmilha macia e solado leve.",
        collection: "calcados",
        category: "tenis",
        sizes: ["35", "36", "37", "38", "39", "40", "41", "42"],
        colors: ["Areia", "Branco"],
        image: "assets/banners/hero-momentos.png",
        badge: "Promoção",
        featured: true,
        promotion: true,
        available: true
      },
      {
        id: "bolsa-atelier-caramelo",
        name: "Bolsa Atelier Caramelo",
        price: 189.9,
        oldPrice: null,
        description: "Bolsa estruturada com alça regulável e divisórias internas para a rotina.",
        collection: "acessorios",
        category: "bolsa",
        sizes: ["Único"],
        colors: ["Caramelo", "Preto"],
        image: "assets/products/vestido-terracota.png",
        badge: "Novo",
        featured: true,
        promotion: false,
        available: true
      },
      {
        id: "cinto-classic-couro",
        name: "Cinto Classic",
        price: 69.9,
        oldPrice: 89.9,
        description: "Cinto de acabamento premium com fivela minimalista e ajuste versátil.",
        collection: "acessorios",
        category: "cinto",
        sizes: ["P", "M", "G"],
        colors: ["Caramelo", "Preto"],
        image: "assets/products/look-cacau.png",
        badge: "Promoção",
        featured: false,
        promotion: true,
        available: true
      },
      {
        id: "saia-plissada-brisa",
        name: "Saia Plissada Brisa",
        price: 139.9,
        oldPrice: null,
        description: "Saia midi plissada, movimento leve e cintura confortável.",
        collection: "feminino-adulto",
        category: "saia",
        sizes: ["P", "M", "G"],
        colors: ["Areia", "Terracota"],
        image: "assets/products/vestido-terracota.png",
        badge: "Indisponível",
        featured: false,
        promotion: false,
        available: false
      }
    ],
    slides: [
      {
        id: "slide-nova-colecao",
        title: "Nova coleção chegou",
        subtitle: "Peças selecionadas para renovar seu estilo.",
        badge: "Lançamento",
        image: "assets/banners/hero-colecao.png",
        target: "#colecao",
        active: true
      },
      {
        id: "slide-momentos",
        title: "Looks para todos os momentos",
        subtitle: "Do casual ao elegante, encontre sua combinação ideal.",
        badge: "Coleção especial",
        image: "assets/banners/hero-momentos.png",
        target: "#produtos",
        active: true
      },
      {
        id: "slide-promocoes",
        title: "Promoções da semana",
        subtitle: "Produtos selecionados com preços especiais.",
        badge: "Oferta limitada",
        image: "assets/banners/hero-promocoes.png",
        target: "#promocoes",
        active: true
      }
    ],
    testimonials: [
      {
        id: "depoimento-mariana",
        name: "Mariana Alves",
        text: "Atendimento cuidadoso e peças com um caimento impecável. A compra pelo WhatsApp foi muito simples.",
        rating: 5
      },
      {
        id: "depoimento-camila",
        name: "Camila Rocha",
        text: "A curadoria é linda e encontrei tudo o que precisava para um evento em poucos minutos.",
        rating: 5
      },
      {
        id: "depoimento-renato",
        name: "Renato Lima",
        text: "Catálogo organizado, medidas claras e retirada rápida. Excelente experiência.",
        rating: 5
      }
    ]
  };

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function safeParse(value, fallback) {
    if (!value) return deepClone(fallback);
    try {
      return JSON.parse(value);
    } catch (error) {
      return deepClone(fallback);
    }
  }

  function readStorage(key) {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) return value;
    } catch (error) {}
    return memoryStorage.has(key) ? memoryStorage.get(key) : null;
  }

  function writeStorage(key, value) {
    const serialized = String(value);
    memoryStorage.set(key, serialized);
    try {
      localStorage.setItem(key, serialized);
    } catch (error) {}
  }

  function normalizeStoreData(data) {
    const defaults = deepClone(DEFAULT_STORE_DATA);
    if (!data || typeof data !== "object") return defaults;
    const products = Array.isArray(data.products)
      ? data.products
          .filter((product) => product && product.id && product.name)
          .map((product) => ({
            ...product,
            sizes: Array.isArray(product.sizes)
              ? product.sizes.filter(Boolean).map(String)
              : String(product.sizes || "")
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
            colors: Array.isArray(product.colors)
              ? product.colors.filter(Boolean).map(String)
              : String(product.colors || "")
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean)
          }))
      : defaults.products;
    return {
      settings: { ...defaults.settings, ...(data.settings || {}) },
      collections: Array.isArray(data.collections) ? data.collections : defaults.collections,
      categories: Array.isArray(data.categories) ? data.categories : defaults.categories,
      products,
      slides: Array.isArray(data.slides) ? data.slides : defaults.slides,
      testimonials: Array.isArray(data.testimonials) ? data.testimonials : defaults.testimonials
    };
  }

  function getStoreData() {
    try {
      return normalizeStoreData(
        safeParse(readStorage(STORAGE_KEYS.store), DEFAULT_STORE_DATA)
      );
    } catch (error) {
      return deepClone(DEFAULT_STORE_DATA);
    }
  }

  function saveStoreData(data) {
    const normalized = normalizeStoreData(data);
    writeStorage(STORAGE_KEYS.store, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent("modavitrine:datachange"));
    return normalized;
  }

  function resetStoreData() {
    const defaults = deepClone(DEFAULT_STORE_DATA);
    writeStorage(STORAGE_KEYS.store, JSON.stringify(defaults));
    window.dispatchEvent(new CustomEvent("modavitrine:datachange"));
    return defaults;
  }

  function formatCurrency(value) {
    const numericValue = Number(value);
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(Number.isFinite(numericValue) ? numericValue : 0);
  }

  function getProducts() {
    return getStoreData().products;
  }

  function getFavorites() {
    try {
      const value = safeParse(readStorage(STORAGE_KEYS.favorites), []);
      return Array.isArray(value) ? value.filter(Boolean) : [];
    } catch (error) {
      return [];
    }
  }

  function saveFavorites(favorites) {
    const unique = [...new Set(Array.isArray(favorites) ? favorites : [])];
    writeStorage(STORAGE_KEYS.favorites, JSON.stringify(unique));
    window.dispatchEvent(new CustomEvent("modavitrine:favoriteschange"));
    return unique;
  }

  function getCart() {
    try {
      const value = safeParse(readStorage(STORAGE_KEYS.cart), []);
      if (!Array.isArray(value)) return [];
      return value
        .filter((item) => item && item.productId)
        .map((item) => ({
          productId: String(item.productId),
          name: String(item.name || ""),
          price: Number(item.price) || 0,
          image: String(item.image || ""),
          selectedSize: String(item.selectedSize ?? item.size ?? ""),
          selectedColor: String(item.selectedColor ?? item.color ?? ""),
          quantity: Math.max(1, Number(item.quantity) || 1)
        }));
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    const normalized = (Array.isArray(cart) ? cart : [])
      .filter((item) => item && item.productId)
      .map((item) => ({
        productId: String(item.productId),
        name: String(item.name || ""),
        price: Number(item.price) || 0,
        image: String(item.image || ""),
        selectedSize: String(item.selectedSize ?? item.size ?? ""),
        selectedColor: String(item.selectedColor ?? item.color ?? ""),
        quantity: Math.max(1, Number(item.quantity) || 1)
      }));
    writeStorage(STORAGE_KEYS.cart, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent("modavitrine:cartchange"));
    return normalized;
  }

  function generateWhatsAppUrl(message, number) {
    const safeNumber = String(number || getStoreData().settings.whatsapp || DEFAULT_WHATSAPP_NUMBER)
      .replace(/\D/g, "");
    return `https://wa.me/${safeNumber}?text=${encodeURIComponent(String(message || ""))}`;
  }

  function slugify(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function resolveImage(image) {
    return image || FALLBACK_IMAGE;
  }

  window.ModaVitrineData = {
    STORAGE_KEYS,
    DEFAULT_WHATSAPP_NUMBER,
    DEFAULT_STORE_DATA,
    FALLBACK_IMAGE,
    deepClone,
    getStoreData,
    saveStoreData,
    resetStoreData,
    formatCurrency,
    generateWhatsAppUrl,
    getProducts,
    getFavorites,
    saveFavorites,
    getCart,
    saveCart,
    slugify,
    resolveImage
  };
})();
