import React, { useState } from 'react';
import { ChevronDown, Menu, Search, ShieldCheck, ShoppingCart, User, X } from 'lucide-react';
import { CustomerAccount, SiteConfig } from '../types/store';

interface HeaderNavProps {
  siteConfig: SiteConfig;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedSearchCategory: string;
  onSearchCategoryChange: (cat: string) => void;
  onSearchSubmit: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenAdminPanel: () => void;
  account: CustomerAccount | null;
  onSelectFilter: (filter: { type: 'home' | 'flash' | 'new' | 'collection' | 'category'; value?: string }) => void;
  onOpenStoreLocator: () => void;
  onOpenSupport: () => void;
}

const NAV_DROPDOWNS: Record<string, { label: string; filterType: 'collection' | 'category'; value: string }[]> = {
  'NEW ARRIVAL': [
    { label: 'All New Arrivals', filterType: 'category', value: 'NEW_ARRIVAL' },
    { label: 'Ladies Block Heels', filterType: 'category', value: 'Ladies Fashion' },
    { label: "Men's Formal Shoes", filterType: 'category', value: 'Men Formal Shoe' },
    { label: 'Ladies Bags', filterType: 'category', value: 'Ladies Bag' },
  ],
  MEN: [
    { label: "Men's Sandals", filterType: 'category', value: 'Mens Sandal' },
    { label: "Men's Formal Shoes", filterType: 'category', value: 'Men Formal Shoe' },
    { label: "Men's Casual Shoes", filterType: 'category', value: 'Men Casual Shoe' },
    { label: 'Leather Belts', filterType: 'category', value: 'Belt' },
    { label: 'Gents Bags', filterType: 'category', value: 'Gents Bag' },
    { label: 'Formal Shirts', filterType: 'category', value: 'Shirts' },
  ],
  WOMEN: [
    { label: 'Ladies Fashion Heels', filterType: 'category', value: 'Ladies Fashion' },
    { label: 'Best Seller Wedges', filterType: 'category', value: 'Best Seller' },
    { label: 'Ladies Bags', filterType: 'category', value: 'Ladies Bag' },
  ],
  SPORTS: [
    { label: 'All Men & Kids', filterType: 'collection', value: 'Children' },
    { label: 'Scholar School Shoes', filterType: 'category', value: 'Scholar School Shoe' },
    { label: 'Casual Footwear', filterType: 'category', value: 'Men Casual Shoe' },
  ],
  CHILDREN: [
    { label: 'Scholar School Shoes', filterType: 'category', value: 'Scholar School Shoe' },
    { label: 'Kids Collection', filterType: 'collection', value: 'Children' },
  ],
};

