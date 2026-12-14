import React, { useState } from 'react';
import { Headphones, Package, RefreshCw, ShieldCheck } from 'lucide-react';
import { SiteConfig } from '../types/store';

interface FooterAndTrustProps {
  siteConfig: SiteConfig;
  onSelectFilter: (filter: { type: 'category' | 'home'; value?: string }) => void;
  onOpenStoreLocator: () => void;
  onOpenRewards: () => void;
  onOpenSupport: () => void;
}

const TRUST_ICONS = [Package, RefreshCw, Headphones, ShieldCheck];

const PAYMENT_COLORS: Record<string, string> = {
  bKash: 'bg-[#E2136E] text-white',
  VISA: 'bg-[#1A1F71] text-white',
  Mastercard: 'bg-[#EB001B] text-white',
  AMEX: 'bg-[#006FCF] text-white',
  Nagad: 'bg-[#F7941D] text-white',
  'DBBL Nexus': 'bg-[#004A8F] text-white',
  Rocket: 'bg-[#8C3494] text-white',
  Upay: 'bg-[#FFD200] text-[#1A1A1A]',
};

export const FooterAndTrust: React.FC<FooterAndTrustProps> = ({
  siteConfig,
  onSelectFilter,
  onOpenStoreLocator,
  onOpenRewards,
  onOpenSupport,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  const handleLinkClick = (label: string) => {
    const lower = label.toLowerCase();
    if (lower.includes('store')) onOpenStoreLocator();
    else if (lower.includes('voucher')) onSelectFilter({ type: 'category', value: 'Gift Voucher' });
    else if (lower.includes('reward')) onOpenRewards();
    else if (lower.includes('about') || lower.includes('blog')) onSelectFilter({ type: 'home' });
    else onOpenSupport();
  };

  return (
    <footer>
      {/* Newsletter Strip */}
      <div className="bg-[#E6E6E6] border-t border-[#DCDCDC]">
        <div className="max-w-[1160px] mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[13px] text-[#333333] text-center md:text-left">
            {siteConfig.newsletterText}
          </p>

          {subscribed ? (
            <div className="text-[12.5px] font-semibold text-[#15803D] bg-white px-4 py-2 border border-[#BBF7D0]">
              Thank you for subscribing to {siteConfig.brandName} updates &amp; flash deals.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full md:w-auto max-w-[420px]">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your Email"
                aria-label="Email address for newsletter"
                className="flex-1 bg-white px-3.5 py-2 text-[12.5px] text-[#1A1A1A] placeholder:text-neutral-400 border border-neutral-300 focus:outline-none focus:border-[var(--brand-primary)]"
              />
              <button
                type="submit"
                className="bg-[var(--brand-primary)] hover:brightness-90 text-white text-[12px] font-bold px-5 py-2 transition-all cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* 4-Column Trust & Service Strip */}
      <div className="bg-white border-b border-neutral-100">
        <div className="max-w-[1160px] mx-auto px-4 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {siteConfig.trustFeatures.map((feat, idx) => {
            const Icon = TRUST_ICONS[idx % TRUST_ICONS.length];
            return (
              <div key={feat.id} className="flex items-start gap-3">
                <Icon className="w-6 h-6 text-[#333333] shrink-0 mt-0.5" strokeWidth={1.6} />
                <div>
                  <h3 className="text-[12.5px] font-bold text-[#1A1A1A]">{feat.title}</h3>
                  <p className="text-[10px] italic font-medium tracking-wide text-neutral-500 uppercase mt-0.5">
                    {feat.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Safe Payment Logos Strip */}
      <div className="bg-white py-5">
        <div className="max-w-[1160px] mx-auto px-4 text-center">
          <p className="text-[11px] font-bold text-[#222222] mb-3">{siteConfig.paymentLabel}</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {siteConfig.paymentMethods.map((name) => (
              <span
                key={name}
                className={`inline-flex items-center justify-center px-3 py-1 rounded-[3px] text-[10.5px] font-extrabold tracking-wide shadow-2xs ${
                  PAYMENT_COLORS[name] || 'bg-neutral-800 text-white'
                }`}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Brand Footer */}
      <div className="bg-[var(--brand-primary)] text-white">
        <div className="max-w-[1160px] mx-auto px-4 pt-10 pb-7">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-[11.5px]">
            {siteConfig.footerColumns.map((col) => (
              <div key={col.id}>
                <h4 className="text-[11px] font-bold tracking-wider uppercase mb-3 text-white">
                  {col.heading}
                </h4>
                <ul className="space-y-1.5 text-white/90">
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(label)}
                        className="hover:underline cursor-pointer text-left"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h4 className="text-[11px] font-bold tracking-wider uppercase mb-3 text-white">
                {siteConfig.supportInfo.heading}
              </h4>
              <div className="space-y-1.5 text-white/90 leading-relaxed">
                <p>{siteConfig.supportInfo.hotline}</p>
                <p>{siteConfig.supportInfo.hours}</p>
                <p>{siteConfig.supportInfo.email}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/85">
            <span>{siteConfig.copyrightText}</span>
            <div className="flex items-center gap-2">
              <span className="mr-1">Follow Us</span>
              {['f', 'ig', 'yt', 'in', 'tt', 'p'].map((soc) => (
                <a
                  key={soc}
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-label={`Follow ${siteConfig.brandName} on ${soc}`}
                  className="w-6 h-6 rounded-full bg-white/15 hover:bg-white hover:text-[var(--brand-primary)] flex items-center justify-center text-[10px] font-bold uppercase transition-colors"
                >
                  {soc}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
