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
  Send,
  Calendar,
} from 'lucide-react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const TELEGRAM_SUPPORT_URL = 'https://t.me/Ev_invest_Support';
const TELEGRAM_SUPPORT_HANDLE = '@Ev_invest_Support';

function getSafeSupabaseClient(): SupabaseClient | null {
  try {
    const rawUrl = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
    const rawKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
    if (!rawUrl.startsWith('https://') && !rawUrl.startsWith('http://')) {
      return null;
    }
    if (!rawKey) {
      return null;
    }
    return createClient(rawUrl, rawKey);
  } catch {
    return null;
  }
}

const supabase = getSafeSupabaseClient();

interface EvPackage {
  id: string;
  name: string;
  vipTier: string;
  category: 'Compact EV' | 'SUV Fleet' | 'Luxury EV' | 'Commercial';
  price: number;
  dailyIncome: number;
  durationDays: number;
  rangeKm: string;
  battery: string;
  image: string;
}

interface ActiveFleetItem {
  instanceId: string;
  pkg: EvPackage;
  daysRemaining: number;
  secondsUntilNextClaim: number;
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
    vipTier: 'VIP 1 • 30 Days',
    category: 'Compact EV',
    price: 2500,
    dailyIncome: 110,
    durationDays: 30,
    rangeKm: '405 km',
    battery: '38.8 kWh Blade',
    image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ev-2',
    name: 'Toyota bZ4X Addis Edition',
    vipTier: 'VIP 2 • 30 Days',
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
    vipTier: 'VIP 3 • 30 Days',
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
    vipTier: 'VIP 4 • 30 Days',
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
    vipTier: 'VIP 5 • 30 Days',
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

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return (
    String(hrs).padStart(2, '0') +
    ':' +
    String(mins).padStart(2, '0') +
    ':' +
    String(secs).padStart(2, '0')
  );
}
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

  const [activeFleet, setActiveFleet] = useState<ActiveFleetItem[]>([
    {
      instanceId: 'init-vip-1',
      pkg: EV_CATALOG[0],
      daysRemaining: 30,
      secondsUntilNextClaim: 0,
    },
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [depositAmount, setDepositAmount] = useState<string>('2500');
  const [depositMethod, setDepositMethod] = useState<'Telebirr' | 'CBE' | 'Awash Bank'>('Telebirr');
  const [ftCodeInput, setFtCodeInput] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawAccount, setWithdrawAccount] = useState<string>('');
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
      amount: 110,
      method: 'BYD Seagull Urban (VIP 1)',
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

  const userPhone = phoneInput || '+251 902 61 6563';
  const normalizedDigits = userPhone.replace(/\D/g, '');
  const isAdmin = normalizedDigits.endsWith('902616563');
  const userReferralCode = 'GTEP8842';
      const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFleet((prev) =>
        prev.map((item) =>
          item.secondsUntilNextClaim > 0
            ? { ...item, secondsUntilNextClaim: item.secondsUntilNextClaim - 1 }
            : item
        )
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const syncSqlProfileAndTx = async (
    txRecord?: TransactionRecord,
    nextBalance?: number
  ) => {
    if (!supabase) return;
    try {
      const cleanPhone = normalizedDigits || '251902616563';
      await supabase.from('profiles').upsert(
        {
          phone: cleanPhone,
          role: cleanPhone.endsWith('902616563') ? 'admin' : 'user',
          balance: typeof nextBalance === 'number' ? nextBalance : balance,
        },
        { onConflict: 'phone' }
      );
      if (txRecord) {
        const tableName = txRecord.type === 'Withdraw' ? 'withdrawals' : 'deposits';
        await supabase.from(tableName).insert({
          phone: cleanPhone,
          amount: txRecord.amount,
          method: txRecord.method,
          status: txRecord.status.toLowerCase(),
        });
      }
    } catch {
      // Keeps UI responsive even if table policies differ
    }
  };

  const handleCopy = (text: string, key: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    showToast(label + ' copied: ' + text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const openTelegramSupport = () => {
    window.open(TELEGRAM_SUPPORT_URL, '_blank', 'noopener,noreferrer');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim() || !passwordInput.trim()) {
      showToast('Please enter phone number and password');
      return;
    }
    if (supabase) {
      try {
        const emailAlias = phoneInput.replace(/\D/g, '') + '@gtep.et';
        if (authMode === 'register') {
          await supabase.auth.signUp({ email: emailAlias, password: passwordInput });
        } else {
          await supabase.auth.signInWithPassword({ email: emailAlias, password: passwordInput });
        }
        await syncSqlProfileAndTx();
      } catch {
        // Fallback to local session if Supabase auth is not required
      }
    }
    setIsAuthenticated(true);
    showToast(authMode === 'login' ? 'Welcome back to G TEP!' : 'G TEP account created successfully!');
  };
    const handleLeaseEv = async (item: EvPackage) => {
    if (balance < item.price) {
      showToast('Insufficient ETB balance. Please top up your wallet.');
      setActiveTab('wallet');
      setWalletActionTab('deposit');
      return;
    }
    const nextBal = balance - item.price;
    setBalance(nextBal);
    const newFleetItem: ActiveFleetItem = {
      instanceId: item.id + '-' + Date.now(),
      pkg: item,
      daysRemaining: item.durationDays,
      secondsUntilNextClaim: 86400,
    };
    setActiveFleet((prev) => [newFleetItem, ...prev]);
    const tx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Daily Yield',
      amount: item.price,
      method: 'Activated: ' + item.name + ' (' + item.vipTier + ')',
      status: 'Approved',
      date: 'Just now',
    };
    setTransactions((prev) => [tx, ...prev]);
    await syncSqlProfileAndTx(tx, nextBal);
    showToast('Activated ' + item.name + ' (' + item.durationDays + ' VIP Days)!');
  };

  const handleClaimDailyYield = async (instanceId: string) => {
    const target = activeFleet.find((f) => f.instanceId === instanceId);
    if (!target) return;
    if (target.daysRemaining <= 0) {
      showToast('30-day VIP cycle completed for this unit.');
      return;
    }
    const payout = target.pkg.dailyIncome;
    const nextBal = balance + payout;
    setBalance(nextBal);
    setTotalEarnings((prev) => prev + payout);
    setActiveFleet((prev) =>
      prev.map((f) =>
        f.instanceId === instanceId
          ? {
              ...f,
              daysRemaining: Math.max(0, f.daysRemaining - 1),
              secondsUntilNextClaim: 86400,
            }
          : f
      )
    );
    const tx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Daily Yield',
      amount: payout,
      method: target.pkg.name + ' (24h Yield)',
      status: 'Approved',
      date: 'Just now',
    };
    setTransactions((prev) => [tx, ...prev]);
    await syncSqlProfileAndTx(tx, nextBal);
    showToast('Claimed +' + payout + ' ETB (24h yield)!');
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(depositAmount);
    if (!amt || amt < 500) {
      showToast('Minimum deposit is 500 ETB');
      return;
    }
    if (!ftCodeInput.trim()) {
      showToast('Please enter your transaction reference / FT code');
      return;
    }
    const newTx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Deposit',
      amount: amt,
      method: depositMethod + ' (' + ftCodeInput.trim() + ')',
      status: 'Pending',
      date: 'Just now',
    };
    setTransactions((prev) => [newTx, ...prev]);
    setFtCodeInput('');
    await syncSqlProfileAndTx(newTx, balance);
    showToast('Deposit request of ' + amt.toLocaleString() + ' ETB submitted!');
  };

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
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
    if (!withdrawAccount.trim()) {
      showToast('Please enter your Telebirr or CBE account number');
      return;
    }
    const nextBal = balance - amt;
    setBalance(nextBal);
    const newTx: TransactionRecord = {
      id: 'TX-' + Math.floor(1000 + Math.random() * 9000),
      type: 'Withdraw',
      amount: amt,
      method: 'Payout to ' + withdrawAccount.trim(),
      status: 'Pending',
      date: 'Just now',
    };
    setTransactions((prev) => [newTx, ...prev]);
    setWithdrawAmount('');
    await syncSqlProfileAndTx(newTx, nextBal);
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
            <span>Ethiopia Green Fleet & Online Work Network</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">
            G <span className="text-[#D4AF37]">TEP</span>
          </h1>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Clean electric vehicle marketplace, 30-day VIP cycles, smart charging hubs, and daily online returns across Ethiopia.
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
                placeholder="+251 902 61 6563"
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
                placeholder="e.g. GTEP8842"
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
            {authMode === 'login' ? 'Access G TEP Dashboard' : 'Register & Claim Starter Bonus'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAuthenticated(true);
              showToast('Entered G TEP Demo Mode');
            }}
            className="w-full py-2 text-xs font-bold text-slate-500 hover:text-[#0B192C]"
          >
            Continue with Instant Demo Account →
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-400 pb-2">
          Powered by G TEP Ethiopia • Telebirr & CBE Verified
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

      <header className="bg-[#0B192C] text-white px-5 pt-6 pb-8 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#D4AF37] text-[#0B192C] flex items-center justify-center font-black">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight">G TEP</h1>
              <p className="text-[11px] text-slate-300">{userPhone}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            {isAdmin ? 'Admin Verified' : 'Verified Fleet'}
          </span>
        </div>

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

      <main className="px-4 pt-5 space-y-5">
        {activeTab === 'home' && (
          <>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <BatteryCharging className="w-4 h-4 text-emerald-600 mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">Active VIPs</p>
                <p className="text-sm font-black text-slate-900">{activeFleet.length} Units</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <TrendingUp className="w-4 h-4 text-[#D4AF37] mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">VIP Cycle</p>
                <p className="text-sm font-black text-slate-900">30 Days</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
                <Sparkles className="w-4 h-4 text-sky-600 mb-1" />
                <p className="text-[11px] text-slate-500 font-semibold">G TEP Hub</p>
                <p className="text-sm font-black text-emerald-600">Online</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-sm font-black text-[#0B192C]">G TEP EV & VIP Catalog (30 Days)</h2>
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

            <div className="space-y-3.5">
              {filteredCatalog.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm"
                >
                  <div className="relative h-36 bg-slate-200">
                    <img src={ev.image} alt={ev.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#0B192C]/90 text-[#D4AF37] text-[10px] font-extrabold">
                      {ev.vipTier} • {ev.category}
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
                          VIP Duration: {ev.durationDays} Days (24h Daily Payout)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-[#0B192C]">
                          {ev.price.toLocaleString()} ETB
                        </p>
                        <p className="text-[11px] font-extrabold text-emerald-600">
                          +{ev.dailyIncome.toLocaleString()} ETB/24h
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLeaseEv(ev)}
                      className="mt-3 w-full py-2.5 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.99] transition"
                    >
                      <span>Activate {ev.durationDays}-Day VIP Unit</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
                          {activeTab === 'fleet' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-[#0B192C]">My Active 30-Day VIP Fleet</h2>
              <span className="text-xs font-bold text-emerald-600">
                {activeFleet.length} Active
              </span>
            </div>

            {activeFleet.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-slate-200">
                <Car className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No active VIP units yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Activate a 30-day VIP EV unit from the G TEP catalog to start 24h earnings.
                </p>
              </div>
            ) : (
              activeFleet.map((item) => (
                <div
                  key={item.instanceId}
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.pkg.image}
                      alt={item.pkg.name}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-100"
                    />
                    <div className="flex-1">
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {item.pkg.vipTier} • {item.daysRemaining} Days Left
                      </span>
                      <h3 className="text-sm font-black text-slate-900 mt-1">{item.pkg.name}</h3>
                      <p className="text-xs font-bold text-emerald-600">
                        Daily Yield: +{item.pkg.dailyIncome.toLocaleString()} ETB / 24h
                      </p>
                      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>
                          24h Timer:{' '}
                          {item.secondsUntilNextClaim > 0
                            ? formatCountdown(item.secondsUntilNextClaim)
                            : 'Ready to Claim'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleClaimDailyYield(item.instanceId)}
                    className="w-full py-2.5 rounded-xl bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold"
                  >
                    Collect 24h Yield (+{item.pkg.dailyIncome} ETB)
                  </button>
                </div>
              ))
            )}
          </div>
        )}
                {activeTab === 'wallet' && (
          <div className="space-y-4">
            <div className="flex bg-white p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setWalletActionTab('deposit')}
                className={
                  'flex-1 py-2 rounded-lg text-xs font-extrabold ' +
                  (walletActionTab === 'deposit' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
                }
              >
                Deposit ETB
              </button>
              <button
                type="button"
                onClick={() => setWalletActionTab('withdraw')}
                className={
                  'flex-1 py-2 rounded-lg text-xs font-extrabold ' +
                  (walletActionTab === 'withdraw' ? 'bg-[#0B192C] text-[#D4AF37]' : 'text-slate-600')
                }
              >
                Withdraw ETB
              </button>
            </div>

            {walletActionTab === 'deposit' ? (
              <form
                onSubmit={handleDepositSubmit}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3.5"
              >
                <h3 className="text-sm font-black text-[#0B192C]">G TEP Official Payment Channels</h3>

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

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#0B192C]" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-500">
                        {depositMethod} Account (G TEP Official)
                      </p>
                      <p className="text-xs font-black text-slate-900">
                        {depositMethod === 'Telebirr'
                          ? '0902616563'
                          : depositMethod === 'CBE'
                          ? '1000482910457'
                          : '0132098412200'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        depositMethod === 'Telebirr'
                          ? '0902616563'
                          : depositMethod === 'CBE'
                          ? '1000482910457'
                          : '0132098412200',
                        'pay-acct',
                        depositMethod + ' Account'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B192C] text-[#D4AF37] text-[11px] font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedKey === 'pay-acct' ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Amount (ETB)</label>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="2500"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold bg-slate-50 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Transaction Reference / FT Code
                  </label>
                  <input
                    type="text"
                    value={ftCodeInput}
                    onChange={(e) => setFtCodeInput(e.target.value)}
                    placeholder="e.g. FT26342X901"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold bg-slate-50 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold"
                >
                  Submit Deposit Verification
                </button>

                <button
                  type="button"
                  onClick={openTelegramSupport}
                  className="w-full py-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Receipt to {TELEGRAM_SUPPORT_HANDLE}</span>
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleWithdrawSubmit}
                className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3.5"
              >
                <h3 className="text-sm font-black text-[#0B192C]">Withdraw ETB Earnings</h3>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Withdraw Amount (Min 300 ETB)
                  </label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="1000"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold bg-slate-50 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Your Telebirr Phone or CBE Account
                  </label>
                  <input
                    type="text"
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    placeholder="09... or 1000..."
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold bg-slate-50 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold"
                >
                  Request Payout
                </button>
              </form>
            )}

            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
              <h3 className="text-sm font-black text-[#0B192C]">Recent Transactions</h3>
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-none"
                >
                  <div>
                    <p className="text-xs font-black text-slate-900">
                      {tx.type} • {tx.amount.toLocaleString()} ETB
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {tx.method} • {tx.date}
                    </p>
                  </div>
                  <span
                    className={
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ' +
                      (tx.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : tx.status === 'Pending'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700')
                    }
                  >
                    {tx.status === 'Approved' && <CheckCircle2 className="w-3 h-3" />}
                    {tx.status === 'Pending' && <Clock className="w-3 h-3" />}
                    {tx.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                    {tx.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
                              {activeTab === 'team' && (
          <div className="space-y-4">
            <div className="bg-[#0B192C] text-white rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-black text-[#D4AF37]">G TEP Partner Network</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Share your official G TEP invitation code and earn daily fleet & task commission rewards across the 30-day cycle.
              </p>
              <div className="bg-white/10 border border-[#D4AF37]/40 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-300 uppercase font-bold">Your Referral Code</p>
                  <p className="text-base font-black text-[#D4AF37] tracking-wider">{userReferralCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(userReferralCode, 'ref-code', 'G TEP Referral Code')}
                  className="px-3 py-2 rounded-lg bg-[#D4AF37] text-[#0B192C] text-xs font-extrabold flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedKey === 'ref-code' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-[11px] font-bold text-slate-500">Team Members</p>
                <p className="text-lg font-black text-[#0B192C] mt-1">14 Active</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <p className="text-[11px] font-bold text-slate-500">Team Bonus</p>
                <p className="text-lg font-black text-emerald-600 mt-1">+640 ETB</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-[#0B192C]">G TEP Member Account</h2>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{userPhone}</p>
                <p className="text-[11px] font-bold text-slate-500 mt-1">
                  SQL Status: {supabase ? 'Connected' : 'Local / Env Ready'}
                </p>
                {isAdmin && (
                  <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#0B192C] text-[#D4AF37] text-[10px] font-extrabold">
                    Super Admin Access Enabled (0902616563)
                  </span>
                )}
              </div>
              <ShieldCheck className="w-8 h-8 text-emerald-600" />
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-[#0B192C]">Official Telegram Support</p>
                <p className="text-[11px] font-bold text-sky-700 mt-0.5">{TELEGRAM_SUPPORT_HANDLE}</p>
              </div>
              <button
                type="button"
                onClick={openTelegramSupport}
                className="px-3.5 py-2 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Open Telegram</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAuthenticated(false);
                showToast('Signed out of G TEP');
              }}
              className="w-full py-3 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-extrabold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-40">
        {[
          { id: 'home', label: 'Market', icon: Zap },
          { id: 'fleet', label: '30d VIP', icon: Car },
          { id: 'wallet', label: 'Wallet', icon: Wallet },
          { id: 'team', label: 'Team', icon: Users },
          { id: 'profile', label: 'Profile', icon: User },
        ].map((nav) => {
          const IconComponent = nav.icon;
          const isActive = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id as typeof activeTab)}
              className={
                'flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-extrabold transition ' +
                (isActive ? 'text-[#0B192C]' : 'text-slate-400')
              }
            >
              <div
                className={
                  'p-1.5 rounded-xl ' + (isActive ? 'bg-[#0B192C] text-[#D4AF37]' : 'bg-transparent')
                }
              >
                <IconComponent className="w-4 h-4" />
              </div>
              <span>{nav.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
   }
                  