export const HeaderNav: React.FC<HeaderNavProps> = ({
  siteConfig,
  searchQuery,
  onSearchChange,
  selectedSearchCategory,
  onSearchCategoryChange,
  onSearchSubmit,
  cartCount,
  onOpenCart,
  onOpenAccount,
  onOpenAdminPanel,
  account,
  onSelectFilter,
  onOpenStoreLocator,
  onOpenSupport,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      {/* Top Black Announcement Ticker */}
      {siteConfig.showTicker && siteConfig.tickerItems.length > 0 && (
        <div className="bg-black text-white h-7 flex items-center overflow-hidden border-b border-neutral-800">
          <div className="flex whitespace-nowrap animate-ticker text-[10px] font-semibold tracking-wider uppercase">
            {[0, 1, 2].map((dup) => (
              <div key={dup} className="flex items-center gap-10 pr-10">
                {siteConfig.tickerItems.map((item, idx) => {
                  const lower = item.toLowerCase();
                  if (lower.includes('store')) {
                    return (
                      <button
                        key={`${dup}-${idx}`}
                        type="button"
                        onClick={onOpenStoreLocator}
                        className="hover:text-[#F6B72B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {item}
                      </button>
                    );
                  }
                  if (lower.includes('hotline') || lower.includes('support')) {
                    return (
                      <button
                        key={`${dup}-${idx}`}
                        type="button"
                        onClick={onOpenSupport}
                        className="hover:text-[#F6B72B] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {item}
                      </button>
                    );
                  }
                  return (
                    <span key={`${dup}-${idx}`} className="whitespace-nowrap">
                      {item}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary Brand Header Bar */}
      <div className="bg-[var(--brand-primary)] text-white">
        <div className="max-w-[1160px] mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          {/* Left: Mobile trigger + Logo (Text or Uploaded Image) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-1.5 rounded hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => onSelectFilter({ type: 'home' })}
              className="hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0 flex items-center"
            >
              {siteConfig.logoMode === 'image' && siteConfig.logoImageUrl ? (
                <img
                  src={siteConfig.logoImageUrl}
                  alt={siteConfig.brandName}
                  className="h-9 max-w-[160px] object-contain"
                />
              ) : (
                <span className="font-[var(--font-script)] text-[32px] sm:text-[36px] leading-none tracking-tight text-white">
                  {siteConfig.brandName}
                </span>
              )}
            </button>
          </div>

          {/* Center: Search Bar + Category Select */}
          <form
            onSubmit={handleFormSubmit}
            className="hidden sm:flex flex-1 max-w-[540px] bg-white rounded-[3px] h-[38px] items-center overflow-hidden shadow-xs"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search..."
              aria-label="Search products"
              className="flex-1 h-full px-3.5 text-[13px] text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none bg-transparent min-w-0"
            />
            <div className="h-5 w-px bg-neutral-200 shrink-0" />
            <select
              value={selectedSearchCategory}
              onChange={(e) => onSearchCategoryChange(e.target.value)}
              aria-label="Filter by category"
              className="h-full px-2.5 text-[12px] text-neutral-700 bg-white focus:outline-none cursor-pointer shrink-0 max-w-[140px]"
            >
              <option value="All">All categories</option>
              <option value="Ladies Fashion">Ladies Fashion</option>
              <option value="Mens Sandal">Mens Sandal</option>
              <option value="Belt">Belt</option>
              <option value="Gift Voucher">Gift Voucher</option>
              <option value="Men Formal Shoe">Men Formal Shoe</option>
              <option value="Gents Bag">Gents Bag</option>
              <option value="Ladies Bag">Ladies Bag</option>
              <option value="Shirts">Shirts</option>
            </select>
            <button
              type="submit"
              aria-label="Search"
              className="h-full px-3.5 bg-[#111111] hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right: Unified Login / My Account + Admin Panel Shortcut + Cart */}
          <div className="flex items-center gap-4 sm:gap-5 shrink-0">
            {account?.role === 'admin' ? (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="flex items-center gap-2 text-left bg-black/25 hover:bg-black/35 px-3 py-1.5 rounded-[3px] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#F7C927] shrink-0" />
                <div className="leading-tight">
                  <div className="text-[9.5px] text-white/85 font-semibold uppercase tracking-wider whitespace-nowrap">
                    @{account.username}
                  </div>
                  <div className="text-[12px] font-bold text-white whitespace-nowrap">
                    Admin Panel
                  </div>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAccount}
                className="flex items-center gap-2 text-left hover:opacity-90 transition-opacity cursor-pointer"
              >
                <User className="w-5 h-5 sm:hidden" />
                <div className="hidden sm:block leading-tight">
                  <div className="text-[10px] text-white/80 font-medium whitespace-nowrap">
                    {account ? `Hi, ${account.name.split(' ')[0]}` : 'Login / Signup'}
                  </div>
                  <div className="text-[12.5px] font-bold text-white whitespace-nowrap">
                    My account
                  </div>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping cart"
              className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              </div>
              <span className="text-[12.5px] font-bold hidden sm:inline">Cart</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pb-2.5">
          <form
            onSubmit={handleFormSubmit}
            className="flex bg-white rounded-[3px] h-9 items-center overflow-hidden"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search footwear, bags, belts..."
              aria-label="Search products"
              className="flex-1 h-full px-3 text-[13px] text-[#1A1A1A] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-full px-3 bg-[#111111] text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* White Secondary Navigation Strip */}
      <nav
        className="hidden md:block bg-white border-b border-[#EAEAEA]"
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <div className="max-w-[1160px] mx-auto px-4 flex items-center justify-center gap-6 lg:gap-7 h-[40px] text-[11.5px] font-semibold tracking-wider uppercase text-[#222222]">
          <button
            type="button"
            onClick={() => onSelectFilter({ type: 'home' })}
            className="hover:text-[var(--brand-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            HOME
          </button>

          <button
            type="button"
            onClick={() => onSelectFilter({ type: 'flash' })}
            className="text-[var(--brand-primary)] hover:opacity-80 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            FLASH DEAL
          </button>

          {(['NEW ARRIVAL', 'MEN', 'WOMEN', 'SPORTS', 'CHILDREN'] as const).map((item) => (
            <div
              key={item}
              className="relative h-full flex items-center"
              onMouseEnter={() => setOpenDropdown(item)}
            >
              <button
                type="button"
                onClick={() => {
                  if (item === 'NEW ARRIVAL') onSelectFilter({ type: 'new' });
                  else if (item === 'MEN') onSelectFilter({ type: 'collection', value: 'Men' });
                  else if (item === 'WOMEN') onSelectFilter({ type: 'collection', value: 'Women' });
                  else onSelectFilter({ type: 'collection', value: 'Children' });
                  setOpenDropdown(null);
                }}
                className="flex items-center gap-1 hover:text-[var(--brand-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-2"
              >
                <span>{item}</span>
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              </button>

              {openDropdown === item && (
                <div className="absolute left-0 top-full w-52 bg-white border border-neutral-200 shadow-lg py-1.5 z-50">
                  {NAV_DROPDOWNS[item].map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      onClick={() => {
                        if (sub.value === 'NEW_ARRIVAL') {
                          onSelectFilter({ type: 'new' });
                        } else {
                          onSelectFilter({ type: sub.filterType, value: sub.value });
                        }
                        setOpenDropdown(null);
                      }}
                      className="w-full text-left px-4 py-2 text-[12px] font-medium normal-case tracking-normal text-[#222222] hover:bg-[#FBF7EE] hover:text-[var(--brand-primary)] transition-colors cursor-pointer"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => onSelectFilter({ type: 'category', value: 'Gift Voucher' })}
            className="hover:text-[var(--brand-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            GIFT VOUCHER
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-neutral-200 px-4 py-3 space-y-1.5 text-[13px] font-semibold uppercase tracking-wide">
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'home' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 border-b border-neutral-100"
          >
            HOME
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'flash' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 text-[var(--brand-primary)] border-b border-neutral-100"
          >
            FLASH DEAL
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'new' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 border-b border-neutral-100"
          >
            NEW ARRIVAL
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'collection', value: 'Men' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 border-b border-neutral-100"
          >
            MEN
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'collection', value: 'Women' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 border-b border-neutral-100"
          >
            WOMEN
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'collection', value: 'Children' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2 border-b border-neutral-100"
          >
            CHILDREN
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectFilter({ type: 'category', value: 'Gift Voucher' });
              setMobileMenuOpen(false);
            }}
            className="block w-full text-left py-2"
          >
            GIFT VOUCHER
          </button>
        </div>
      )}
    </header>
  );
};
