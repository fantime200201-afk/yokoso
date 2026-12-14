import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import { Order, Product, SiteConfig, VisualKind } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface AdminCustomerRow {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  rewardPoints: number;
  createdAt: string;
}

interface AdminPanelProps {
  token: string;
  adminUsername: string;
  envAdminActive: boolean;
  siteConfig: SiteConfig;
  products: Product[];
  onSaveSiteConfig: (next: SiteConfig) => Promise<void>;
  onSaveProducts: (next: Product[]) => Promise<void>;
  onExitAdmin: () => void;
  onSignOut: () => void;
  onTokenUpdated: (newToken: string, newUsername: string) => void;
}

type AdminTab = 'overview' | 'branding' | 'banners' | 'products' | 'orders' | 'footer';

const VISUAL_PRESETS: { value: VisualKind; label: string }[] = [
  { value: 'photo-black-heel', label: 'Ladies Black Heel (Photo)' },
  { value: 'photo-red-wedge', label: 'Ladies Red Wedge (Photo)' },
  { value: 'photo-tan-sandal', label: 'Mens Tan Sandal (Photo)' },
  { value: 'photo-black-belt', label: 'Mens Black Belt (Photo)' },
  { value: 'photo-formal-shoes', label: 'Mens Formal Shoes (Photo)' },
  { value: 'svg-blush-heel', label: 'Blush Heel (Vector)' },
  { value: 'svg-ivory-heel', label: 'Ivory Heel (Vector)' },
  { value: 'svg-brown-double-sandal', label: 'Brown Double Sandal (Vector)' },
  { value: 'svg-black-cross-sandal', label: 'Black Cross Sandal (Vector)' },
  { value: 'svg-coffee-belt', label: 'Coffee Belt (Vector)' },
  { value: 'svg-green-mule', label: 'Green Embroidered Mule (Vector)' },
  { value: 'svg-gents-bag', label: 'Gents Leather Bag (Vector)' },
  { value: 'svg-executive-bag', label: 'Executive Briefcase (Vector)' },
  { value: 'svg-ladies-bag', label: 'Ladies Tote Bag (Vector)' },
  { value: 'svg-casual-shoe', label: 'Mens Casual Loafer (Vector)' },
  { value: 'svg-school-shoe', label: 'Scholar School Shoe (Vector)' },
  { value: 'svg-shirt', label: 'Formal Dress Shirt (Vector)' },
  { value: 'svg-voucher-2000', label: 'Gift Voucher 2000' },
  { value: 'svg-voucher-3000', label: 'Gift Voucher 3000' },
  { value: 'svg-voucher-5000', label: 'Gift Voucher 5000' },
  { value: 'svg-voucher-7500', label: 'Gift Voucher 7500' },
];

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      reject(new Error('Please upload a PNG, JPG, WebP, or ICO image file.'));
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      reject(new Error('Image size must be under 2.5 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  token,
  adminUsername,
  envAdminActive,
  siteConfig,
  products,
  onSaveSiteConfig,
  onSaveProducts,
  onExitAdmin,
  onSignOut,
  onTokenUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(siteConfig);
  const [draftProducts, setDraftProducts] = useState<Product[]>(products);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Products filter & editor modal
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);

  // Admin credentials update
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(adminUsername);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    setDraftConfig(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    setDraftProducts(products);
  }, [products]);

  useEffect(() => {
    const fetchOverview = async () => {
      setLoadingOverview(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(Array.isArray(data.orders) ? data.orders : []);
          setCustomers(Array.isArray(data.customers) ? data.customers : []);
        }
      } finally {
        setLoadingOverview(false);
      }
    };
    fetchOverview();
  }, [token]);

  useEffect(() => {
    if (!statusNotice) return;
    const t = window.setTimeout(() => setStatusNotice(null), 3200);
    return () => window.clearTimeout(t);
  }, [statusNotice]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setStatusNotice({ type, text });
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    try {
      await onSaveSiteConfig(draftConfig);
      showNotice('success', 'Storefront settings saved and published.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to save configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProductList = async (updatedList: Product[]) => {
    setSaving(true);
    try {
      await onSaveProducts(updatedList);
      setDraftProducts(updatedList);
      showNotice('success', 'Product catalog updated.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to save products.');
    } finally {
      setSaving(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
        showNotice('success', `Order #${orderId} updated to ${status}.`);
      }
    } catch {
      showNotice('error', 'Failed to update order status.');
    }
  };

  const handleUpdateAdminCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newUsername, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data.error || 'Failed to update credentials.');
        return;
      }
      onTokenUpdated(data.token, data.username);
      setCurrentPassword('');
      setNewPassword('');
      showNotice('success', 'Admin username and password updated.');
    } catch {
      showNotice('error', 'Network error updating credentials.');
    } finally {
      setSaving(false);
    }
  };

  const openNewProductModal = () => {
    setIsNewProduct(true);
    setEditingProduct({
      id: `prd-${Date.now().toString(36)}`,
      sku: `VBR-${Math.floor(100 + Math.random() * 900)}`,
      title: '',
      category: 'Ladies Fashion',
      collection: 'Women',
      section: 'ladies-fashion',
      price: 1990,
      visual: 'photo-black-heel',
      customImageUrl: '',
      color: 'Black',
      sizes: ['37', '38', '39', '40'],
      description: '',
      inStock: true,
      isFlashDeal: false,
      isNewArrival: true,
    });
  };

  const handleSaveSingleProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title.trim()) return;
    const nextList = isNewProduct
      ? [editingProduct, ...draftProducts]
      : draftProducts.map((p) => (p.id === editingProduct.id ? editingProduct : p));
    await handleSaveProductList(nextList);
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (productId: string) => {
    const nextList = draftProducts.filter((p) => p.id !== productId);
    await handleSaveProductList(nextList);
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const filteredProducts = draftProducts.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'branding', label: 'Logo, Favicon & Theme', icon: Palette },
    { id: 'banners', label: 'Banners & Sections', icon: Layers },
    { id: 'products', label: 'Products Manager', icon: Package },
    { id: 'orders', label: 'Orders & Customers', icon: ShoppingBag },
    { id: 'footer', label: 'Footer & Security', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#1A1A1A] flex flex-col md:flex-row">
      {/* Left Sidebar (250px) */}
      <aside className="w-full md:w-[250px] bg-white border-b md:border-b-0 md:border-r border-neutral-200 flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <div className="font-[var(--font-script)] text-[26px] leading-none text-[#C80019]">
              {draftConfig.brandName}
            </div>
            <div className="text-[11px] font-semibold text-neutral-500 mt-1">
              Store Control Center
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-x-auto md:overflow-visible flex md:block gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C80019] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-200 space-y-1.5">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full flex items-center justify-center gap-2 border border-neutral-300 bg-white hover:bg-neutral-50 text-[12px] font-bold py-2 rounded cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 text-neutral-600 hover:text-[#C80019] text-[12px] font-semibold py-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out (@{adminUsername})</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="bg-white border-b border-neutral-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-[13px] font-semibold text-neutral-500">
            Admin Panel <span className="mx-1.5">/</span>
            <span className="text-[#1A1A1A] font-bold">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {statusNotice && (
              <span
                className={`text-[12px] font-semibold px-3 py-1 rounded ${
                  statusNotice.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {statusNotice.text}
              </span>
            )}
            {(activeTab === 'branding' || activeTab === 'banners' || activeTab === 'footer') && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveConfig}
                className="bg-[#C80019] hover:bg-[#A30014] disabled:opacity-60 text-white text-[12px] font-bold px-4 py-2 rounded inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Publish Changes'}</span>
              </button>
            )}
          </div>
        </header>

        {/* Tab Body */}
        <div className="p-6 max-w-[1140px] w-full space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 p-4">
                  <div className="text-[11px] font-bold uppercase text-neutral-500">
                    Total Revenue
                  </div>
                  <div className="text-[24px] font-black text-[#1A1A1A] mt-1 tabular-nums">
                    Tk {totalRevenue.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 p-4">
                  <div className="text-[11px] font-bold uppercase text-neutral-500">Orders</div>
                  <div className="text-[24px] font-black text-[#1A1A1A] mt-1 tabular-nums">
                    {orders.length}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 p-4">
                  <div className="text-[11px] font-bold uppercase text-neutral-500">Products</div>
                  <div className="text-[24px] font-black text-[#1A1A1A] mt-1 tabular-nums">
                    {draftProducts.length}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 p-4">
                  <div className="text-[11px] font-bold uppercase text-neutral-500">
                    Registered Users
                  </div>
                  <div className="text-[24px] font-black text-[#1A1A1A] mt-1 tabular-nums">
                    {customers.length}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-neutral-200">
                <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between">
                  <h2 className="text-[14px] font-bold">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-[12px] font-semibold text-[#C80019] hover:underline cursor-pointer"
                  >
                    Manage all orders
                  </button>
                </div>
                {loadingOverview ? (
                  <div className="p-6 text-[13px] text-neutral-500">Loading store orders...</div>
                ) : orders.length === 0 ? (
                  <div className="p-8 text-center text-[13px] text-neutral-500">
                    No customer orders placed yet. Orders placed through checkout appear here
                    automatically.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[11px] uppercase">
                        <tr>
                          <th className="py-2.5 px-4">Order ID</th>
                          <th className="py-2.5 px-4">Customer</th>
                          <th className="py-2.5 px-4">Payment</th>
                          <th className="py-2.5 px-4 text-right">Total</th>
                          <th className="py-2.5 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {orders.slice(0, 6).map((order) => (
                          <tr key={order.id} className="hover:bg-neutral-50">
                            <td className="py-2.5 px-4 font-mono font-bold">#{order.id}</td>
                            <td className="py-2.5 px-4">
                              {order.customerName}{' '}
                              <span className="text-neutral-400">({order.phone})</span>
                            </td>
                            <td className="py-2.5 px-4 uppercase">{order.paymentMethod}</td>
                            <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                              Tk {Number(order.total).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatusChange(
                                    order.id,
                                    e.target.value as Order['status']
                                  )
                                }
                                className="border border-neutral-300 px-2 py-1 text-[11.5px] bg-white"
                              >
                                <option value="Confirmed">Confirmed</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 2. BRANDING, LOGO & FAVICON */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 p-5 space-y-4">
                <h2 className="text-[14px] font-bold border-b border-neutral-100 pb-2.5">
                  Site Identity, Logo &amp; Favicon
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase mb-1">
                      Browser Tab Title (&lt;title&gt;)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.siteTitle}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, siteTitle: e.target.value })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase mb-1">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={draftConfig.brandName}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, brandName: e.target.value })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase mb-1">
                      Brand Tagline
                    </label>
                    <input
                      type="text"
                      value={draftConfig.brandTagline}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, brandTagline: e.target.value })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11.5px] font-bold uppercase mb-1">
                        Primary Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draftConfig.primaryColor}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, primaryColor: e.target.value })
                          }
                          className="h-9 w-12 border border-neutral-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={draftConfig.primaryColor}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, primaryColor: e.target.value })
                          }
                          className="w-full border border-neutral-300 px-2.5 py-2 text-[12px] font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-bold uppercase mb-1">
                        Hero BG Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={draftConfig.heroBgColor}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, heroBgColor: e.target.value })
                          }
                          className="h-9 w-12 border border-neutral-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={draftConfig.heroBgColor}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, heroBgColor: e.target.value })
                          }
                          className="w-full border border-neutral-300 px-2.5 py-2 text-[12px] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logo Mode + Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-neutral-100">
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase mb-2">
                      Header Logo Type
                    </label>
                    <div className="flex gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => setDraftConfig({ ...draftConfig, logoMode: 'text' })}
                        className={`px-3 py-1.5 text-[12px] font-semibold border cursor-pointer ${
                          draftConfig.logoMode === 'text'
                            ? 'border-[#C80019] bg-[#C80019] text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        Script Text Logo
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraftConfig({ ...draftConfig, logoMode: 'image' })}
                        className={`px-3 py-1.5 text-[12px] font-semibold border cursor-pointer ${
                          draftConfig.logoMode === 'image'
                            ? 'border-[#C80019] bg-[#C80019] text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        Custom Image Logo
                      </button>
                    </div>

                    {draftConfig.logoMode === 'image' && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 px-3 py-1.5 text-[12px] font-semibold cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Logo</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const dataUrl = await readImageAsDataUrl(file);
                                  setDraftConfig({ ...draftConfig, logoImageUrl: dataUrl });
                                } catch (err) {
                                  showNotice(
                                    'error',
                                    err instanceof Error ? err.message : 'Upload failed'
                                  );
                                }
                              }}
                            />
                          </label>
                          {draftConfig.logoImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftConfig({ ...draftConfig, logoImageUrl: '' })
                              }
                              className="text-[11.5px] text-red-600 hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={draftConfig.logoImageUrl}
                          onChange={(e) =>
                            setDraftConfig({ ...draftConfig, logoImageUrl: e.target.value })
                          }
                          placeholder="Or paste logo image URL (https://...)"
                          className="w-full border border-neutral-300 px-3 py-1.5 text-[12px]"
                        />
                        {draftConfig.logoImageUrl && (
                          <div className="p-2 bg-[#C80019] inline-block rounded">
                            <img
                              src={draftConfig.logoImageUrl}
                              alt="Logo preview"
                              className="h-9 object-contain"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Favicon Upload */}
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase mb-2">
                      Website Favicon (Browser Tab Icon)
                    </label>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 border border-neutral-300 bg-neutral-50 flex items-center justify-center overflow-hidden shrink-0">
                        {draftConfig.faviconUrl ? (
                          <img
                            src={draftConfig.faviconUrl}
                            alt="Favicon preview"
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-neutral-400" />
                        )}
                      </div>
                      <label className="inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 px-3 py-1.5 text-[12px] font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Favicon (.png / .ico)</span>
                        <input
                          type="file"
                          accept="image/png,image/x-icon,image/jpeg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await readImageAsDataUrl(file);
                              setDraftConfig({ ...draftConfig, faviconUrl: dataUrl });
                            } catch (err) {
                              showNotice(
                                'error',
                                err instanceof Error ? err.message : 'Upload failed'
                              );
                            }
                          }}
                        />
                      </label>
                      {draftConfig.faviconUrl && (
                        <button
                          type="button"
                          onClick={() => setDraftConfig({ ...draftConfig, faviconUrl: '' })}
                          className="text-[11.5px] text-red-600 hover:underline cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={draftConfig.faviconUrl}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, faviconUrl: e.target.value })
                      }
                      placeholder="Or paste favicon URL (https://...)"
                      className="w-full border border-neutral-300 px-3 py-1.5 text-[12px]"
                    />
                  </div>
                </div>
              </div>

              {/* Top Ticker + Shipping & Promo */}
              <div className="bg-white border border-neutral-200 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <h2 className="text-[14px] font-bold">Announcement Ticker &amp; Checkout Rules</h2>
                  <label className="inline-flex items-center gap-2 text-[12px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftConfig.showTicker}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, showTicker: e.target.checked })
                      }
                    />
                    <span>Show Top Ticker</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold uppercase mb-1">
                    Ticker Phrases (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={draftConfig.tickerItems.join('\n')}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        tickerItems: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full border border-neutral-300 px-3 py-2 text-[12.5px]"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Free Delivery (Tk)
                    </label>
                    <input
                      type="number"
                      value={draftConfig.freeDeliveryThreshold}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          freeDeliveryThreshold: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[13px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Inside Dhaka (Tk)
                    </label>
                    <input
                      type="number"
                      value={draftConfig.insideDhakaShipping}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          insideDhakaShipping: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[13px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Outside Dhaka (Tk)
                    </label>
                    <input
                      type="number"
                      value={draftConfig.outsideDhakaShipping}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          outsideDhakaShipping: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[13px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Promo Code
                    </label>
                    <input
                      type="text"
                      value={draftConfig.promoCode}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, promoCode: e.target.value.toUpperCase() })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[13px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Discount (Tk)
                    </label>
                    <input
                      type="number"
                      value={draftConfig.promoDiscountAmount}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          promoDiscountAmount: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[13px] tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. BANNERS & SECTIONS */}
          {activeTab === 'banners' && (
            <div className="space-y-6">
              {/* Hero Slide 1 Editor */}
              <div className="bg-white border border-neutral-200 p-5 space-y-4">
                <h2 className="text-[14px] font-bold border-b border-neutral-100 pb-2">
                  Hero Slides ({draftConfig.heroSlides.length})
                </h2>
                {draftConfig.heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="border border-neutral-200 p-4 space-y-3 bg-neutral-50/50"
                  >
                    <div className="text-[12px] font-bold uppercase text-[#C80019]">
                      Slide {idx + 1}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={slide.eyebrow}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, eyebrow: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Eyebrow"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={slide.headlineTop}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, headlineTop: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Headline Top"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={slide.headlineBottom}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, headlineBottom: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Headline Bottom"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={slide.discountMain}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, discountMain: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Discount (e.g. 40%)"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={slide.discountSub}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, discountSub: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Subtitle"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={slide.badgeBottom}
                        onChange={(e) => {
                          const next = [...draftConfig.heroSlides];
                          next[idx] = { ...slide, badgeBottom: e.target.value };
                          setDraftConfig({ ...draftConfig, heroSlides: next });
                        }}
                        placeholder="Badge Text"
                        className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12.5px]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Section Titles & Visibility */}
              <div className="bg-white border border-neutral-200 p-5 space-y-4">
                <h2 className="text-[14px] font-bold border-b border-neutral-100 pb-2">
                  Homepage Sections &amp; Headings
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px]">
                  {(
                    [
                      ['collectionPromos', '4-Card Collection Strip'],
                      ['newArrivalBanner', 'New Arrival Curtain Banner'],
                      ['productsCategory', 'Products Category Strip'],
                      ['ladiesFashion', 'Ladies Fashion Row'],
                      ['bentoGrid', '5-Tile Bento Grid'],
                      ['mensSandal', 'Mens Sandal Row'],
                      ['belt', 'Belt Row'],
                      ['giftVoucher', 'Gift Voucher Section'],
                      ['bestSeller', 'Best Seller Row'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 border border-neutral-200 p-2.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={draftConfig.sectionVisibility[key]}
                        onChange={(e) =>
                          setDraftConfig({
                            ...draftConfig,
                            sectionVisibility: {
                              ...draftConfig.sectionVisibility,
                              [key]: e.target.checked,
                            },
                          })
                        }
                      />
                      <span className="font-medium">{label}</span>
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Category Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.sectionTitles.productsCategory}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          sectionTitles: {
                            ...draftConfig.sectionTitles,
                            productsCategory: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Ladies Fashion Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.sectionTitles.ladiesFashion}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          sectionTitles: {
                            ...draftConfig.sectionTitles,
                            ladiesFashion: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Mens Sandal Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.sectionTitles.mensSandal}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          sectionTitles: {
                            ...draftConfig.sectionTitles,
                            mensSandal: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Belt Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.sectionTitles.belt}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          sectionTitles: {
                            ...draftConfig.sectionTitles,
                            belt: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Best Seller Heading
                    </label>
                    <input
                      type="text"
                      value={draftConfig.sectionTitles.bestSeller}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          sectionTitles: {
                            ...draftConfig.sectionTitles,
                            bestSeller: e.target.value,
                          },
                        })
                      }
                      className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                </div>

                {/* New Arrival Curtain Banner Text */}
                <div className="pt-3 border-t border-neutral-100">
                  <div className="text-[12px] font-bold uppercase mb-2">
                    New Arrival Curtain Banner Text
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={draftConfig.newArrivalBanner.eyebrow}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          newArrivalBanner: {
                            ...draftConfig.newArrivalBanner,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      placeholder="Eyebrow"
                      className="border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                    />
                    <input
                      type="text"
                      value={draftConfig.newArrivalBanner.titleLine1}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          newArrivalBanner: {
                            ...draftConfig.newArrivalBanner,
                            titleLine1: e.target.value,
                          },
                        })
                      }
                      placeholder="Title Line 1"
                      className="border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                    />
                    <input
                      type="text"
                      value={draftConfig.newArrivalBanner.titleLine2}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          newArrivalBanner: {
                            ...draftConfig.newArrivalBanner,
                            titleLine2: e.target.value,
                          },
                        })
                      }
                      placeholder="Title Line 2"
                      className="border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                    />
                    <input
                      type="text"
                      value={draftConfig.newArrivalBanner.subtitle}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          newArrivalBanner: {
                            ...draftConfig.newArrivalBanner,
                            subtitle: e.target.value,
                          },
                        })
                      }
                      placeholder="Subtitle"
                      className="border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. PRODUCTS MANAGER */}
          {activeTab === 'products' && (
            <div className="bg-white border border-neutral-200">
              <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-[340px]">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by title, SKU, category..."
                    className="w-full border border-neutral-300 pl-9 pr-3 py-1.5 text-[12.5px]"
                  />
                </div>
                <button
                  type="button"
                  onClick={openNewProductModal}
                  className="bg-[#C80019] hover:bg-[#A30014] text-white text-[12px] font-bold px-4 py-2 rounded inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[11px] uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Product</th>
                      <th className="py-2.5 px-4">SKU</th>
                      <th className="py-2.5 px-4">Category / Section</th>
                      <th className="py-2.5 px-4 text-right">Price</th>
                      <th className="py-2.5 px-4">Stock</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-neutral-50">
                        <td className="py-2 px-4 flex items-center gap-3">
                          <div className="w-11 h-11 border border-neutral-200 bg-white shrink-0">
                            <ProductVisual
                              kind={p.visual}
                              customImageUrl={p.customImageUrl}
                              alt={p.title}
                            />
                          </div>
                          <div>
                            <div className="font-bold text-[#1A1A1A] line-clamp-1">{p.title}</div>
                            <div className="text-[11px] text-neutral-500">{p.color}</div>
                          </div>
                        </td>
                        <td className="py-2 px-4 font-mono text-[11.5px]">{p.sku}</td>
                        <td className="py-2 px-4">
                          <div>{p.category}</div>
                          <div className="text-[10.5px] text-neutral-500">{p.section || 'catalog'}</div>
                        </td>
                        <td className="py-2 px-4 text-right font-bold tabular-nums">
                          Tk {p.price.toLocaleString()}
                          {p.originalPrice && (
                            <span className="block text-[10.5px] text-neutral-400 line-through">
                              Tk {p.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-4">
                          <span
                            className={`text-[11px] font-semibold ${
                              p.inStock ? 'text-emerald-700' : 'text-red-600'
                            }`}
                          >
                            {p.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewProduct(false);
                              setEditingProduct({ ...p });
                            }}
                            className="text-[12px] font-semibold text-[#C80019] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            aria-label={`Delete ${p.title}`}
                            className="text-neutral-400 hover:text-red-600 cursor-pointer align-middle"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. ORDERS & CUSTOMERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200">
                <div className="px-5 py-3.5 border-b border-neutral-200">
                  <h2 className="text-[14px] font-bold">All Customer Orders ({orders.length})</h2>
                </div>
                {orders.length === 0 ? (
                  <div className="p-8 text-center text-[13px] text-neutral-500">
                    No orders placed yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[11px] uppercase">
                        <tr>
                          <th className="py-2.5 px-4">Order ID</th>
                          <th className="py-2.5 px-4">Customer &amp; Address</th>
                          <th className="py-2.5 px-4">Items</th>
                          <th className="py-2.5 px-4 text-right">Total</th>
                          <th className="py-2.5 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {orders.map((order) => (
                          <tr key={order.id} className="hover:bg-neutral-50">
                            <td className="py-2.5 px-4 font-mono font-bold">#{order.id}</td>
                            <td className="py-2.5 px-4">
                              <div className="font-bold">{order.customerName}</div>
                              <div className="text-[11px] text-neutral-500">
                                {order.phone} · {order.address}
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-[11.5px]">
                              {order.items.length} item(s) · {order.paymentMethod.toUpperCase()}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                              Tk {Number(order.total).toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleOrderStatusChange(
                                    order.id,
                                    e.target.value as Order['status']
                                  )
                                }
                                className="border border-neutral-300 px-2 py-1 text-[11.5px] bg-white"
                              >
                                <option value="Confirmed">Confirmed</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-white border border-neutral-200">
                <div className="px-5 py-3.5 border-b border-neutral-200">
                  <h2 className="text-[14px] font-bold">
                    Registered Customer Accounts ({customers.length})
                  </h2>
                </div>
                {customers.length === 0 ? (
                  <div className="p-8 text-center text-[13px] text-neutral-500">
                    No customer signups yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[12.5px]">
                      <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[11px] uppercase">
                        <tr>
                          <th className="py-2.5 px-4">Name</th>
                          <th className="py-2.5 px-4">Username</th>
                          <th className="py-2.5 px-4">Email</th>
                          <th className="py-2.5 px-4">Phone</th>
                          <th className="py-2.5 px-4 text-right">Reward Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {customers.map((c) => (
                          <tr key={c.id}>
                            <td className="py-2.5 px-4 font-semibold">{c.name}</td>
                            <td className="py-2.5 px-4 font-mono">@{c.username}</td>
                            <td className="py-2.5 px-4">{c.email}</td>
                            <td className="py-2.5 px-4">{c.phone || '—'}</td>
                            <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                              {c.rewardPoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. FOOTER & SECURITY */}
          {activeTab === 'footer' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 p-5 space-y-4">
                <h2 className="text-[14px] font-bold border-b border-neutral-100 pb-2">
                  Newsletter, Support &amp; Copyright
                </h2>

                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Newsletter Heading
                  </label>
                  <input
                    type="text"
                    value={draftConfig.newsletterText}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, newsletterText: e.target.value })
                    }
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Support Hotline
                    </label>
                    <input
                      type="text"
                      value={draftConfig.supportInfo.hotline}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          supportInfo: { ...draftConfig.supportInfo, hotline: e.target.value },
                        })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Support Hours
                    </label>
                    <input
                      type="text"
                      value={draftConfig.supportInfo.hours}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          supportInfo: { ...draftConfig.supportInfo, hours: e.target.value },
                        })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Support Email
                    </label>
                    <input
                      type="text"
                      value={draftConfig.supportInfo.email}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          supportInfo: { ...draftConfig.supportInfo, email: e.target.value },
                        })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">
                      Footer Copyright Text
                    </label>
                    <input
                      type="text"
                      value={draftConfig.copyrightText}
                      onChange={(e) =>
                        setDraftConfig({ ...draftConfig, copyrightText: e.target.value })
                      }
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                {/* Footer Columns Editor */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-neutral-100">
                  {draftConfig.footerColumns.map((col, idx) => (
                    <div key={col.id} className="space-y-2">
                      <input
                        type="text"
                        value={col.heading}
                        onChange={(e) => {
                          const next = [...draftConfig.footerColumns];
                          next[idx] = { ...col, heading: e.target.value };
                          setDraftConfig({ ...draftConfig, footerColumns: next });
                        }}
                        className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12px] font-bold uppercase"
                      />
                      <textarea
                        rows={5}
                        value={col.links.join('\n')}
                        onChange={(e) => {
                          const next = [...draftConfig.footerColumns];
                          next[idx] = {
                            ...col,
                            links: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setDraftConfig({ ...draftConfig, footerColumns: next });
                        }}
                        className="w-full border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                      />
                    </div>
                  ))}
                </div>

                {/* Floating Buttons Visibility */}
                <div className="flex flex-wrap gap-6 pt-2 border-t border-neutral-100 text-[12.5px]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftConfig.showFloatingRewards}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          showFloatingRewards: e.target.checked,
                        })
                      }
                    />
                    <span>Show Floating Rewards Button</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftConfig.showFloatingSupport}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          showFloatingSupport: e.target.checked,
                        })
                      }
                    />
                    <span>Show Floating Support Button</span>
                  </label>
                </div>
              </div>

              {/* Admin Login Credentials Manager */}
              <div className="bg-white border border-neutral-200 p-5 space-y-3">
                <h2 className="text-[14px] font-bold border-b border-neutral-100 pb-2">
                  Admin Account Credentials
                </h2>
                {envAdminActive ? (
                  <p className="text-[12.5px] text-neutral-600">
                    Admin credentials are currently locked to server environment secrets (
                    <code>ADMIN_USERNAME</code> / <code>ADMIN_PASSWORD</code>). Update them in the
                    Secrets panel.
                  </p>
                ) : (
                  <form
                    onSubmit={handleUpdateAdminCredentials}
                    className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                  >
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        Current Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full border border-neutral-300 px-3 py-1.5 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        New Admin Username *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        className="w-full border border-neutral-300 px-3 py-1.5 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase mb-1">
                        New Password *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border border-neutral-300 px-3 py-1.5 text-[12.5px]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-[#1A1A1A] hover:bg-black text-white text-[12px] font-bold px-4 py-2 cursor-pointer"
                    >
                      Update Login
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Add/Edit Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onSubmit={handleSaveSingleProduct}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-[640px] max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-[16px] font-extrabold uppercase border-b border-neutral-200 pb-2">
              {isNewProduct ? 'Add New Product' : 'Edit Product'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.title}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, title: e.target.value })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">SKU *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.sku}
                  onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Category</label>
                <input
                  type="text"
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, category: e.target.value })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Homepage Section
                </label>
                <select
                  value={editingProduct.section || 'none'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      section: e.target.value as Product['section'],
                    })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px] bg-white"
                >
                  <option value="ladies-fashion">Ladies Fashion</option>
                  <option value="mens-sandal">Mens Sandal</option>
                  <option value="belt">Belt</option>
                  <option value="gift-voucher">Gift Voucher</option>
                  <option value="best-seller">Best Seller</option>
                  <option value="none">Catalog Only</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">Price (Tk) *</label>
                <input
                  type="number"
                  required
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: Number(e.target.value) || 0 })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Original Price (Optional)
                </label>
                <input
                  type="number"
                  value={editingProduct.originalPrice || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      originalPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Discount Tag (e.g. Save 40%)
                </label>
                <input
                  type="text"
                  value={editingProduct.discountLabel || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      discountLabel: e.target.value || undefined,
                    })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Sizes (Comma-separated)
                </label>
                <input
                  type="text"
                  value={editingProduct.sizes.join(', ')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      sizes: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-100">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Built-In Studio Preset
                </label>
                <select
                  value={editingProduct.visual}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, visual: e.target.value as VisualKind })
                  }
                  className="w-full border border-neutral-300 px-3 py-1.5 text-[12.5px] bg-white"
                >
                  {VISUAL_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1">
                  Custom Image Upload / URL
                </label>
                <div className="flex gap-2">
                  <label className="inline-flex items-center gap-1 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await readImageAsDataUrl(file);
                          setEditingProduct({ ...editingProduct, customImageUrl: dataUrl });
                        } catch (err) {
                          showNotice('error', err instanceof Error ? err.message : 'Upload failed');
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={editingProduct.customImageUrl || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, customImageUrl: e.target.value })
                    }
                    placeholder="Or image URL"
                    className="flex-1 border border-neutral-300 px-2.5 py-1.5 text-[12px]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase mb-1">Description</label>
              <textarea
                rows={2}
                value={editingProduct.description}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, description: e.target.value })
                }
                className="w-full border border-neutral-300 px-3 py-1.5 text-[12.5px]"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-[12.5px]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.inStock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                  }
                />
                <span>In Stock</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isFlashDeal)}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isFlashDeal: e.target.checked })
                  }
                />
                <span>Flash Deal</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.isNewArrival)}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })
                  }
                />
                <span>New Arrival</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="border border-neutral-300 px-4 py-2 text-[12px] font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-[#C80019] hover:bg-[#A30014] text-white px-5 py-2 text-[12px] font-bold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
