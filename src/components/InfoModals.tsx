import React, { useState } from 'react';
import { Gift, KeyRound, MapPin, Phone, ShieldCheck, User, X } from 'lucide-react';
import { CustomerAccount, Order, SiteConfig } from '../types/store';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: CustomerAccount | null;
  orders: Order[];
  adminConfigured: boolean;
  onAuthSuccess: (token: string, user: CustomerAccount) => void;
  onSignOut: () => void;
  onOpenAdminPanel: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  account,
  orders,
  adminConfigured,
  onAuthSuccess,
  onSignOut,
  onOpenAdminPanel,
}) => {
  const [tab, setTab] = useState<'login' | 'signup' | 'claim-admin'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Signup fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Claim admin fields
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPass, setAdminPass] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setIdentifier('');
      setPassword('');
      onClose();
      if (data.user?.role === 'admin') {
        onOpenAdminPanel();
      }
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Signup failed');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setPassword('');
      onClose();
    } catch {
      setError('Network error while creating account.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/claim-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminUser.trim(),
          password: adminPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to setup admin account');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setAdminPass('');
      onClose();
      onOpenAdminPanel();
    } catch {
      setError('Network error while setting up admin account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Account & Login"
    >
      <div
        className="bg-white w-full max-w-[460px] max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account modal"
          className="absolute top-3.5 right-3.5 p-1 text-neutral-500 hover:text-[var(--brand-primary)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!account ? (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <User className="w-5 h-5 text-[var(--brand-primary)]" />
              <h2 className="text-[18px] font-extrabold uppercase tracking-wide">
                {tab === 'login' && 'Sign In'}
                {tab === 'signup' && 'Create Customer Account'}
                {tab === 'claim-admin' && 'Setup Store Admin'}
              </h2>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex border-b border-neutral-200 mb-4 text-[12px] font-bold uppercase tracking-wider">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError('');
                }}
                className={`pb-2.5 px-4 border-b-2 transition-colors cursor-pointer ${
                  tab === 'login'
                    ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                    : 'border-transparent text-neutral-500 hover:text-[#1A1A1A]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setError('');
                }}
                className={`pb-2.5 px-4 border-b-2 transition-colors cursor-pointer ${
                  tab === 'signup'
                    ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                    : 'border-transparent text-neutral-500 hover:text-[#1A1A1A]'
                }`}
              >
                Sign Up
              </button>
              {!adminConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    setTab('claim-admin');
                    setError('');
                  }}
                  className={`pb-2.5 px-3 border-b-2 transition-colors cursor-pointer ml-auto flex items-center gap-1 ${
                    tab === 'claim-admin'
                      ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                      : 'border-transparent text-neutral-500 hover:text-[#1A1A1A]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Setup</span>
                </button>
              )}
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-[12px] px-3 py-2">
                {error}
              </div>
            )}

            {tab === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <p className="text-[12px] text-neutral-500">
                  Customers can sign in with email or username. Store admins enter their admin
                  username and password here to open the Admin Panel.
                </p>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Username or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="username or you@example.com"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[var(--brand-primary)] hover:brightness-90 disabled:opacity-60 text-white text-[12px] font-bold uppercase tracking-wider py-2.5 cursor-pointer"
                >
                  {loading ? 'Signing In...' : 'Login to Account'}
                </button>

                {!adminConfigured && (
                  <div className="pt-2 border-t border-neutral-100 text-[11.5px] text-neutral-600 flex items-center justify-between">
                    <span>First time setting up this store?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('claim-admin');
                        setError('');
                      }}
                      className="font-bold text-[var(--brand-primary)] hover:underline cursor-pointer"
                    >
                      Claim Admin Access
                    </button>
                  </div>
                )}
              </form>
            )}

            {tab === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Nusrat Jahan"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Username</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="nusrat24"
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Mobile</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[var(--brand-primary)] hover:brightness-90 disabled:opacity-60 text-white text-[12px] font-bold uppercase tracking-wider py-2.5 cursor-pointer"
                >
                  {loading ? 'Creating Account...' : 'Sign Up & Get 100 Points'}
                </button>
              </form>
            )}

            {tab === 'claim-admin' && !adminConfigured && (
              <form onSubmit={handleClaimAdmin} className="space-y-3.5">
                <div className="bg-[#FBF7EE] border border-[#EFE9DB] p-3 text-[12px] text-neutral-700 leading-relaxed">
                  <strong className="text-[#1A1A1A]">First-Run Admin Setup:</strong> Choose your
                  store administrator username and password. Once claimed, use this same Login
                  dialog anytime to access the Admin Panel.
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Admin Username *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    placeholder="admin"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase mb-1">
                    Admin Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="Choose a strong password"
                    className="w-full border border-neutral-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#111111] hover:bg-black disabled:opacity-60 text-white text-[12px] font-bold uppercase tracking-wider py-2.5 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? 'Saving...' : 'Claim Admin Account & Open Panel'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <div>
                <h2 className="text-[17px] font-extrabold text-[#1A1A1A]">{account.name}</h2>
                <p className="text-[12px] text-neutral-500">
                  @{account.username} · {account.email}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="text-[11px] font-bold text-[var(--brand-primary)] hover:underline cursor-pointer"
              >
                Sign out
              </button>
            </div>

            {account.role === 'admin' ? (
              <div className="space-y-3">
                <div className="bg-[#FBF7EE] border border-[#EFE9DB] p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-neutral-500">Role</div>
                    <div className="text-[15px] font-extrabold text-[#1A1A1A]">
                      Store Administrator
                    </div>
                  </div>
                  <ShieldCheck className="w-7 h-7 text-[var(--brand-primary)]" />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminPanel();
                  }}
                  className="w-full bg-[var(--brand-primary)] hover:brightness-90 text-white text-[12px] font-bold uppercase tracking-wider py-2.5 cursor-pointer"
                >
                  Open Admin Panel
                </button>
              </div>
            ) : (
              <>
                <div className="bg-[#FBF7EE] border border-[#EFE9DB] p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Reward Balance
                    </span>
                    <div className="text-[20px] font-black text-[var(--brand-primary)] tabular-nums">
                      {account.rewardPoints} Points
                    </div>
                  </div>
                  <Gift className="w-7 h-7 text-[var(--brand-primary)]" />
                </div>

                <div>
                  <h3 className="text-[12px] font-extrabold uppercase tracking-wider mb-2.5">
                    Recent Orders ({orders.length})
                  </h3>
                  {orders.length === 0 ? (
                    <p className="text-[12.5px] text-neutral-500 py-4 text-center border border-dashed border-neutral-200">
                      You have not placed any orders yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="border border-neutral-200 p-3 text-[12px] flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-[#1A1A1A]">Order #{order.id}</div>
                            <div className="text-[11px] text-neutral-500">
                              {order.items.length} item(s) · {order.status}
                            </div>
                          </div>
                          <span className="font-black text-[var(--brand-primary)] tabular-nums">
                            Tk {order.total.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface UtilityModalProps {
  mode: 'rewards' | 'stores' | 'support' | null;
  siteConfig: SiteConfig;
  onClose: () => void;
}

export const UtilityModal: React.FC<UtilityModalProps> = ({ mode, siteConfig, onClose }) => {
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white w-full max-w-[460px] p-6 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 p-1 text-neutral-500 hover:text-[var(--brand-primary)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {mode === 'rewards' && (
          <div>
            <div className="flex items-center gap-2 text-[var(--brand-primary)] mb-2">
              <Gift className="w-5 h-5" />
              <h2 className="text-[17px] font-extrabold uppercase">
                {siteConfig.brandName} Rewards
              </h2>
            </div>
            <p className="text-[13px] text-neutral-600 leading-relaxed mb-4">
              Earn <strong>1 Reward Point for every Tk 100</strong> spent online or at any{' '}
              {siteConfig.brandName} showroom. Redeem points for instant checkout discounts.
            </p>
            <div className="border border-neutral-200 divide-y divide-neutral-100 text-[12.5px]">
              <div className="p-3 flex justify-between">
                <span>100 Points</span>
                <strong className="text-[var(--brand-primary)]">Tk 100 Off</strong>
              </div>
              <div className="p-3 flex justify-between">
                <span>250 Points</span>
                <strong className="text-[var(--brand-primary)]">Tk 300 Off</strong>
              </div>
              <div className="p-3 flex justify-between">
                <span>500 Points</span>
                <strong className="text-[var(--brand-primary)]">Tk 700 Off + Free Delivery</strong>
              </div>
            </div>
          </div>
        )}

        {mode === 'stores' && (
          <div>
            <div className="flex items-center gap-2 text-[var(--brand-primary)] mb-2">
              <MapPin className="w-5 h-5" />
              <h2 className="text-[17px] font-extrabold uppercase">
                {siteConfig.brandName} Showrooms
              </h2>
            </div>
            <p className="text-[12.5px] text-neutral-500 mb-4">
              Visit our flagship outlets across Bangladesh (Open daily 10 AM – 9 PM).
            </p>
            <div className="space-y-3 text-[12.5px]">
              <div className="border border-neutral-200 p-3">
                <div className="font-bold text-[#1A1A1A]">Jamuna Future Park Flagship</div>
                <div className="text-neutral-600">Level 2, Zone B, Kuril, Dhaka</div>
              </div>
              <div className="border border-neutral-200 p-3">
                <div className="font-bold text-[#1A1A1A]">Bashundhara City Outlet</div>
                <div className="text-neutral-600">Level 4, Block C, Panthapath, Dhaka</div>
              </div>
              <div className="border border-neutral-200 p-3">
                <div className="font-bold text-[#1A1A1A]">Chattogram GEC Flagship</div>
                <div className="text-neutral-600">Sanmar Ocean City, Level 3, Chattogram</div>
              </div>
            </div>
          </div>
        )}

        {mode === 'support' && (
          <div>
            <div className="flex items-center gap-2 text-[var(--brand-primary)] mb-2">
              <Phone className="w-5 h-5" />
              <h2 className="text-[17px] font-extrabold uppercase">
                {siteConfig.supportInfo.heading}
              </h2>
            </div>
            <p className="text-[13px] text-neutral-600 mb-4">
              Need help with sizing, delivery, or an easy exchange? Reach our support desk directly.
            </p>
            <div className="bg-[#FBF7EE] border border-[#EFE9DB] p-4 space-y-2 text-[13px]">
              <div>{siteConfig.supportInfo.hotline}</div>
              <div>{siteConfig.supportInfo.hours}</div>
              <div>{siteConfig.supportInfo.email}</div>
              <div className="pt-2 text-[11.5px] text-neutral-600 border-t border-[#EFE9DB]">
                Free Nationwide Delivery on orders Tk{' '}
                {siteConfig.freeDeliveryThreshold.toLocaleString()}+. 7-day easy exchange at any{' '}
                {siteConfig.brandName} showroom.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
