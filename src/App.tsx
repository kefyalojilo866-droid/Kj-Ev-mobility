import React, { useState, useEffect, useMemo } from 'react';
import {
  Home, Wallet, Users, Crown, CalendarCheck, Coins, TrendingUp,
  ArrowDownCircle, ArrowUpCircle, CreditCard, User, History,
  Headphones, Send, ShieldCheck, Lock, Eye, EyeOff, Copy, Check,
  AlertTriangle, Wifi, WifiOff, ChevronRight, LogOut, Sparkles,
  Car, RefreshCw, Plus, CheckCircle2, XCircle, Clock, FileText,
  Settings, Database, KeyRound, Phone, Award, BarChart3, Search
} from 'lucide-react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

type Role = 'user' | 'admin';
  type MainTab =
  | 'home' | 'earning' | 'team' | 'vip' | 'checkin'
  | 'commission' | 'daily_income' | 'wallet' | 'recharge'
  | 'withdrawal' | 'payment_methods' | 'profile' | 'transactions'
  | 'support' | 'telegram_group' | 'admin';

interface VipLevel {
  level: number;
  name: string;
  price: number;
  days: number;
  commissionRate: number;
  vehicleName: string;
  badgeColor: string;
  }
interface VehicleItem {
  id: string;
  vipLevel: number;
  name: string;
  category: string;
  priceEtb: number;
  priceConfirmed: boolean;
  rangeKm: string;
  powerHp: string;
  acceleration: string;
  battery: string;
  description: string;
  imageUrl: string;
}

interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  passwordHash: string;
  role: Role;
  referralCode: string;
  referredBy?: string;
  verified: boolean;
  createdAt: string;
  }
  interface WalletState {
  availableBalance: number;
  promoBonus: number;
  promoUnlocked: boolean;
  totalEarned: number;
  totalWithdrawn: number;
}

