import { LogOut, Printer, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest, formatInr } from '../lib/api.ts';
import { logOutFirebase, signInWithGoogle } from '../lib/firebase.ts';
import type { AddressRecord, AuthUser, OrderRecord } from '../types.ts';

interface AccountPageProps {
  user: AuthUser | null;
  onAuthChanged: (user: AuthUser | null) => void;
  onOpenWishlist: () => void;
  onOpenAdmin: () => void;
}

export function AccountPage({
  user,
  onAuthChanged,
  onOpenWishlist,
  onOpenAdmin,
}: AccountPageProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoResetHint, setDemoResetHint] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [activeSection, setActiveSection] = useState<'orders' | 'profile' | 'addresses'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState('');
  const [accountMsg, setAccountMsg] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrRecipient, setNewAddrRecipient] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrLine1, setNewAddrLine1] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrState, setNewAddrState] = useState('');
  const [newAddrPin, setNewAddrPin] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfileName(user.fullName);
    Promise.all([
      apiRequest<{ orders: OrderRecord[] }>('/api/account/orders').catch(() => ({ orders: [] })),
      apiRequest<{ addresses: AddressRecord[] }>('/api/account/addresses').catch(() => ({
        addresses: [],
      })),
      apiRequest<{ profile?: { fullName: string; phone?: string } }>('/api/account/profile').catch(
        () => ({ profile: undefined }),
      ),
    ]).then(([ordRes, addrRes, profRes]) => {
      setOrders(ordRes.orders);
      setAddresses(addrRes.addresses);
      if (profRes.profile) {
        setProfileName(profRes.profile.fullName);
        setProfilePhone(profRes.profile.phone || '');
      }
    });
  }, [user]);

  async function handleGoogleLogin() {
    setBusy(true);
    setAuthMessage(null);
    try {
      await signInWithGoogle();
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/sync-firebase', {
        method: 'POST',
      });
      onAuthChanged(res.user);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAuthMessage(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuthChanged(res.user);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAuthMessage(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      onAuthChanged(res.user);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAuthMessage(null);
    try {
      const res = await apiRequest<{ message: string; demoResetCode?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        },
      );
      setAuthMessage(res.message);
      if (res.demoResetCode) {
        setDemoResetHint(res.demoResetCode);
      }
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAuthMessage(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, resetCode, newPassword }),
      });
      setAuthMessage(res.message);
      setAuthTab('login');
      setDemoResetHint(null);
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await Promise.all([
      apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {}),
      logOutFirebase().catch(() => {}),
    ]);
    onAuthChanged(null);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setAccountMsg(null);
    try {
      await apiRequest('/api/account/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName: profileName, phone: profilePhone }),
      });
      setAccountMsg('Profile updated successfully.');
    } catch (err) {
      setAccountMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    setAccountMsg(null);
    try {
      const res = await apiRequest<{ address: AddressRecord }>('/api/account/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label: newAddrLabel,
          recipientName: newAddrRecipient,
          phone: newAddrPhone,
          line1: newAddrLine1,
          city: newAddrCity,
          state: newAddrState,
          postalCode: newAddrPin,
          isDefault: addresses.length === 0,
        }),
      });
      setAddresses((prev) => [res.address, ...prev]);
      setNewAddrRecipient('');
      setNewAddrPhone('');
      setNewAddrLine1('');
      setNewAddrCity('');
      setNewAddrState('');
      setNewAddrPin('');
      setAccountMsg('Address saved.');
    } catch (err) {
      setAccountMsg(err instanceof Error ? err.message : 'Unable to save address.');
    }
  }

  async function handleDeleteAddress(id: number) {
    await apiRequest(`/api/account/addresses/${id}`, { method: 'DELETE' });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleCancelOrder(orderId: number) {
    try {
      await apiRequest(`/api/account/orders/${orderId}/cancel`, { method: 'POST' });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, orderStatus: 'cancelled' } : o)),
      );
    } catch (err) {
      setAccountMsg(err instanceof Error ? err.message : 'Unable to cancel order.');
    }
  }

  async function handleRequestReturn(orderId: number) {
    try {
      const res = await apiRequest<{
        returnRequest: { id: number; reason: string; resolutionType: string; status: string; refundAmountInr: number };
      }>(`/api/account/orders/${orderId}/return`, {
        method: 'POST',
        body: JSON.stringify({
          reason: 'Size or fit exchange requested by customer',
          resolutionType: 'exchange',
        }),
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, returns: [...(o.returns ?? []), res.returnRequest] } : o,
        ),
      );
      setAccountMsg('Return / exchange request submitted.');
    } catch (err) {
      setAccountMsg(err instanceof Error ? err.message : 'Unable to submit return.');
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-14">
        <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-8 space-y-6">
          <div className="text-center">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
              Customer Portal
            </p>
            <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[#292323]">
              Sign In or Create Account
            </h1>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleLogin}
            className="w-full border border-[#800020] bg-[#FFF8ED] py-3 text-sm font-medium text-[#800020] hover:bg-[#800020] hover:text-[#FFF8ED] transition-colors"
          >
            Continue with Google Account
          </button>

          <div className="flex items-center gap-3 text-xs text-[#292323]/50">
            <span className="h-px flex-1 bg-[#E8DCC8]" />
            <span>or via email</span>
            <span className="h-px flex-1 bg-[#E8DCC8]" />
          </div>

          <div className="flex border-b border-[#E8DCC8] text-xs font-medium">
            {(['login', 'register', 'forgot'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setAuthTab(t);
                  setAuthMessage(null);
                }}
                className={`flex-1 py-2.5 capitalize ${
                  authTab === t
                    ? 'border-b-2 border-[#800020] text-[#800020]'
                    : 'text-[#292323]/65'
                }`}
              >
                {t === 'forgot' ? 'Reset Password' : t}
              </button>
            ))}
          </div>

          {authTab === 'login' && (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#800020] py-3 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
              >
                Sign In
              </button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#292323]/80">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#800020] py-3 text-sm font-medium text-[#FFF8ED] hover:bg-[#5C1020]"
              >
                Create Account
              </button>
            </form>
          )}

          {authTab === 'forgot' && (
            <div className="space-y-4">
              <form onSubmit={handleForgot} className="space-y-3">
                <label className="block text-xs font-medium text-[#292323]/80">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full border border-[#800020] py-2.5 text-xs font-medium text-[#800020]"
                >
                  Generate Reset Code
                </button>
              </form>

              {demoResetHint && (
                <div className="border border-[#C5A253] bg-[#F4EBDD] p-3 text-xs">
                  Preview Reset Code: <span className="font-mono-tabular font-semibold">{demoResetHint}</span>
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-3 pt-2 border-t border-[#E8DCC8]">
                <input
                  type="text"
                  required
                  placeholder="Enter Reset Code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm font-mono-tabular"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New Password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-[#800020] py-2.5 text-xs font-medium text-[#FFF8ED]"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {authMessage && <p className="text-xs text-[#800020]">{authMessage}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-8">
      <div className="border-b border-[#E8DCC8] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#800020]">
            Welcome Back
          </p>
          <h1 className="mt-1 font-serif-display text-4xl font-semibold text-[#292323]">
            {user.fullName}
          </h1>
          <p className="mt-1 text-xs text-[#292323]/70">
            {user.email} · {user.isAdmin ? 'Administrator & Customer' : 'Registered Customer'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="bg-[#5C1020] px-4 py-2 text-xs font-medium text-[#FFF8ED]"
            >
              Open Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={onOpenWishlist}
            className="border border-[#E8DCC8] bg-[#FFFDF9] px-4 py-2 text-xs font-medium text-[#292323]"
          >
            Wishlist
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 border border-[#800020] px-4 py-2 text-xs font-medium text-[#800020]"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#E8DCC8]">
        {(
          [
            { id: 'orders', label: `Order History (${orders.length})` },
            { id: 'profile', label: 'Profile Settings' },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id)}
            className={`px-4 py-2.5 text-xs font-medium ${
              activeSection === tab.id
                ? 'border-b-2 border-[#800020] text-[#800020]'
                : 'text-[#292323]/65'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {accountMsg && <p className="text-xs text-[#1F4E3D]">{accountMsg}</p>}

      {activeSection === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="border border-[#E8DCC8] bg-[#FFFDF9] p-10 text-center text-sm text-[#292323]/70">
              No orders placed yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8DCC8] pb-3 text-xs">
                  <div>
                    <span className="font-mono-tabular font-semibold text-sm text-[#800020]">
                      {ord.orderNumber}
                    </span>
                    <span className="ml-3 text-[#292323]/65">
                      Tracking: <span className="font-mono-tabular">{ord.trackingCode}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-4 tabular-nums">
                    <span className="capitalize font-medium">Status: {ord.orderStatus}</span>
                    <span className="font-semibold text-sm">{formatInr(ord.totalInr)}</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  {ord.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.productName} ({item.size}, {item.color}) × {item.quantity}
                      </span>
                      <span className="font-mono-tabular">{formatInr(item.lineTotalInr)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(ord)}
                    className="inline-flex items-center gap-1.5 border border-[#E8DCC8] px-3 py-1.5 text-xs hover:border-[#800020]"
                  >
                    <Printer className="h-3.5 w-3.5" /> View Invoice
                  </button>
                  {['pending', 'confirmed'].includes(ord.orderStatus) && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(ord.id)}
                      className="border border-[#800020]/50 px-3 py-1.5 text-xs text-[#800020]"
                    >
                      Cancel Order
                    </button>
                  )}
                  {ord.orderStatus === 'delivered' && (!ord.returns || ord.returns.length === 0) && (
                    <button
                      type="button"
                      onClick={() => handleRequestReturn(ord.id)}
                      className="border border-[#C5A253] px-3 py-1.5 text-xs text-[#5C1020]"
                    >
                      Request Exchange / Return
                    </button>
                  )}
                  {ord.returns && ord.returns.length > 0 && (
                    <span className="text-xs text-[#5C1020] self-center">
                      Return Status: {ord.returns[0].status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeSection === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Full Name</label>
            <input
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Email</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#F4EBDD] px-3 py-2.5 text-sm text-[#292323]/60"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#292323]/80">Phone Number</label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="mt-1 w-full border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
          >
            Save Profile
          </button>
        </form>
      )}

      {activeSection === 'addresses' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between border border-[#E8DCC8] bg-[#FFFDF9] p-5"
              >
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-sm text-[#292323]">
                    {addr.label} · {addr.recipientName}
                  </p>
                  <p className="text-[#292323]/75">{addr.line1}</p>
                  <p className="text-[#292323]/75">
                    {addr.city}, {addr.state} - {addr.postalCode}
                  </p>
                  <p className="text-[#292323]/75">Phone: {addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="text-[#292323]/55 hover:text-[#800020]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-6 border border-[#E8DCC8] bg-[#FFFDF9] p-6 space-y-4"
          >
            <h3 className="font-serif-display text-xl font-semibold text-[#292323]">
              Add New Address
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Label (Home / Office)"
                value={newAddrLabel}
                onChange={(e) => setNewAddrLabel(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Recipient Name"
                value={newAddrRecipient}
                onChange={(e) => setNewAddrRecipient(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone"
                value={newAddrPhone}
                onChange={(e) => setNewAddrPhone(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="PIN Code"
                value={newAddrPin}
                onChange={(e) => setNewAddrPin(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Street Address Line 1"
                value={newAddrLine1}
                onChange={(e) => setNewAddrLine1(e.target.value)}
                className="sm:col-span-2 border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={newAddrState}
                onChange={(e) => setNewAddrState(e.target.value)}
                className="border border-[#E8DCC8] bg-[#FFF8ED] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-[#800020] px-5 py-2.5 text-xs font-medium text-[#FFF8ED]"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border border-[#C5A253] max-w-xl w-full p-8 space-y-5">
            <div className="flex justify-between items-start border-b border-[#E8DCC8] pb-4">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#800020]">
                  YOUNIQUE VASTRA Tax Invoice
                </h3>
                <p className="text-xs font-mono-tabular text-[#292323]/70">
                  Order: {invoiceOrder.orderNumber} · {new Date(invoiceOrder.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="text-xs text-[#800020] underline"
              >
                Close
              </button>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-semibold">Billed To: {invoiceOrder.customerName}</p>
              <p>{invoiceOrder.customerEmail} · {invoiceOrder.customerPhone}</p>
            </div>
            <div className="space-y-2 border-y border-[#E8DCC8] py-3 text-xs">
              {invoiceOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.productName} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-mono-tabular">{formatInr(item.lineTotalInr)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-xs tabular-nums text-right">
              <p>Subtotal: {formatInr(invoiceOrder.subtotalInr)}</p>
              <p>Discount: -{formatInr(invoiceOrder.discountInr)}</p>
              <p>Shipping: {formatInr(invoiceOrder.shippingInr)}</p>
              <p className="text-sm font-semibold text-[#800020]">
                Total: {formatInr(invoiceOrder.totalInr)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full bg-[#800020] py-2.5 text-xs font-medium text-[#FFF8ED]"
            >
              Print Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
