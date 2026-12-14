import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Gift, MessageSquare } from 'lucide-react';
import { STORE_PRODUCTS } from './data/catalog';
import { DEFAULT_SITE_CONFIG } from './data/defaultSiteConfig';
import { CartItem, CustomerAccount, Order, Product, SiteConfig } from './types/store';
import { HeaderNav } from './components/HeaderNav';
import { HeroAndPromos } from './components/HeroAndPromos';
import { ShowcaseSections } from './components/ShowcaseSections';
import { CatalogBrowser } from './components/CatalogBrowser';
import { FooterAndTrust } from './components/FooterAndTrust';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { AccountModal, UtilityModal } from './components/InfoModals';
import { AdminPanel } from './components/AdminPanel';

type ActiveView =
  | { type: 'home' }
  | { type: 'flash' }
  | { type: 'new' }
  | { type: 'collection'; value: string }
  | { type: 'category'; value: string }
  | { type: 'search'; query: string; category: string };

const CART_STORAGE_KEY = 'vibrant_store_cart_v1';

function mergeSiteConfig(remote: Partial<SiteConfig> | null): SiteConfig {
  if (!remote) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...remote,
    newArrivalBanner: {
      ...DEFAULT_SITE_CONFIG.newArrivalBanner,
      ...(remote.newArrivalBanner || {}),
    },
    sectionTitles: {
      ...DEFAULT_SITE_CONFIG.sectionTitles,
      ...(remote.sectionTitles || {}),
    },
    sectionVisibility: {
      ...DEFAULT_SITE_CONFIG.sectionVisibility,
      ...(remote.sectionVisibility || {}),
    },
    bentoTitles: {
      ...DEFAULT_SITE_CONFIG.bentoTitles,
      ...(remote.bentoTitles || {}),
    },
    giftPromo: {
      ...DEFAULT_SITE_CONFIG.giftPromo,
      ...(remote.giftPromo || {}),
    },
    supportInfo: {
      ...DEFAULT_SITE_CONFIG.supportInfo,
      ...(remote.supportInfo || {}),
    },
  };
}