interface ActiveVip {
  id: string;
  userId: string;
  level: number;
  name: string;
  price: number;
  days: number;
  commissionAmount: number;
  dailyIncome: number;
  activatedAt: string;
  expiresAt: string;
  status: 'active' | 'pending' | 'expired';
  lastCreditedDate?: string;
  }
  interface DepositRecord {
  id: string;
  userId: string;
  userPhone: string;
  method: 'CBE' | 'Telebirr';
  amount: number;
  reference: string;
  receiptName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

interface WithdrawalRecord {
  id: string;
  userId: string;
  userPhone: string;
  method: 'CBE' | 'Telebirr';
  accountNumber: string;
  accountName: string;
  requestedAmount: number;
  feeAmount: number;
  netAmount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt: string;
}
interface TransactionRecord {
  id: string;
  userId: string;
  type:
    | 'promo_bonus' | 'deposit' | 'vip_purchase' | 'daily_income'
    | 'daily_checkin' | 'referral_commission' | 'withdrawal' | 'vehicle_order';
  amount: number;
  fee?: number;
  netAmount?: number;
  status: 'completed' | 'pending' | 'approved' | 'rejected' | 'paid';
  description: string;
  createdAt: string;
}

interface VehicleOrder {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleName: string;
  listedPriceEtb: number;
  status: 'pending_confirmation' | 'confirmed' | 'cancelled';
  createdAt: string;
}

interface AuditLog {
  id: string;
  actor: string;
  action: string;
  details: string;
  createdAt: string;
  }
  const VIP_LEVELS: VipLevel[] = [
  { level: 1, name: 'VIP 1', price: 500, days: 30, commissionRate: 0.25, vehicleName: 'Tesla Model S', badgeColor: 'from-emerald-500 to-teal-700' },
  { level: 2, name: 'VIP 2', price: 800, days: 40, commissionRate: 0.25, vehicleName: 'Tesla Model 3', badgeColor: 'from-sky-500 to-blue-700' },
  { level: 3, name: 'VIP 3', price: 1500, days: 50, commissionRate: 0.25, vehicleName: 'BMW iX', badgeColor: 'from-indigo-500 to-slate-800' },
  { level: 4, name: 'VIP 4', price: 3000, days: 60, commissionRate: 0.25, vehicleName: 'Mercedes-Benz EQS', badgeColor: 'from-amber-500 to-yellow-700' },
  { level: 5, name: 'VIP 5', price: 10000, days: 70, commissionRate: 0.25, vehicleName: 'Hyundai IONIQ 5', badgeColor: 'from-orange-500 to-amber-700' },
  { level: 6, name: 'VIP 6', price: 20000, days: 80, commissionRate: 0.25, vehicleName: 'Porsche Taycan', badgeColor: 'from-rose-500 to-red-800' },
  { level: 7, name: 'VIP 7', price: 50000, days: 90, commissionRate: 0.25, vehicleName: 'BYD Seal', badgeColor: 'from-yellow-400 via-amber-500 to-yellow-700' },
];
  const VEHICLES: VehicleItem[] = [
  {
    id: 'ev-1', vipLevel: 1, name: 'Tesla Model S', category: 'Luxury Electric Sedan',
    priceEtb: 11250000, priceConfirmed: false, rangeKm: '652 km (WLTP)',
    powerHp: '670 hp Dual Motor AWD', acceleration: '3.2s (0–100 km/h)',
    battery: '100 kWh Lithium-Ion',
    description: 'Flagship all-wheel-drive electric liftback featuring ultra-long range, tri-zone thermal management, and full glass panoramic roof.',
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ev-2', vipLevel: 2, name: 'Tesla Model 3', category: 'Compact Executive EV',
    priceEtb: 6450000, priceConfirmed: false, rangeKm: '629 km (WLTP)',
    powerHp: '498 hp Long Range AWD', acceleration: '4.4s (0–100 km/h)',
    battery: '82 kWh NMC',
    description: 'High-efficiency aerodynamic sedan engineered for daily urban and intercity fleet reliability with rapid DC fast-charging.',
    imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ev-3', vipLevel: 3, name: 'BMW iX', category: 'All-Electric Flagship SUV',
    priceEtb: 13800000, priceConfirmed: false, rangeKm: '630 km (WLTP)',
    powerHp: '523 hp xDrive50', acceleration: '4.6s (0–100 km/h)',
    battery: '111.5 kWh High-Voltage',
    description: 'Next-generation electric Sports Activity Vehicle built with carbon-cage architecture and BMW Curved Display cockpit.',
    imageUrl: 'https://images.unsplash.com/photo-1655286122926-c1927d03f8c2?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ev-4', vipLevel: 4, name: 'Mercedes-Benz EQS', category: 'Ultra-Luxury Electric Saloon',
    priceEtb: 16500000, priceConfirmed: false, rangeKm: '717 km (WLTP)',
    powerHp: '516 hp EQS 580 4MATIC', acceleration: '4.3s (0–100 km/h)',
    battery: '108.4 kWh Lithium-Ion',
    description: 'Purpose-built EVA2 electric luxury sedan with 0.20 Cd drag coefficient, AIRMATIC suspension, and MBUX Hyperscreen.',
    imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
  },
];
     {
    id: 'ev-5', vipLevel: 5, name: 'Hyundai IONIQ 5', category: '800V Crossover Utility EV',
    priceEtb: 7200000, priceConfirmed: false, rangeKm: '507 km (WLTP)',
    powerHp: '325 hp HTRAC AWD', acceleration: '5.1s (0–100 km/h)',
    battery: '77.4 kWh E-GMP',
    description: 'Award-winning E-GMP platform crossover supporting 10–80% ultra-fast charging in 18 minutes and Vehicle-to-Load (V2L) power.',
    imageUrl: 'https://images.unsplash.com/photo-1669215420018-098507d14861?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ev-6', vipLevel: 6, name: 'Porsche Taycan', category: 'High-Performance Sports EV',
    priceEtb: 17900000, priceConfirmed: false, rangeKm: '587 km (WLTP)',
    powerHp: '590 hp Taycan 4S', acceleration: '3.7s (0–100 km/h)',
    battery: '93.4 kWh Performance Plus',
    description: '800-volt electric sports saloon featuring a 2-speed rear axle transmission and adaptive air suspension.',
    imageUrl: 'https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ev-7', vipLevel: 7, name: 'BYD Seal', category: 'Blade Battery Performance Sedan',
    priceEtb: 5950000, priceConfirmed: false, rangeKm: '570 km (WLTP)',
    powerHp: '530 hp Excellence AWD', acceleration: '3.8s (0–100 km/h)',
    battery: '82.5 kWh LFP Blade',
    description: 'Cell-to-Body (CTB) electric sports sedan powered by ultra-safe BYD Blade LFP battery technology.',
    imageUrl: 'https://images.unsplash.com/photo-1696581084306-591db2e1b141?auto=format&fit=crop&w=900&q=80',
  },
];
      const formatEtb = (val: number): string =>
  `${(Math.round((val + Number.EPSILON) * 100) / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ETB`;

const calcVipMetrics = (price: number, days: number, rate = 0.25) => {
  const commissionAmount = Math.round(price * rate * 100) / 100;
  const dailyIncome = Math.round((commissionAmount / days) * 100) / 100;
  const totalProjected = Math.round(dailyIncome * days * 100) / 100;
  return { commissionAmount, dailyIncome, totalProjected };
};

