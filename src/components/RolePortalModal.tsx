import React, { useState } from 'react';
import { KeyRound, ShieldCheck, ShoppingBag, Store, X } from 'lucide-react';
import type { TranslationBundle } from '../data/i18n';
import type { AuthSession, Shop } from '../types/ring';

interface RolePortalModalProps {
  open: boolean;
  onClose: () => void;
  shops: Shop[];
  authStatus: { adminClaimed: boolean; usesEnvPasscode: boolean };
  onAuthSuccess: (session: AuthSession) => void;
  t: TranslationBundle;
  accentBgClass: string;
}

export const RolePortalModal: React.FC<RolePortalModalProps> = ({
  open,
  onClose,
  shops,
  authStatus,
  onAuthSuccess,
  t,
  accentBgClass,
}) => {
  const [portal, setPortal] = useState<'admin' | 'seller' | 'buyer'>('buyer');
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [shopId, setShopId] = useState(shops[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint = authStatus.adminClaimed ? '/api/auth/admin/login' : '/api/auth/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode, name: name || 'Pilot Admin' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Admin sign-in failed.');
      } else {
        onAuthSuccess({ token: data.token, user: data.user });
        onClose();
      }
    } catch {
      setError('Network error connecting to RING server.');
    } finally {
      setBusy(false);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: portal,
          name,
          email,
          password,
          shopId: portal === 'seller' ? shopId : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Authentication failed.');
      } else {
        onAuthSuccess({ token: data.token, user: data.user });
        onClose();
      }
    } catch {
      setError('Network error connecting to RING server.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-portal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-ring-enter"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="role-portal-title" className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.auth.portalTitle}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role login modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 3 Separate Role Portal Selectors */}
          <div role="tablist" aria-label="Choose Login Portal" className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(
              [
                { id: 'buyer', label: t.auth.buyerPortal, icon: <ShoppingBag className="w-4 h-4" /> },
                { id: 'seller', label: t.auth.sellerPortal, icon: <Store className="w-4 h-4" /> },
                { id: 'admin', label: t.auth.adminPortal, icon: <ShieldCheck className="w-4 h-4" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={portal === tab.id}
                onClick={() => {
                  setPortal(tab.id);
                  setError(null);
                }}
                className={`min-h-[42px] px-2 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  portal === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {portal === 'admin' ? (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              {!authStatus.adminClaimed ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-100 space-y-1">
                  <div className="font-semibold">{t.auth.claimAdminTitle}</div>
                  <p>{t.auth.claimAdminDesc}</p>
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Enter the pilot administrator passcode to unlock the Customize & Admin Studio and Moderation Queue.
                </p>
              )}

              {!authStatus.adminClaimed && (
                <div>
                  <label htmlFor="admin-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Admin Name
                  </label>
                  <input
                    id="admin-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Umar Tanoli"
                    className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.passcodeLabel}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={4}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className={`w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white rounded-xl transition-colors disabled:opacity-50 ${accentBgClass}`}
              >
                {busy
                  ? 'Verifying...'
                  : authStatus.adminClaimed
                  ? t.auth.loginBtn
                  : t.auth.claimBtn}
              </button>
            </form>
          ) : (
            <form onSubmit={handleUserSubmit} className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  {portal === 'seller'
                    ? 'Access your stall merit score, QR standee & customer alerts.'
                    : 'Save favorite honest shops and track your QR reviews.'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError(null);
                  }}
                  className="font-semibold text-emerald-700 dark:text-emerald-400 underline whitespace-nowrap ms-2"
                >
                  {mode === 'login' ? t.auth.registerBtn : t.auth.loginBtn}
                </button>
              </div>

              {mode === 'register' && (
                <div>
                  <label htmlFor="portal-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    id="portal-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={portal === 'seller' ? 'e.g. Haji Akram' : 'e.g. Zoya Afridi'}
                    className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              )}

              {mode === 'register' && portal === 'seller' && (
                <div>
                  <label htmlFor="seller-shop" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Claim Your Bazaar Stall
                  </label>
                  <select
                    id="seller-shop"
                    value={shopId}
                    onChange={(e) => setShopId(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    {shops.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.city} · {s.lane})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="portal-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  id="portal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="portal-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  id="portal-password"
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className={`w-full min-h-[44px] px-4 py-2.5 text-sm font-medium text-white rounded-xl transition-colors disabled:opacity-50 ${accentBgClass}`}
              >
                {busy ? 'Authenticating...' : mode === 'register' ? t.auth.registerBtn : t.auth.loginBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
