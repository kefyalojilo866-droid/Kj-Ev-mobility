import React, { useState, useEffect } from 'react';
import {
  Zap,
  Car,
  Wallet,
  Users,
  User,
  ShieldCheck,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  CheckCircle2,
  Clock,
  XCircle,
  LogOut,
  BatteryCharging,
  Sparkles,
  ChevronRight,
  Phone,
  Lock,
  Building2,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

interface EvPackage {
  id: string;
  name: string;
  category: 'Compact EV' | 'SUV Fleet' | 'Luxury EV' | 'Commercial';
  price: number;
  dailyIncome: number;
  durationDays: number;
  rangeKm: string;
  battery: string;
  image: string;
}

interface TransactionRecord {
  id: string;
  type: 'Deposit' | 'Withdraw' | 'Daily Yield';
  amount: number;
  method: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  date: string;
}

const EV_CATALOG: EvPackage[] = [
  {
    id: 'ev-1',
    name: 'BYD Seagull Urban',
    category: 'Compact EV',
    price: 2500,
    dailyIncome: 145,
    durationDays: 30,
    rangeKm: '405 km',
    battery: '38.8 kWh Blade',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ev-2',
    name: 'Toyota bZ4X Addis Edition',
    category: 'SUV Fleet',
    price: 6000,
    dailyIncome: 370,
    durationDays: 30,
    rangeKm: '500 km',
    battery: '71.4 kWh Li-Ion',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ev-3',
    name: 'Volkswagen ID.4 Crozz',
    category: 'SUV Fleet',
    price: 12000,
    dailyIncome: 780,
    durationDays: 30,
    rangeKm: '550 km',
    battery: '84.8 kWh',
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ev-4',
    name: 'BYD Tang Flagship EV',
    category: 'Luxury EV',
    price: 25000,
    dailyIncome: 1720,
    durationDays: 30,
    rangeKm: '635 km',
    battery: '108.8 kWh Blade',
    image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ev-5',
    name: 'Foton eAumark Cargo Van',
    category: 'Commercial',
    price: 45000,
    dailyIncome: 3250,
    durationDays: 30,
    rangeKm: '420 km',
    battery: '81.14 kWh CATL',
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80',
  },
];

const CATEGORIES = ['All', 'Compact EV', 'SUV Fleet', 'Luxury EV', 'Commercial'];
    export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [inviteInput, setInviteInput] = useState<string>('');

  const [activeTab, setActiveTab] = useState<'home' | 'fleet' | 'wallet' | 'team' | 'profile'>('home');
  const [selectedCatalogFilter, setSelectedCatalogFilter] = useState<string>('All');
  const [balance, setBalance] = useState<number>(3450);
  const [totalEarnings, setTotalEarnings] = useState<number>(1280);
  const [activeFleetIds, setActiveFleetIds] = useState<string[]>(['ev-1']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [depositAmount, setDepositAmount] = useState<string>('2500');
  const [depositMethod, setDepositMethod] = useState<'Telebirr' | 'CBE' | 'Awash Bank'>('Telebirr');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [walletActionTab, setWalletActionTab] = useState<'deposit' | 'withdraw'>('deposit');

  const [transactions, setTransactions] = useState<TransactionRecord[]>([
    {
      id: 'TX-9021',
      type: 'Deposit',
      amount: 2500,
      method: 'Telebirr',
      status: 'Approved',
      date: '2026-12-06 14:20',
    },
    {
      id: 'TX-9045',
      type: 'Daily Yield',
      amount: 145,
      method: 'BYD Seagull Urban',
      status: 'Approved',
      date: '2026-12-07 09:00',
    },
    {
      id: 'TX-9088',
      type: 'Withdraw',
      amount: 1200,
      method: 'CBE Transfer',
      status: 'Pending',
      date: '2026-12-08 08:15',
    },
  ]);

  const userPhone = phoneInput || '+251 911 24 8890';
  const userReferralCode = 'KJEV8842';

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleCopy = (text: string, key: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    showToast(label + ' copied: ' + text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim() || !passwordInput.trim()) {
      showToast('Please enter phone number and password');
      return;
    }
    if (supabase) {
      try {
        const emailAlias = phoneInput.replace(/\D/g, '') + '@kjev.et';
        if (authMode === 'register') {
          await supabase.auth.signUp({ email: emailAlias, password: passwordInput });
        } else {
          await supabase.auth.signInWithPassword({ email: emailAlias, password: passwordInput });
        }
      } catch {
        // Fallback to local session if Supabase credentials are still being configured
      }
    }
    setIsAuthenticated(true);
    showToast(authMode === 'login' ? 'Welcome back to KJ EV Mobility!' : 'Account created successfully!');
  };

  const handleLeaseEv = (item: EvPackage) => {
    if (balance < item.price) {
      showToast('Insufficient ETB balance. Please top up your wallet.');
      setActiveTab('wallet');
      setWalletActionTab('deposit');
      return;
    }
    setBalance((prev) => prev - item.price);
    setActiveFleetIds((prev) => [...prev, item.id]);
    setTransactions((prev) => [
      {
        id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
        type: 'Daily Yield',
        amount: item.price,
        method: 'Activated: ' + item.name,
        status: 'Approved',
        date: 'Just now',
      },
      ...prev,
    ]);
    showToast('Successfully activated ' + item.name + '!');
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(depositAmount);
    if (!amt || amt < 500) {
      showToast('Minimum deposit is 500 ETB');
      return;
    }
    const newTx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Deposit',
      amount: amt,
      method: depositMethod,
      status: 'Pending',
      date: 'Just now',
    };
    setTransactions((prev) => [newTx, ...prev]);
    showToast('Deposit request of ' + amt.toLocaleString() + ' ETB submitted!');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(withdrawAmount);
    if (!amt || amt < 300) {
      showToast('Minimum withdrawal is 300 ETB');
      return;
    }
    if (amt > balance) {
      showToast('Amount exceeds available wallet balance');
      return;
    }
    setBalance((prev) => prev - amt);
    const newTx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Withdraw',
      amount: amt,
      method: 'Telebirr / CBE',
      status: 'Pending',
      date: 'Just now',
    };
    setTransactions((prev) => [newTx, ...prev]);
    setWithdrawAmount('');
    showToast('Withdrawal of ' + amt.toLocaleString() + ' ETB queued for payout');
  };

  const filteredCatalog =
    selectedCatalogFilter === 'All'
      ? EV_CATALOG
      : EV_CATALOG.filter((ev) => ev.category === selectedCatalogFilter);
      if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-white flex flex-col justify-between p-6 max-w-md mx-auto">
        {toastMessage && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#D4AF37] text-[#0B192C] px-4 py-2 rounded-full text-xs font-extrabold shadow-lg">
            {toastMessage}
          </div>
        )}

        <div className="pt-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold mb-4">
            <Zap className="w-3.5 h-3.5" />
            <span>Ethiopia Green Fleet Network</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">
            KJ EV <span className="text-[#D4AF37]">Mobility</span>
          </h1>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Clean electric vehicle leasing, smart charging hubs, and daily mobility returns across Addis Ababa.
          </p>
        </div>

        <form
          onSubmit={handleAuthSubmit}
          className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl space-y-4 my-6"
        >
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className={
                'flex-1 py-2 rounded-lg text-xs font-extrabold transition ' +
                (authMode === 'login' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
              }
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className={
                'flex-1 py-2 rounded-lg text-xs font-extrabold transition ' +
                (authMode === 'register' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
              }
            >
              Create Account
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number (ET)</label>
            <div className="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
              <Phone className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="tel"
                placeholder="+251 911 00 0000"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="bg-transparent text-sm w-full outline-none font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
            <div className="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
              <Lock className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="password"
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="bg-transparent text-sm w-full outline-none font-semibold"
              />
            </div>
          </div>

          {authMode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Invitation Code (Optional)</label>
              <input
                type="text"
                placeholder="e.g. KJEV8842"
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 text-sm outline-none font-semibold"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#0B192C] text-[#D4AF37] font-extrabold text-sm shadow-md active:scale-[0.99] transition"
          >
            {authMode === 'login' ? 'Access Dashboard' : 'Register & Claim Starter Bonus'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAuthenticated(true);
              showToast('Entered Demo Mode');
            }}
            className="w-full py-2 text-xs font-bold text-slate-500 hover:text-[#0B192C]"
          >
            Continue with Instant Demo Account →
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-400 pb-2">
          Powered by KJ EV Mobility Ethiopia • Telebirr & CBE Verified
        </div>
      </div>
    );
        }
      return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-24 max-w-md mx-auto relative shadow-xl">
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[#0B192C] text-[#D4AF37] border border-[#D4AF37]/40 px-4 py-2 rounded-full text-xs font-extrabold shadow-xl">
          {toastMessage}
        </div>
      )}

      {/* Top Header */}
      <header className="bg-[#0B192C] text-white px-5 pt-6 pb-8 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#D4AF37] text-[#0B192C] flex items-center justify-center font-black">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight">KJ EV Mobility</h1>
              <p className="text-[11px] text-slate-300">{userPhone}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Fleet
          </span>
        </div>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[#13294B] to-[#091322] border border-[#D4AF37]/30 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-300 font-bold">Available Balance</p>
              <p className="text-2xl font-black text-[#D4AF37] mt-0.5">
                {balance.toLocaleString()} <span className="text-xs font-bold text-white">ETB</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-300 font-bold">Total Yield</p>
              <p className="text-sm font-extrabold text-emerald-400">+{totalEarnings.toLocaleString()} ETB</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('wallet');
                setWalletActionTab('deposit');
              }}
              className="py-2 rounded-xl bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <ArrowDownLeft className="w-4 h-4" />
              Deposit ETB
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('wallet');
                setWalletActionTab('withdraw');
              }}
              className="py-2 rounded-xl bg-white/10 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 border border-white/15"
            >
              <ArrowUpRight className="w-4 h-4" />
              Withdraw
            </button>
          </div>
        </div>
      </header>

      {/* Main Tab Views */}
      <main className="px-4 pt-5 space-y-5">
        {activeTab === 'home' && (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <BatteryCharging className="w-4 h-4 text-emerald-600 mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">Active EVs</p>
                <p className="text-sm font-black text-slate-900">{activeFleetIds.length} Units</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <TrendingUp className="w-4 h-4 text-[#D4AF37] mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">Daily Rate</p>
                <p className="text-sm font-black text-slate-900">5.8% – 7.2%</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <Sparkles className="w-4 h-4 text-sky-600 mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">Hub Status</p>
                <p className="text-sm font-black text-emerald-600">Online</p>
              </div>
            </div>

            {/* Catalog Filter Bar */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-sm font-black text-[#0B192C]">EV Fleet Leasing Catalog</h2>
                <span className="text-[11px] font-bold text-slate-500">{filteredCatalog.length} models</span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {CATEGORIES.map((catName) => (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => setSelectedCatalogFilter(catName)}
                    className={
                      'px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ' +
                      (selectedCatalogFilter === catName
                        ? 'bg-[#0B192C] text-[#D4AF37]'
                        : 'bg-white text-slate-600 border border-slate-200')
                    }
                  >
                    {catName}
                  </button>
                ))}
              </div>
            </div>

            {/* EV Cards */}
            <div className="space-y-3.5">
              {filteredCatalog.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm"
                >
                  <div className="relative h-36 bg-slate-200">
                    <img src={ev.image} alt={ev.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#0B192C]/90 text-[#D4AF37] text-[10px] font-extrabold">
                      {ev.category}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-extrabold">
                      {ev.rangeKm} • {ev.battery}
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-black text-slate-900">{ev.name}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Contract Cycle: {ev.durationDays} Days
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-[#0B192C]">
                          {ev.price.toLocaleString()} ETB
                        </p>
                        <p className="text-[11px] font-extrabold text-emerald-600">
                          +{ev.dailyIncome} ETB / day
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLeaseEv(ev)}
                      className="mt-3.5 w-full py-2.5 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
                    >
                      <Car className="w-4 h-4" />
                      Activate EV Lease
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'fleet' && (
          <div className="space-y-3">
            <h2 className="text-sm font-black text-[#0B192C]">My Active Electric Fleet</h2>
            {activeFleetIds.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-slate-200">
                <p className="text-xs text-slate-500">No active vehicles yet.</p>
              </div>
            ) : (
              activeFleetIds.map((id, index) => {
                const ev = EV_CATALOG.find((item) => item.id === id) || EV_CATALOG[0];
                return (
                  <div
                    key={id + '-' + index}
                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between"
                  >
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold mb-1">
                        Charging & Earning
                      </span>
                      <h3 className="text-sm font-black text-slate-900">{ev.name}</h3>
                      <p className="text-xs text-slate-500">Daily Yield: +{ev.dailyIncome} ETB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBalance((prev) => prev + ev.dailyIncome);
                        setTotalEarnings((prev) => prev + ev.dailyIncome);
                        showToast('Collected +' + ev.dailyIncome + ' ETB yield!');
                      }}
                      className="px-3 py-2 rounded-xl bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold"
                    >
                      Claim Yield
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
                      {activeTab === 'wallet' && (
          <div className="space-y-4">
            <div className="bg-white p-1 rounded-xl border border-slate-200 flex">
              <button
                type="button"
                onClick={() => setWalletActionTab('deposit')}
                className={
                  'flex-1 py-2 rounded-lg text-xs font-extrabold ' +
                  (walletActionTab === 'deposit' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
                }
              >
                Deposit Funds
              </button>
              <button
                type="button"
                onClick={() => setWalletActionTab('withdraw')}
                className={
                  'flex-1 py-2 rounded-lg text-xs font-extrabold ' +
                  (walletActionTab === 'withdraw' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
                }
              >
                Withdraw Funds
              </button>
            </div>

            {walletActionTab === 'deposit' ? (
              <form
                onSubmit={handleDepositSubmit}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3"
              >
                <h3 className="text-sm font-black text-[#0B192C]">Top Up Wallet (ETB)</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['Telebirr', 'CBE', 'Awash Bank'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setDepositMethod(method)}
                      className={
                        'py-2 px-2 rounded-xl text-[11px] font-extrabold border ' +
                        (depositMethod === method
                          ? 'bg-[#0B192C] text-[#D4AF37] border-[#0B192C]'
                          : 'bg-slate-50 text-slate-700 border-slate-200')
                      }
                    >
                      {method}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-extrabold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold"
                >
                  Confirm {depositMethod} Deposit
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleWithdrawSubmit}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3"
              >
                <h3 className="text-sm font-black text-[#0B192C]">Withdraw Earnings</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Amount to Withdraw (Min 300 ETB)
                  </label>
                  <input
                    type="number"
                    placeholder="Enter ETB amount"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-extrabold"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold"
                >
                  Submit Withdrawal Request
                </button>
              </form>
            )}

            {/* Transaction History */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-black text-[#0B192C]">Recent Transactions</h3>
              {transactions.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white rounded-2xl p-3.5 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-black text-slate-900">
                      {rec.type} • {rec.amount.toLocaleString()} ETB
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rec.method} • {rec.date}
                    </p>
                  </div>
                  <span
                    className={
                      'px-2.5 py-1 rounded-full text-[11px] font-extrabold ' +
                      (rec.status === 'Approved'
                        ? 'bg-emerald-100 text-[#059669]'
                        : rec.status === 'Pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-700')
                    }
                  >
                    {rec.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="space-y-4">
            <div className="bg-[#0B192C] text-white rounded-2xl p-5 space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] text-[11px] font-extrabold">
                Partner Referral Program
              </span>
              <h2 className="text-lg font-black">Invite Partners & Earn 10% Fleet Bonus</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Share your official KJ EV Mobility partner code with friends in Ethiopia and earn instant commissions.
              </p>

              <div className="bg-white/10 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-300 uppercase">Your Partner Code</p>
                  <p className="text-base font-black text-[#D4AF37]">{userReferralCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(userReferralCode, 'code', 'Partner Code')}
                  className="px-3 py-1.5 rounded-lg bg-white text-[#0B192C] text-xs font-extrabold flex items-center gap-1"
                >
                  {copiedKey === 'code' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </button>
              </div>

              <button
                type="button"
                onClick={() => showToast('Group Code: ' + userReferralCode)}
                className="w-full py-2.5 rounded-xl bg-[#FBBF24] text-[#0B192C] text-xs font-extrabold flex items-center justify-center gap-1"
              >
                Share Partner Group Code
              </button>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0B192C] text-[#D4AF37] flex items-center justify-center font-black">
                  KJ
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900">{userPhone}</p>
                  <p className="text-xs text-slate-500">ID: {userReferralCode}</p>
                </div>
              </div>
              <Building2 className="w-5 h-5 text-slate-400" />
            </div>

            <div className="bg-white rounded-2xl divide-y divide-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => showToast('Addis Ababa Bole EV Hub Support: @KJEVSupport')}
                className="w-full p-4 flex items-center justify-between text-xs font-bold text-slate-700"
              >
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0B192C]" />
                  24/7 Charging & Fleet Support
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAuthenticated(false);
                  showToast('Signed out safely');
                }}
                className="w-full p-4 flex items-center justify-between text-xs font-extrabold text-rose-600"
              >
                <span className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </span>
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-200 px-3 py-2 flex justify-around items-center z-40">
        {[
          { id: 'home', label: 'Market', icon: Zap },
          { id: 'fleet', label: 'My EVs', icon: Car },
          { id: 'wallet', label: 'Wallet', icon: Wallet },
          { id: 'team', label: 'Team', icon: Users },
          { id: 'profile', label: 'Account', icon: User },
        ].map((nav) => {
          const IconComponent = nav.icon;
          const isActive = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id as typeof activeTab)}
              className={
                'flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition ' +
                (isActive ? 'text-[#0B192C] font-black' : 'text-slate-400 font-semibold')
              }
            >
              <IconComponent className={'w-5 h-5 ' + (isActive ? 'text-[#D4AF37]' : '')} />
              <span className="text-[10px]">{nav.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
            }
            