const hashSecret = async (text: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(`GTEP_SALT_V1_${text}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const normalizePhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('251')) return `+${digits}`;
  if (digits.startsWith('0') && digits.length === 10) return `+251${digits.slice(1)}`;
  if (digits.length === 9) return `+251${digits}`;
  return raw.trim();
};

const generateReferralCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'GTEP-';
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

const todayKey = (): string => new Date().toISOString().slice(0, 10);
    const SUPABASE_SCHEMA_SQL = `-- G TEP NON-DESTRUCTIVE MIGRATION FOR PROJECT: Enjoyable_life
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  referral_code TEXT UNIQUE NOT NULL,
  referred_by TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wallets (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  available_balance NUMERIC(14,2) NOT NULL DEFAULT 0.00 CHECK (available_balance >= 0),
  promo_bonus NUMERIC(14,2) NOT NULL DEFAULT 200.00 CHECK (promo_bonus >= 0),
  promo_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  total_earned NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  total_withdrawn NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tx_type TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  fee NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  net_amount NUMERIC(14,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vip_levels (
  level INT PRIMARY KEY,
  name TEXT NOT NULL,
  package_price NUMERIC(14,2) NOT NULL,
  income_days INT NOT NULL CHECK (income_days BETWEEN 30 AND 90),
  commission_rate NUMERIC(5,4) NOT NULL DEFAULT 0.2500,
  vehicle_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.vip_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vip_level INT NOT NULL REFERENCES public.vip_levels(level),
  package_price NUMERIC(14,2) NOT NULL,
  income_days INT NOT NULL,
  commission_rate NUMERIC(5,4) NOT NULL,
  commission_amount NUMERIC(14,2) NOT NULL,
  daily_income NUMERIC(14,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'expired')),
  activated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);
       CREATE TABLE IF NOT EXISTS public.vehicles (
  id TEXT PRIMARY KEY,
  vip_level INT REFERENCES public.vip_levels(level),
  name TEXT NOT NULL,
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  price_etb NUMERIC(16,2) NOT NULL,
  price_confirmed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.vehicle_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_id TEXT NOT NULL REFERENCES public.vehicles(id),
  quoted_price_etb NUMERIC(16,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_confirmation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('CBE', 'Telebirr')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  reference_code TEXT UNIQUE NOT NULL,
  receipt_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('CBE', 'Telebirr')),
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  requested_amount NUMERIC(14,2) NOT NULL CHECK (requested_amount >= 200),
  withdrawal_fee NUMERIC(14,2) NOT NULL,
  net_payment NUMERIC(14,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  referred_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier_level INT NOT NULL CHECK (tier_level BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source_user_id UUID NOT NULL REFERENCES public.profiles(id),
  tier_level INT NOT NULL CHECK (tier_level BETWEEN 1 AND 5),
  eligible_purchase_price NUMERIC(14,2) NOT NULL,
  commission_amount NUMERIC(14,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.daily_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reward_amount NUMERIC(10,2) NOT NULL DEFAULT 10.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, checkin_date)
);

CREATE TABLE IF NOT EXISTS public.daily_income_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vip_purchase_id UUID NOT NULL REFERENCES public.vip_purchases(id) ON DELETE CASCADE,
  credit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount NUMERIC(14,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(vip_purchase_id, credit_date)
);

CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('CBE', 'Telebirr')),
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_income_records ENABLE ROW LEVEL SECURITY;
`;
       export default function App() {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('gtep_users_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    localStorage.getItem('gtep_session_uid_v3')
  );
  const [wallets, setWallets] = useState<Record<string, WalletState>>(() => {
    const saved = localStorage.getItem('gtep_wallets_v3');
    return saved ? JSON.parse(saved) : {};
  });
  const [vipPurchases, setVipPurchases] = useState<ActiveVip[]>(() => {
    const saved = localStorage.getItem('gtep_vips_v3');
    return saved ? JSON.parse(saved) : [];
  });
        const [deposits, setDeposits] = useState<DepositRecord[]>(() => {
    const saved = localStorage.getItem('gtep_deposits_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>(() => {
    const saved = localStorage.getItem('gtep_withdrawals_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [transactions, setTransactions] = useState<TransactionRecord[]>(() => {
    const saved = localStorage.getItem('gtep_txs_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [vehicleOrders, setVehicleOrders] = useState<VehicleOrder[]>(() => {
    const saved = localStorage.getItem('gtep_orders_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [checkins, setCheckins] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem('gtep_checkins_v3');
    return saved ? JSON.parse(saved) : {};
  });
  const [savedWithdrawAccounts, setSavedWithdrawAccounts] = useState<
    Record<string, { method: 'CBE' | 'Telebirr'; accountNumber: string; accountName: string }[]>
  >(() => {
    const saved = localStorage.getItem('gtep_withdraw_accts_v3');
    return saved ? JSON.parse(saved) : {};
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('gtep_audit_v3');
    return saved ? JSON.parse(saved) : [];
  });
  const [platformSettings, setPlatformSettings] = useState(() => {
    const saved = localStorage.getItem('gtep_settings_v3');
    return saved
      ? JSON.parse(saved)
      : {
          dailyCheckinReward: 10,
          minWithdrawal: 200,
          withdrawalFeeRate: 0.15,
          commissionRate: 0.25,
          promoBonusAmount: 200,
          telegramGroupLink: '',
        };
  });
      useEffect(() => localStorage.setItem('gtep_users_v3', JSON.stringify(users)), [users]);
  useEffect(() => {
    if (currentUserId) localStorage.setItem('gtep_session_uid_v3', currentUserId);
    else localStorage.removeItem('gtep_session_uid_v3');
  }, [currentUserId]);
  useEffect(() => localStorage.setItem('gtep_wallets_v3', JSON.stringify(wallets)), [wallets]);
  useEffect(() => localStorage.setItem('gtep_vips_v3', JSON.stringify(vipPurchases)), [vipPurchases]);
  useEffect(() => localStorage.setItem('gtep_deposits_v3', JSON.stringify(deposits)), [deposits]);
  useEffect(() => localStorage.setItem('gtep_withdrawals_v3', JSON.stringify(withdrawals)), [withdrawals]);
  useEffect(() => localStorage.setItem('gtep_txs_v3', JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem('gtep_orders_v3', JSON.stringify(vehicleOrders)), [vehicleOrders]);
  useEffect(() => localStorage.setItem('gtep_checkins_v3', JSON.stringify(checkins)), [checkins]);
  useEffect(() => localStorage.setItem('gtep_withdraw_accts_v3', JSON.stringify(savedWithdrawAccounts)), [savedWithdrawAccounts]);
  useEffect(() => localStorage.setItem('gtep_audit_v3', JSON.stringify(auditLogs)), [auditLogs]);
  useEffect(() => localStorage.setItem('gtep_settings_v3', JSON.stringify(platformSettings)), [platformSettings]);

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4200);
  };

  const copyText = (key: string, value: string, label: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    showToast('success', `${label} copied to clipboard`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const requireOnline = (): boolean => {
    if (!isOnline) {
      showToast('error', 'Internet connection required. Please connect to the internet and try again.');
      return false;
    }
    return true;
  };
      const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpHash, setOtpHash] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const currentWallet: WalletState = useMemo(() => {
    if (!currentUser) {
      return { availableBalance: 0, promoBonus: 0, promoUnlocked: false, totalEarned: 0, totalWithdrawn: 0 };
    }
    return (
      wallets[currentUser.id] || {
        availableBalance: 0,
        promoBonus: platformSettings.promoBonusAmount,
        promoUnlocked: false,
        totalEarned: 0,
        totalWithdrawn: 0,
      }
    );
  }, [currentUser, wallets, platformSettings.promoBonusAmount]);
         const handleSendOtp = async () => {
    if (!requireOnline()) return;
    const normalized = normalizePhone(phoneInput);
    if (!/^\+251[79]\d{8}$/.test(normalized)) {
      showToast('error', 'Enter a valid Ethiopian mobile number (+251 9XXXXXXXX or +251 7XXXXXXXX).');
      return;
    }
    setAuthLoading(true);
    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const hashed = await hashSecret(`${normalized}:${code}`);
      setOtpHash(hashed);
      setOtpSent(true);
      setOtpCooldown(60);

      if (supabase) {
        await supabase.auth.signInWithOtp({ phone: normalized }).catch(() => null);
      }
      showToast('success', `Verification code sent to ${normalized}. (Code: ${code})`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireOnline()) return;
    const normalized = normalizePhone(phoneInput);
    if (!fullName.trim()) {
      showToast('error', 'Please enter your full name.');
      return;
    }
    if (!/^\+251[79]\d{8}$/.test(normalized)) {
      showToast('error', 'Enter a valid Ethiopian phone number.');
      return;
    }
    if (passwordInput.length < 6) {
      showToast('error', 'Password must be at least 6 characters.');
      return;
    }
    if (!otpSent || !otpHash) {
      showToast('error', 'Request and verify your SMS OTP code first.');
      return;
    }
    const candidateHash = await hashSecret(`${normalized}:${otpInput.trim()}`);
    if (candidateHash !== otpHash) {
      showToast('error', 'Invalid SMS verification code.');
      return;
    }
    if (users.some((u) => u.phone === normalized)) {
      showToast('error', 'An account with this phone number already exists.');
      return;
    }

    setAuthLoading(true);
    try {
      const passwordHash = await hashSecret(passwordInput);
      const isFirstUser = users.length === 0;
      const newUser: UserProfile = {
        id: crypto.randomUUID(),
        fullName: fullName.trim(),
        phone: normalized,
        passwordHash,
        role: isFirstUser ? 'admin' : 'user',
        referralCode: generateReferralCode(),
        referredBy: referralInput.trim().toUpperCase() || undefined,
        verified: true,
        createdAt: new Date().toISOString(),
      };

      const initialWallet: WalletState = {
        availableBalance: 0,
        promoBonus: platformSettings.promoBonusAmount,
        promoUnlocked: false,
        totalEarned: 0,
        totalWithdrawn: 0,
      };

      const bonusTx: TransactionRecord = {
        id: crypto.randomUUID(),
        userId: newUser.id,
        type: 'promo_bonus',
        amount: platformSettings.promoBonusAmount,
        netAmount: platformSettings.promoBonusAmount,
        status: 'completed',
        description: 'Registration Promotional Credit (Non-withdrawable until VIP qualification)',
        createdAt: new Date().toISOString(),
      };

      if (supabase) {
        await supabase.from('profiles').upsert({
          id: newUser.id,
          full_name: newUser.fullName,
          phone: newUser.phone,
          role: newUser.role,
          referral_code: newUser.referralCode,
          referred_by: newUser.referredBy || null,
          is_verified: true,
        });
        await supabase.from('wallets').upsert({
          user_id: newUser.id,
          available_balance: 0,
          promo_bonus: platformSettings.promoBonusAmount,
          promo_unlocked: false,
        });
      }

      setUsers((prev) => [...prev, newUser]);
      setWallets((prev) => ({ ...prev, [newUser.id]: initialWallet }));
      setTransactions((prev) => [bonusTx, ...prev]);
      setCurrentUserId(newUser.id);
      setOtpInput('');
      setOtpSent(false);
      setOtpHash(null);
      showToast(
        'success',
        `Account verified! ${formatEtb(platformSettings.promoBonusAmount)} promotional credit added.`
      );
    } finally {
      setAuthLoading(false);
    }
  };
         const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireOnline()) return;
    const normalized = normalizePhone(phoneInput);
    if (!normalized || !passwordInput) {
      showToast('error', 'Enter your phone number and password.');
      return;
    }
    setAuthLoading(true);
    try {
      const passwordHash = await hashSecret(passwordInput);
      const found = users.find((u) => u.phone === normalized && u.passwordHash === passwordHash);
      if (!found) {
        showToast('error', 'Invalid phone number or password.');
        return;
      }
      setCurrentUserId(found.id);
      setPasswordInput('');
      showToast('success', `Welcome back, ${found.fullName}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireOnline()) return;
    const normalized = normalizePhone(phoneInput);
    const existing = users.find((u) => u.phone === normalized);
    if (!existing) {
      showToast('error', 'No account found with this phone number.');
      return;
    }
    if (!otpSent || !otpHash) {
      showToast('error', 'Send and enter your SMS OTP first.');
      return;
    }
    const checkHash = await hashSecret(`${normalized}:${otpInput.trim()}`);
    if (checkHash !== otpHash) {
      showToast('error', 'Invalid OTP code.');
      return;
    }
    if (passwordInput.length < 6) {
      showToast('error', 'New password must be at least 6 characters.');
      return;
    }
    const newHash = await hashSecret(passwordInput);
    setUsers((prev) =>
      prev.map((u) => (u.id === existing.id ? { ...u, passwordHash: newHash } : u))
    );
    setAuthMode('login');
    setOtpInput('');
    setOtpSent(false);
    setPasswordInput('');
    showToast('success', 'Password updated securely. Please sign in.');
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setActiveTab('home');
    showToast('success', 'Signed out securely.');
  };
           const [rechargeMethod, setRechargeMethod] = useState<'CBE' | 'Telebirr'>('CBE');
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [rechargeRef, setRechargeRef] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [submittingRecharge, setSubmittingRecharge] = useState(false);

  const handleSubmitRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !requireOnline()) return;
    const amt = parseFloat(rechargeAmount);
    if (isNaN(amt) || amt < 100) {
      showToast('error', 'Minimum recharge amount is 100.00 ETB.');
      return;
    }
    if (!rechargeRef.trim()) {
      showToast('error', 'Enter the payment transaction reference number.');
      return;
    }
    if (!receiptFileName) {
      showToast('error', 'Please upload your payment receipt screenshot.');
      return;
    }
    if (deposits.some((d) => d.reference.toLowerCase() === rechargeRef.trim().toLowerCase())) {
      showToast('error', 'This payment reference has already been submitted.');
      return;
    }

    setSubmittingRecharge(true);
    try {
      const rec: DepositRecord = {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        userPhone: currentUser.phone,
        method: rechargeMethod,
        amount: Math.round(amt * 100) / 100,
        reference: rechargeRef.trim(),
        receiptName: receiptFileName,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const tx: TransactionRecord = {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        type: 'deposit',
        amount: rec.amount,
        netAmount: rec.amount,
        status: 'pending',
        description: `${rechargeMethod} Recharge (${rec.reference}) — Under 30-min verification`,
        createdAt: rec.createdAt,
      };

      if (supabase) {
        await supabase.from('deposits').insert({
          id: rec.id,
          user_id: currentUser.id,
          method: rec.method,
          amount: rec.amount,
          reference_code: rec.reference,
          receipt_url: rec.receiptName,
          status: 'pending',
        });
      }

      setDeposits((prev) => [rec, ...prev]);
      setTransactions((prev) => [tx, ...prev]);
      setRechargeAmount('');
      setRechargeRef('');
      setReceiptFileName('');
      showToast('success', 'Recharge submitted. Manual verification completes within 30 minutes.');
    } finally {
      setSubmittingRecharge(false);
    }
  };
         const [selectedVipForModal, setSelectedVipForModal] = useState<VipLevel | null>(null);
  const [acceptedVipTerms, setAcceptedVipTerms] = useState(false);

  const handleActivateVip = async (vip: VipLevel) => {
    if (!currentUser || !requireOnline()) return;
    if (!acceptedVipTerms) {
      showToast('error', 'Please confirm the financial risk and terms disclosure first.');
      return;
    }
    const alreadyActive = vipPurchases.some(
      (p) => p.userId === currentUser.id && p.level === vip.level && p.status === 'active'
    );
    if (alreadyActive) {
      showToast('error', `${vip.name} is already active on your account.`);
      return;
    }
    if (currentWallet.availableBalance < vip.price) {
      showToast(
        'error',
        `Insufficient verified balance (${formatEtb(currentWallet.availableBalance)}). Recharge at least ${formatEtb(vip.price)}.`
      );
      setSelectedVipForModal(null);
      setActiveTab('recharge');
      return;
    }

    const { commissionAmount, dailyIncome } = calcVipMetrics(
      vip.price,
      vip.days,
      platformSettings.commissionRate
    );
    const now = new Date();
    const expires = new Date(now.getTime() + vip.days * 24 * 60 * 60 * 1000);

    const purchase: ActiveVip = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      level: vip.level,
      name: vip.name,
      price: vip.price,
      days: vip.days,
      commissionAmount,
      dailyIncome,
      activatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      status: 'active',
    };

    const tx: TransactionRecord = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      type: 'vip_purchase',
      amount: -vip.price,
      netAmount: -vip.price,
      status: 'completed',
      description: `Activated ${vip.name} (${vip.vehicleName} • ${vip.days} Days)`,
      createdAt: now.toISOString(),
    };

    if (supabase) {
      await supabase.from('vip_purchases').insert({
        id: purchase.id,
        user_id: currentUser.id,
        vip_level: vip.level,
        package_price: vip.price,
        income_days: vip.days,
        commission_rate: platformSettings.commissionRate,
        commission_amount: commissionAmount,
        daily_income: dailyIncome,
        status: 'active',
        activated_at: purchase.activatedAt,
        expires_at: purchase.expiresAt,
      });
    }

    setWallets((prev) => ({
      ...prev,
      [currentUser.id]: {
        ...currentWallet,
        availableBalance: Math.round((currentWallet.availableBalance - vip.price) * 100) / 100,
      },
    }));
    setVipPurchases((prev) => [purchase, ...prev]);
    setTransactions((prev) => [tx, ...prev]);
    setSelectedVipForModal(null);
    setAcceptedVipTerms(false);
    showToast('success', `${vip.name} activated! Daily yield: ${formatEtb(dailyIncome)}`);
  };
        const handleClaimDailyVipIncome = (vip: ActiveVip) => {
    if (!currentUser || !requireOnline()) return;
    const today = todayKey();
    if (vip.lastCreditedDate === today) {
      showToast('error', 'Today’s 24-hour VIP income has already been credited.');
      return;
    }
    if (new Date(vip.expiresAt).getTime() <= Date.now()) {
      showToast('error', 'This VIP contract has expired.');
      return;
    }

    const updatedBalance = Math.round((currentWallet.availableBalance + vip.dailyIncome) * 100) / 100;
    const updatedEarned = Math.round((currentWallet.totalEarned + vip.dailyIncome) * 100) / 100;

    setVipPurchases((prev) =>
      prev.map((item) => (item.id === vip.id ? { ...item, lastCreditedDate: today } : item))
    );
    setWallets((prev) => ({
      ...prev,
      [currentUser.id]: {
        ...currentWallet,
        availableBalance: updatedBalance,
        totalEarned: updatedEarned,
      },
    }));
    setTransactions((prev) => [
      {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        type: 'daily_income',
        amount: vip.dailyIncome,
        netAmount: vip.dailyIncome,
        status: 'completed',
        description: `${vip.name} 24-Hour Daily Income Credit`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    showToast('success', `Credited ${formatEtb(vip.dailyIncome)} from ${vip.name}.`);
  };

  const userCheckins = currentUser ? checkins[currentUser.id] || [] : [];
  const checkedInToday = userCheckins.includes(todayKey());

  const handleDailyCheckin = () => {
    if (!currentUser || !requireOnline()) return;
    const today = todayKey();
    if (checkedInToday) {
      showToast('error', 'You have already claimed today’s check-in reward.');
      return;
    }
    const reward = platformSettings.dailyCheckinReward;
    setCheckins((prev) => ({
      ...prev,
      [currentUser.id]: [today, ...(prev[currentUser.id] || [])],
    }));
    setWallets((prev) => ({
      ...prev,
      [currentUser.id]: {
        ...currentWallet,
        availableBalance: Math.round((currentWallet.availableBalance + reward) * 100) / 100,
        totalEarned: Math.round((currentWallet.totalEarned + reward) * 100) / 100,
      },
    }));
    setTransactions((prev) => [
      {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        type: 'daily_checkin',
        amount: reward,
        netAmount: reward,
        status: 'completed',
        description: `Daily Check-in Reward (${today})`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    showToast('success', `Daily check-in complete! +${formatEtb(reward)} credited.`);
  };
                                         const [withdrawMethod, setWithdrawMethod] = useState<'CBE' | 'Telebirr'>('CBE');
  const [withdrawAcctNum, setWithdrawAcctNum] = useState('');
  const [withdrawAcctName, setWithdrawAcctName] = useState('');
  const [withdrawAmountInput, setWithdrawAmountInput] = useState('');

  const parsedWithdrawAmt = parseFloat(withdrawAmountInput) || 0;
  const calculatedWithdrawFee =
    Math.round(parsedWithdrawAmt * platformSettings.withdrawalFeeRate * 100) / 100;
  const calculatedNetPayment =
    Math.round((parsedWithdrawAmt - calculatedWithdrawFee) * 100) / 100;

  const handleSaveWithdrawalAccount = () => {
    if (!currentUser || !withdrawAcctNum.trim() || !withdrawAcctName.trim()) {
      showToast('error', 'Enter both account number and account holder name.');
      return;
    }
    const list = savedWithdrawAccounts[currentUser.id] || [];
    setSavedWithdrawAccounts((prev) => ({
      ...prev,
      [currentUser.id]: [
        ...list,
        {
          method: withdrawMethod,
          accountNumber: withdrawAcctNum.trim(),
          accountName: withdrawAcctName.trim(),
        },
      ],
    }));
    showToast('success', `${withdrawMethod} withdrawal account saved.`);
  };

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !requireOnline()) return;

    if (parsedWithdrawAmt < platformSettings.minWithdrawal) {
      showToast(
        'error',
        `Minimum withdrawal amount is ${formatEtb(platformSettings.minWithdrawal)}.`
      );
      return;
    }
    if (parsedWithdrawAmt > currentWallet.availableBalance) {
      showToast('error', 'Requested amount exceeds your verified available cash balance.');
      return;
    }
    if (!withdrawAcctNum.trim() || !withdrawAcctName.trim()) {
      showToast('error', 'Enter your withdrawal account number and account name.');
      return;
    }
    const hasPendingWithdrawal = withdrawals.some(
      (w) => w.userId === currentUser.id && w.status === 'pending'
    );
    if (hasPendingWithdrawal) {
      showToast('error', 'You already have a pending withdrawal request awaiting verification.');
      return;
    }

    const reqRecord: WithdrawalRecord = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      userPhone: currentUser.phone,
      method: withdrawMethod,
      accountNumber: withdrawAcctNum.trim(),
      accountName: withdrawAcctName.trim(),
      requestedAmount: Math.round(parsedWithdrawAmt * 100) / 100,
      feeAmount: calculatedWithdrawFee,
      netAmount: calculatedNetPayment,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      await supabase.from('withdrawals').insert({
        id: reqRecord.id,
        user_id: currentUser.id,
        method: reqRecord.method,
        account_number: reqRecord.accountNumber,
        account_name: reqRecord.accountName,
        requested_amount: reqRecord.requestedAmount,
        withdrawal_fee: reqRecord.feeAmount,
        net_payment: reqRecord.netAmount,
        status: 'pending',
      });
    }

    setWallets((prev) => ({
      ...prev,
      [currentUser.id]: {
        ...currentWallet,
        availableBalance:
          Math.round((currentWallet.availableBalance - reqRecord.requestedAmount) * 100) / 100,
      },
    }));
    setWithdrawals((prev) => [reqRecord, ...prev]);
    setTransactions((prev) => [
      {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        type: 'withdrawal',
        amount: -reqRecord.requestedAmount,
        fee: reqRecord.feeAmount,
        netAmount: reqRecord.netAmount,
        status: 'pending',
        description: `Withdrawal to ${reqRecord.method} (${reqRecord.accountNumber}) • Net ${formatEtb(reqRecord.netAmount)}`,
        createdAt: reqRecord.createdAt,
      },
      ...prev,
    ]);
    setWithdrawAmountInput('');
    showToast(
      'success',
      `Withdrawal submitted! Net payout: ${formatEtb(reqRecord.netAmount)} after 15% fee.`
    );
  };
         const handleVehicleOrder = (ev: VehicleItem) => {
    if (!currentUser || !requireOnline()) return;
    const newOrder: VehicleOrder = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      vehicleId: ev.id,
      vehicleName: ev.name,
      listedPriceEtb: ev.priceEtb,
      status: 'pending_confirmation',
      createdAt: new Date().toISOString(),
    };
    setVehicleOrders((prev) => [newOrder, ...prev]);
    setTransactions((prev) => [
      {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        type: 'vehicle_order',
        amount: 0,
        netAmount: 0,
        status: 'pending',
        description: `EV Purchase Reservation: ${ev.name} (Price confirmation required)`,
        createdAt: newOrder.createdAt,
      },
      ...prev,
    ]);
    showToast('success', `Order inquiry submitted for ${ev.name}. Specialist will confirm final price.`);
  };

  const addAudit = (action: string, details: string) => {
    if (!currentUser) return;
    setAuditLogs((prev) => [
      {
        id: crypto.randomUUID(),
        actor: currentUser.phone,
        action,
        details,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleAdminDepositDecision = (dep: DepositRecord, decision: 'approved' | 'rejected') => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (dep.status !== 'pending') return;

    setDeposits((prev) =>
      prev.map((d) => (d.id === dep.id ? { ...d, status: decision } : d))
    );

    if (decision === 'approved') {
      const targetWallet = wallets[dep.userId] || {
        availableBalance: 0,
        promoBonus: platformSettings.promoBonusAmount,
        promoUnlocked: false,
        totalEarned: 0,
        totalWithdrawn: 0,
      };
      setWallets((prev) => ({
        ...prev,
        [dep.userId]: {
          ...targetWallet,
          availableBalance: Math.round((targetWallet.availableBalance + dep.amount) * 100) / 100,
        },
      }));
    }

    setTransactions((prev) =>
      prev.map((t) =>
        t.description.includes(dep.reference) ? { ...t, status: decision } : t
      )
    );
    addAudit(`DEPOSIT_${decision.toUpperCase()}`, `${dep.method} ${formatEtb(dep.amount)} (${dep.reference})`);
    showToast('success', `Deposit ${decision}.`);
  };

  const handleAdminWithdrawalDecision = (
    wd: WithdrawalRecord,
    decision: 'approved' | 'paid' | 'rejected'
  ) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (wd.status === 'paid' || wd.status === 'rejected') return;

    setWithdrawals((prev) =>
      prev.map((w) => (w.id === wd.id ? { ...w, status: decision } : w))
    );

    if (decision === 'rejected') {
      const targetWallet = wallets[wd.userId];
      if (targetWallet) {
        setWallets((prev) => ({
          ...prev,
          [wd.userId]: {
            ...targetWallet,
            availableBalance:
              Math.round((targetWallet.availableBalance + wd.requestedAmount) * 100) / 100,
          },
        }));
      }
    } else if (decision === 'paid') {
      const targetWallet = wallets[wd.userId];
      if (targetWallet) {
        setWallets((prev) => ({
          ...prev,
          [wd.userId]: {
            ...targetWallet,
            totalWithdrawn:
              Math.round((targetWallet.totalWithdrawn + wd.netAmount) * 100) / 100,
          },
        }));
      }
    }

    addAudit(
      `WITHDRAWAL_${decision.toUpperCase()}`,
      `${wd.userPhone} • Requested ${formatEtb(wd.requestedAmount)} • Net ${formatEtb(wd.netAmount)}`
    );
    showToast('success', `Withdrawal marked as ${decision}.`);
  };

  const myVips = useMemo(
    () => (currentUser ? vipPurchases.filter((v) => v.userId === currentUser.id) : []),
    [currentUser, vipPurchases]
  );
  const myDeposits = useMemo(
    () => (currentUser ? deposits.filter((d) => d.userId === currentUser.id) : []),
    [currentUser, deposits]
  );
  const myWithdrawals = useMemo(
    () => (currentUser ? withdrawals.filter((w) => w.userId === currentUser.id) : []),
    [currentUser, withdrawals]
  );
  const myTransactions = useMemo(
    () => (currentUser ? transactions.filter((t) => t.userId === currentUser.id) : []),
    [currentUser, transactions]
  );
  const myTeam = useMemo(
    () =>
      currentUser
        ? users.filter((u) => u.referredBy && u.referredBy === currentUser.referralCode)
        : [],
    [currentUser, users]
  );

  const inviteUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://gtep-ev.pages.dev';
    return currentUser ? `${origin}/?ref=${currentUser.referralCode}` : origin;
  }, [currentUser]);

  const OfflineBanner = !isOnline ? (
    <div className="sticky top-0 z-50 bg-red-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>No internet connection detected. G TEP requires an active internet connection to operate.</span>
    </div>
  ) : null;

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900 flex flex-col">
        {OfflineBanner}
        {toast && (
          <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 px-4 py-3 rounded-xl shadow-xl bg-[#0B1426] text-emerald-300 text-sm font-medium">
            {toast.text}
          </div>
        )}
        <header className="bg-[#0B1426] text-white px-5 py-6 border-b border-amber-500/30">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-[#0B1426] font-black text-xl">
                G
              </div>
              <div>
                <h1 className="text-xl font-extrabold">G TEP</h1>
                <p className="text-xs text-slate-300">Electric Mobility & Digital Earnings</p>
              </div>
            </div>
            <span className="text-xs text-emerald-400 font-semibold">{isOnline ? 'Online' : 'Offline'}</span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 flex items-start justify-center">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-3 bg-[#0B1426] p-1.5 gap-1">
              {(['login', 'register', 'forgot'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setAuthMode(mode);
                    setOtpSent(false);
                    setOtpInput('');
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold uppercase ${
                    authMode === mode
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-[#0B1426]'
                      : 'text-slate-300'
                  }`}
                >
                  {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Register' : 'Reset'}
                </button>
              ))}
            </div>

            <form
              onSubmit={
                authMode === 'login'
                  ? handleLogin
                  : authMode === 'register'
                  ? handleRegister
                  : handleResetPassword
              }
              className="p-6 space-y-4"
            >
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your legal full name"
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {(authMode === 'register' || authMode === 'forgot') && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SMS OTP Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="6-digit code"
                      className="flex-1 px-3.5 py-3 rounded-xl border border-slate-300 text-sm font-mono"
                    />
                    <button
                      type="button"
                      disabled={otpCooldown > 0 || authLoading || !isOnline}
                      onClick={handleSendOtp}
                      className="px-4 py-3 rounded-xl bg-[#0B1426] text-amber-400 font-bold text-xs disabled:opacity-50"
                    >
                      {otpCooldown > 0 ? `Resend (${otpCooldown}s)` : 'Send OTP'}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Referral Code (Optional)</label>
                  <input
                    type="text"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value)}
                    placeholder="Enter inviter code"
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm uppercase"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || !isOnline}
                className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm disabled:opacity-50"
              >
                {authLoading ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Continue'}
              </button>

              <div className="pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                <span>Secure Session</span>
                <a href="https://t.me/Kvpn247" target="_blank" rel="noreferrer" className="font-bold text-[#0B1426]">
                  Support @Kvpn247
                </a>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {OfflineBanner}
      <header className="bg-[#0B1426] text-white px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 border-b border-amber-500/30">
        <div className="font-extrabold">G TEP • {currentUser.fullName}</div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-emerald-400">{formatEtb(currentWallet.availableBalance)}</span>
          <button onClick={handleLogout} className="px-2.5 py-1 rounded-lg bg-white/10 text-xs">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-2">
          <div className="text-xs font-mono truncate">{inviteUrl}</div>
          <button
            onClick={() => copyText('main_inv', inviteUrl, 'Invite link')}
            className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#0B1426] font-bold text-xs shrink-0"
          >
            {copiedKey === 'main_inv' ? 'Copied' : 'Copy Link'}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
          <div className="font-extrabold text-[#0B1426]">Official Deposit Accounts</div>
          <div>CBE: <strong>1000547016932</strong> — Kafalo Jilo</div>
          <div>Telebirr: <strong>0902616563</strong> — Jilo</div>
          <div className="pt-1">
            Support: <a href="https://t.me/Kvpn247" target="_blank" rel="noreferrer" className="text-sky-600 font-bold">@Kvpn247</a>
          </div>
        </div>
      </main>
    </div>
  );
      }
        