export default function App() {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [products, setProducts] = useState<Product[]>(STORE_PRODUCTS);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [envAdminActive, setEnvAdminActive] = useState<boolean>(false);

  const [view, setView] = useState<ActiveView>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSearchCategory, setSelectedSearchCategory] = useState('All');

  // Auth token strictly in React memory (never persisted to localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [account, setAccount] = useState<CustomerAccount | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [utilityModal, setUtilityModal] = useState<'rewards' | 'stores' | 'support' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load persisted storefront config and products from backend
  useEffect(() => {
    fetch('/api/storefront')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setAdminConfigured(Boolean(data.adminConfigured));
        setEnvAdminActive(Boolean(data.envAdminActive));
        if (data.siteConfig) {
          setSiteConfig(mergeSiteConfig(data.siteConfig));
        }
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // fallback to default catalog & config if offline
      });
  }, []);

  // Dynamically sync document <title> and <link rel="icon"> (favicon)
  useEffect(() => {
    document.title = siteConfig.siteTitle || siteConfig.brandName;
    if (siteConfig.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = siteConfig.faviconUrl;
    }
  }, [siteConfig.siteTitle, siteConfig.brandName, siteConfig.faviconUrl]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleAuthSuccess = async (token: string, user: CustomerAccount) => {
    setAuthToken(token);
    setAccount(user);
    setAdminConfigured(true);

    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      }
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setAccount(null);
    setOrders([]);
    setShowAdminPanel(false);
  };

  const handleSaveSiteConfig = async (next: SiteConfig) => {
    if (!authToken) throw new Error('Admin session expired');
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ siteConfig: next }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save configuration');
    setSiteConfig(mergeSiteConfig(data.siteConfig));
  };

  const handleSaveProducts = async (next: Product[]) => {
    if (!authToken) throw new Error('Admin session expired');
    const res = await fetch('/api/admin/products', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ products: next }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save products');
    setProducts(data.products);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (
    product: Product,
    size: string,
    quantity: number,
    openCartDrawer: boolean
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, size, quantity }];
    });

    if (openCartDrawer) {
      setCartOpen(true);
    } else {
      setToastMessage(`Added ${product.title} to cart`);
    }
  };

  const handleQuickBuyNow = (product: Product) => {
    const defaultSize = product.sizes[0] || 'Standard';
    handleAddToCart(product, defaultSize, 1, true);
  };

  const handleUpdateQuantity = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) => prev.filter((item) => !(item.product.id === productId && item.size === size)));
  };

  const handlePlaceOrder = async (
    orderInput: Omit<Order, 'id' | 'createdAt' | 'status'>
  ): Promise<Order> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify(orderInput),
    });
    const data = await res.json();
    const createdOrder: Order = data.order;
    setOrders((prev) => [createdOrder, ...prev]);
    setCart([]);

    if (account && typeof data.rewardPoints === 'number') {
      setAccount({ ...account, rewardPoints: data.rewardPoints });
    }
    return createdOrder;
  };

  const handleSelectFilter = (filter: {
    type: 'home' | 'flash' | 'new' | 'collection' | 'category';
    value?: string;
  }) => {
    if (filter.type === 'home') {
      setView({ type: 'home' });
      setSearchQuery('');
      setSelectedSearchCategory('All');
    } else if (filter.type === 'flash') {
      setView({ type: 'flash' });
    } else if (filter.type === 'new') {
      setView({ type: 'new' });
    } else if (filter.type === 'collection' && filter.value) {
      setView({ type: 'collection', value: filter.value });
    } else if (filter.type === 'category' && filter.value) {
      setView({ type: 'category', value: filter.value });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = () => {
    if (!searchQuery.trim() && selectedSearchCategory === 'All') {
      setView({ type: 'home' });
      return;
    }
    setView({
      type: 'search',
      query: searchQuery.trim(),
      category: selectedSearchCategory,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredCatalog = useMemo(() => {
    if (view.type === 'flash') {
      return {
        title: 'Flash Deal — Up to 40% Off',
        products: products.filter((p) => p.isFlashDeal || p.discountLabel),
      };
    }
    if (view.type === 'new') {
      return {
        title: 'New Arrivals',
        products: products.filter((p) => p.isNewArrival),
      };
    }
    if (view.type === 'collection') {
      return {
        title: `${view.value}'s Collection`,
        products: products.filter(
          (p) => p.collection.toLowerCase() === view.value.toLowerCase()
        ),
      };
    }
    if (view.type === 'category') {
      return {
        title: view.value,
        products: products.filter(
          (p) =>
            p.category.toLowerCase() === view.value.toLowerCase() ||
            (view.value === 'Best Seller' && p.section === 'best-seller')
        ),
      };
    }
    if (view.type === 'search') {
      const q = view.query.toLowerCase();
      const cat = view.category;
      const results = products.filter((p) => {
        const matchesCat = cat === 'All' || p.category.toLowerCase() === cat.toLowerCase();
        const matchesQuery =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      });
      return {
        title: q ? `Search Results for "${view.query}"` : cat,
        products: results,
      };
    }
    return { title: '', products: [] };
  }, [view, products]);

  if (showAdminPanel && account?.role === 'admin' && authToken) {
    return (
      <AdminPanel
        token={authToken}
        adminUsername={account.username}
        envAdminActive={envAdminActive}
        siteConfig={siteConfig}
        products={products}
        onSaveSiteConfig={handleSaveSiteConfig}
        onSaveProducts={handleSaveProducts}
        onExitAdmin={() => setShowAdminPanel(false)}
        onSignOut={handleSignOut}
        onTokenUpdated={(newToken, newUsername) => {
          setAuthToken(newToken);
          setAccount({ ...account, username: newUsername });
        }}
      />
    );
  }

  return (
    <div
      id="top"
      style={{ '--brand-primary': siteConfig.primaryColor } as React.CSSProperties}
      className="min-h-screen flex flex-col bg-white text-[#1A1A1A]"
    >
      <HeaderNav
        siteConfig={siteConfig}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSearchCategory={selectedSearchCategory}
        onSearchCategoryChange={(cat) => {
          setSelectedSearchCategory(cat);
          if (cat !== 'All') {
            setView({ type: 'category', value: cat });
          } else if (!searchQuery.trim()) {
            setView({ type: 'home' });
          }
        }}
        onSearchSubmit={handleSearchSubmit}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenAdminPanel={() => setShowAdminPanel(true)}
        account={account}
        onSelectFilter={handleSelectFilter}
        onOpenStoreLocator={() => setUtilityModal('stores')}
        onOpenSupport={() => setUtilityModal('support')}
      />

      <main className="flex-1">
        {view.type === 'home' ? (
          <>
            <HeroAndPromos siteConfig={siteConfig} onSelectFilter={handleSelectFilter} />
            <ShowcaseSections
              siteConfig={siteConfig}
              products={products}
              onQuickView={(p) => setQuickViewProduct(p)}
              onBuyNow={handleQuickBuyNow}
              onSelectFilter={handleSelectFilter}
            />
          </>
        ) : (
          <CatalogBrowser
            title={filteredCatalog.title}
            products={filteredCatalog.products}
            onBackHome={() => handleSelectFilter({ type: 'home' })}
            onQuickView={(p) => setQuickViewProduct(p)}
            onBuyNow={handleQuickBuyNow}
          />
        )}
      </main>

      <FooterAndTrust
        siteConfig={siteConfig}
        onSelectFilter={handleSelectFilter}
        onOpenStoreLocator={() => setUtilityModal('stores')}
        onOpenRewards={() => setUtilityModal('rewards')}
        onOpenSupport={() => setUtilityModal('support')}
      />

      {siteConfig.showFloatingRewards && (
        <button
          type="button"
          onClick={() => setUtilityModal('rewards')}
          className="fixed bottom-4 left-4 z-30 inline-flex items-center gap-1.5 bg-[#E91E63] hover:bg-[#C2185B] text-white text-[11.5px] font-bold px-3.5 py-2 rounded-full shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Gift className="w-4 h-4" />
          <span>Rewards</span>
        </button>
      )}

      <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2">
        {siteConfig.showFloatingSupport && (
          <button
            type="button"
            onClick={() => setUtilityModal('support')}
            aria-label="Customer support"
            className="w-10 h-10 rounded-full bg-[var(--brand-primary)] hover:brightness-90 text-white flex items-center justify-center shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="w-10 h-10 rounded-full bg-[#1A1A1A] hover:bg-black text-white flex items-center justify-center shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>

      {toastMessage && (
        <div className="fixed bottom-16 right-4 z-40 bg-[#1A1A1A] text-white text-[12px] font-semibold px-4 py-2.5 shadow-xl flex items-center gap-3">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="text-[#F7C927] font-bold uppercase text-[11px] hover:underline cursor-pointer"
          >
            View Cart
          </button>
        </div>
      )}

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        siteConfig={siteConfig}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <AccountModal
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        account={account}
        orders={orders}
        adminConfigured={adminConfigured}
        onAuthSuccess={handleAuthSuccess}
        onSignOut={handleSignOut}
        onOpenAdminPanel={() => setShowAdminPanel(true)}
      />

      <UtilityModal
        mode={utilityModal}
        siteConfig={siteConfig}
        onClose={() => setUtilityModal(null)}
      />
    </div>
  );
}
