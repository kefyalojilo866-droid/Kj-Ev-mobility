import React, { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  Wallet,
  ShoppingBag,
  Send,
  Copy,
  Check,
  Home,
  Users,
  Package,
  Receipt,
  User,
  Bike,
  Car,
  Wrench,
  Building2,
  Cpu,
  BatteryCharging,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  Upload,
  FileCheck,
  ShieldCheck,
  Lock,
  ChevronRight,
  LogOut,
  Phone,
  Mail,
  Sparkles
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

type NavTab = 'home' | 'team' | 'packages' | 'records' | 'me';
type PaymentMethodType = 'CBE' | 'Telebirr';
type ReceiptStatus = 'Pending' | 'Approved' | 'Rejected';

interface PaymentRecord {
  id: string;
  referenceCode: string;
  paymentMethod: PaymentMethodType;
  amountEtb: number;
  transactionRef: string;
  purpose: string;
  receiptPreviewUrl?: string;
  status: ReceiptStatus;
  submittedAt: string;
  rejectionReason?: string;
  creditedOnce?: boolean;
}

interface EVCategory {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  description: string;
  highlights: string[];
}

interface EVProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: string;
  specs: string;
  description: string;
}

interface EVServicePackage {
  id: string;
  tier: string;
  price: number;
  durationDays: number;
  chargingCredits: string;
  serviceDiscount: string;
  perkTitle: string;
  description: string;
}

interface ActivePackage {
  id: string;
  tier: string;
  price: number;
  purchaseDate: string;
  expirationDate: string;
  status: 'Active' | 'Expired';
}

interface CartItem {
  product: EVProduct;
  quantity: number;
}

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

const PAYMENT_ACCOUNTS: Record<
  PaymentMethodType,
  { bankName: string; accountNumber: string; accountName: string }
> = {
  CBE: {
    bankName: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000492817364',
    accountName: 'KJ EV Mobility PLC'
  },
  Telebirr: {
    bankName: 'Ethio Telecom Telebirr',
    accountNumber: '0911223344',
    accountName: 'KJ EV Mobility'
  }
};

const EV_CATEGORIES: EVCategory[] = [
  {
    id: 'cat-1',
    title: 'Electric Scooters & Bikes',
    subtitle: 'Urban commuter & delivery two-wheelers',
    iconName: 'Bike',
    description: 'Zero-emission electric scooters and commuter bikes built for Addis Ababa city routes.',
    highlights: ['65–90 km real-world range', 'Removable lithium battery pack', 'Low daily operating cost']
  },
  {
    id: 'cat-2',
    title: 'Fast Charging Hubs',
    subtitle: 'DC & AC EV charging stations',
    iconName: 'Zap',
    description: 'Reliable public and fleet charging stations with smart load balancing.',
    highlights: ['Rapid top-up support', 'Surge & thermal protection', 'Fleet credit integration']
  },
  {
    id: 'cat-3',
    title: 'Passenger EVs & Taxis',
    subtitle: 'Modern electric sedans & ride-hailing cars',
    iconName: 'Car',
    description: 'Quiet, economical electric vehicles suited for daily commuters and ride-hailing drivers.',
    highlights: ['High torque & smooth drive', 'Reduced maintenance intervals', 'Regenerative braking']
  },
  {
    id: 'cat-4',
    title: 'Service & Diagnostics',
    subtitle: 'EV maintenance, tires & BMS checks',
    iconName: 'Wrench',
    description: 'Trained EV technicians for battery health diagnostics, brake service, and routine care.',
    highlights: ['Battery & inverter scan', 'Genuine replacement parts', 'Priority pass discounts']
  },
  {
    id: 'cat-5',
    title: 'Fleet & Commercial',
    subtitle: 'Corporate & delivery EV solutions',
    iconName: 'Building2',
    description: 'Scalable electric mobility packages for logistics teams, hotels, and enterprises.',
    highlights: ['Group rider discounts', 'Predictable ETB budgeting', 'Dedicated support']
  },
  {
    id: 'cat-6',
    title: 'Smart BMS & Controllers',
    subtitle: 'Controllers, displays & power electronics',
    iconName: 'Cpu',
    description: 'High-efficiency motor controllers, digital dashboards, and battery management units.',
    highlights: ['Over-current protection', 'Clear state-of-charge display', 'Tested compatibility']
  },
  {
    id: 'cat-7',
    title: 'Lithium Battery Packs',
    subtitle: 'Long-cycle LiFePO4 & NMC packs',
    iconName: 'BatteryCharging',
    description: 'Durable high-density battery packs engineered for longevity and thermal stability.',
    highlights: ['High cycle-life rating', 'Weather-sealed casing', 'Warranty-backed units']
  },
  {
    id: 'cat-8',
    title: 'Home & Wall Chargers',
    subtitle: 'Safe overnight AC charging units',
    iconName: 'PlugZap' as any,
    description: 'Compact wallbox and portable chargers for home garages and office parking.',
    highlights: ['Auto-stop when full', 'Easy wall mount setup', 'Weather-resistant build']
  }
];

const EV_CATALOG_PRODUCTS: EVProduct[] = [
  {
    id: 'prod-1',
    name: 'KJ Volt X1 Electric Commuter Scooter',
    category: 'Electric Scooters & Bikes',
    price: 145000,
    stock: 'In Stock',
    specs: '72V 32Ah • 75 km range • 60 km/h',
    description: 'Agile city electric scooter with dual disc brakes and digital instrument cluster.'
  },
  {
    id: 'prod-2',
    name: '72V 40Ah Lithium Battery Pack',
    category: 'Lithium Battery Packs',
    price: 68000,
    stock: 'In Stock',
    specs: 'LiFePO4 • Smart BMS • 2000+ cycles',
    description: 'High-cycle replacement or spare battery pack with built-in protection board.'
  },
  {
    id: 'prod-3',
    name: '7kW Smart EV Wallbox Charger',
    category: 'Home & Wall Chargers',
    price: 42000,
    stock: 'Limited Stock',
    specs: 'AC Type-2 • IP65 • Auto thermal cut-off',
    description: 'Reliable home and commercial wall charger with LED status indicators.'
  },
  {
    id: 'prod-4',
    name: 'Sine-Wave 2000W EV Motor Controller',
    category: 'Smart BMS & Controllers',
    price: 16500,
    stock: 'In Stock',
    specs: '48V–72V • Silent drive • Regen assist',
    description: 'Smooth acceleration controller with regenerative braking and fault diagnostics.'
  }
];
const VIP_SERVICE_PLANS: EVServicePackage[] = [
  {
    id: 'plan-1',
    tier: 'Rider Starter Pass',
    price: 2500,
    durationDays: 30,
    chargingCredits: '120 kWh Hub Credit',
    serviceDiscount: '10% Parts Off',
    perkTitle: '120 kWh Hub Credit + 10% Parts Off',
    description: 'Ideal for daily electric scooter and commuter riders using KJ charging hubs.'
  },
  {
    id: 'plan-2',
    tier: 'Pro Fleet Pass',
    price: 7500,
    durationDays: 60,
    chargingCredits: '400 kWh Hub Credit',
    serviceDiscount: '15% Service & Parts',
    perkTitle: '400 kWh Hub Credit + 15% Service',
    description: 'Built for delivery riders and fleet operators needing priority bay access and savings.'
  },
  {
    id: 'plan-3',
    tier: 'Enterprise EV Pass',
    price: 18000,
    durationDays: 90,
    chargingCredits: '1,100 kWh Hub Credit',
    serviceDiscount: '20% Full Care',
    perkTitle: '1,100 kWh Hub Credit + 20% Full Care',
    description: 'Comprehensive charging and diagnostic coverage for multi-vehicle EV operations.'
  }
];

function formatETB(amount: number): string {
  return `ETB ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [mobileInput, setMobileInput] = useState('0911002233');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [inviteCodeInput, setInviteCodeInput] = useState('KJEV2026');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [userPhone, setUserPhone] = useState('+251 911 002 233');
  const [userEmail, setUserEmail] = useState('rider@kjev.et');
  const [userReferralCode] = useState('KJEV-ADD-88');

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [storeCreditBalance, setStoreCreditBalance] = useState<number>(3500);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<EVCategory | null>(null);
  const [selectedCatalogFilter, setSelectedCatalogFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [cart, setCart] = useState<CartItem[]>([
    { product: EV_CATALOG_PRODUCTS[3], quantity: 1 }
  ]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('CBE');
  const [paymentPurpose, setPaymentPurpose] = useState('Store Credit Top-Up');
  const [depositAmount, setDepositAmount] = useState('1500');
  const [transactionRefInput, setTransactionRefInput] = useState('');
  const [receiptFilePreview, setReceiptFilePreview] = useState<string | null>(null);
  const [paymentSubmitMessage, setPaymentSubmitMessage] = useState('');
  const [currentRefCode, setCurrentRefCode] = useState('KJEV-90412');

  const [isAdminMode, setIsAdminMode] = useState(false);
  const [rejectingRecordId, setRejectingRecordId] = useState<string | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  const [myPackages, setMyPackages] = useState<ActivePackage[]>([
    {
      id: 'pkg-init-1',
      tier: 'Rider Starter Pass — 120 kWh Hub Credit + 10% Parts Off',
      price: 2500,
      purchaseDate: '2026-11-15',
      expirationDate: '2026-12-15',
      status: 'Active'
    }
  ]);

  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>([
    {
      id: 'rec-101',
      referenceCode: 'KJEV-88210',
      paymentMethod: 'CBE',
      amountEtb: 3500,
      transactionRef: 'FT2631184920',
      purpose: 'Store Credit Top-Up',
      status: 'Approved',
      submittedAt: '2026-11-14 09:20',
      creditedOnce: true
    },
    {
      id: 'rec-102',
      referenceCode: 'KJEV-88299',
      paymentMethod: 'Telebirr',
      amountEtb: 1500,
      transactionRef: 'BKL7741902',
      purpose: 'Store Credit Top-Up',
      status: 'Pending',
      submittedAt: '2026-12-07 18:45',
      creditedOnce: false
    }
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    showToast(`${label} copied!`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const cleanPhone = mobileInput.trim();
    if (!cleanPhone || cleanPhone.length < 9) {
      setAuthError('Please enter a valid mobile number (e.g. 0911223344).');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (authMode === 'register' && passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    setTimeout(() => {
      setUserPhone(cleanPhone.startsWith('+251') ? cleanPhone : `+251 ${cleanPhone}`);
      setUserEmail(`${cleanPhone.replace(/\D/g, '')}@kjev.et`);
      setIsAuthenticated(true);
      setAuthLoading(false);
      showToast(
        authMode === 'register'
          ? 'Account created! Welcome to KJ EV Mobility.'
          : 'Logged in to KJ EV Mobility.'
      );
    }, 450);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    setConfirmPasswordInput('');
    showToast('Logged out safely.');
  };

  const openPaymentModal = (purpose: string, defaultAmount: string) => {
    setPaymentPurpose(purpose);
    setDepositAmount(defaultAmount);
    setTransactionRefInput('');
    setReceiptFilePreview(null);
    setPaymentSubmitMessage('');
    setCurrentRefCode(`KJEV-${Math.floor(10000 + Math.random() * 90000)}`);
    setShowPaymentModal(true);
  };

  const handleReceiptFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptFilePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPaymentReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(depositAmount);
    if (!numericAmount || numericAmount < 50) {
      setPaymentSubmitMessage('Please enter a valid amount of at least ETB 50.');
      return;
    }
    if (!transactionRefInput.trim()) {
      setPaymentSubmitMessage('Please enter your CBE or Telebirr transaction ID.');
      return;
    }

    const newRecord: PaymentRecord = {
      id: `rec-${Date.now()}`,
      referenceCode: currentRefCode,
      paymentMethod: selectedMethod,
      amountEtb: numericAmount,
      transactionRef: transactionRefInput.trim(),
      purpose: paymentPurpose,
      receiptPreviewUrl: receiptFilePreview || undefined,
      status: 'Pending',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      creditedOnce: false
    };

    if (supabase) {
      await supabase.from('ev_payment_receipts').insert({
        reference_code: newRecord.referenceCode,
        payment_method: newRecord.paymentMethod,
        amount_etb: newRecord.amountEtb,
        transaction_ref: newRecord.transactionRef,
        purpose: newRecord.purpose,
        status: newRecord.status
      });
    }

    setPaymentRecords((prev) => [newRecord, ...prev]);
    setShowPaymentModal(false);
    setActiveTab('records');
    showToast('Payment receipt submitted for verification.');
  };

  const handleAdminApproveReceipt = async (record: PaymentRecord) => {
    if (record.creditedOnce || record.status === 'Approved') {
      showToast('This receipt was already credited.');
      return;
    }
    if (supabase) {
      await supabase.rpc('verify_ev_payment_receipt', {
        p_receipt_id: record.id,
        p_decision: 'Approved'
      });
    }
    setPaymentRecords((prev) =>
      prev.map((item) =>
        item.id === record.id
          ? { ...item, status: 'Approved', creditedOnce: true }
          : item
      )
    );
    setStoreCreditBalance((prev) => prev + record.amountEtb);
    showToast(`Approved ${formatETB(record.amountEtb)} and credited once.`);
  };

  const handleAdminRejectReceipt = async (recordId: string) => {
    const reason = rejectionReasonInput.trim() || 'Transaction reference could not be verified.';
    if (supabase) {
      await supabase.rpc('verify_ev_payment_receipt', {
        p_receipt_id: recordId,
        p_decision: 'Rejected',
        p_rejection_reason: reason
      });
    }
    setPaymentRecords((prev) =>
      prev.map((item) =>
        item.id === recordId ? { ...item, status: 'Rejected', rejectionReason: reason } : item
      )
    );
    setRejectingRecordId(null);
    setRejectionReasonInput('');
    showToast('Payment receipt marked as Rejected.');
  };

  const handlePurchasePlan = (plan: EVServicePackage) => {
    if (storeCreditBalance >= plan.price) {
      setStoreCreditBalance((prev) => prev - plan.price);
      const today = new Date();
      const exp = new Date(today);
      exp.setDate(today.getDate() + plan.durationDays);
      setMyPackages((prev) => [
        {
          id: `pkg-${Date.now()}`,
          tier: `${plan.tier} — ${plan.perkTitle}`,
          price: plan.price,
          purchaseDate: today.toISOString().slice(0, 10),
          expirationDate: exp.toISOString().slice(0, 10),
          status: 'Active'
        },
        ...prev
      ]);
      showToast(`${plan.tier} EV Service Pass activated!`);
      setActiveTab('packages');
    } else {
      openPaymentModal(`${plan.tier} EV Service Pass (${plan.durationDays} Days)`, String(plan.price));
    }
  };

  const addToCart = (product: EVProduct) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart.`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const cartTotalEtb = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    return EV_CATALOG_PRODUCTS.filter((prod) => {
      const matchesCat =
        selectedCatalogFilter === 'All' || prod.category === selectedCatalogFilter;
      const matchesSearch =
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prod.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [selectedCatalogFilter, searchQuery]);

  const renderCategoryIcon = (iconName: string) => {
    const props = { className: 'w-5 h-5 text-[#D4AF37]' };
    switch (iconName) {
      case 'Bike':
        return <Bike {...props} />;
      case 'Zap':
        return <Zap {...props} />;
      case 'Car':
        return <Car {...props} />;
      case 'Wrench':
        return <Wrench {...props} />;
      case 'Building2':
        return <Building2 {...props} />;
      case 'Cpu':
        return <Cpu {...props} />;
      default:
        return <BatteryCharging {...props} />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] text-[#0B192C] flex flex-col justify-center items-center px-5 py-10 font-sans">
        <div className="w-full max-w-md">
          <div className="text-center mb-7">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-[#0B192C] via-[#13294B] to-[#059669] flex items-center justify-center shadow-lg border border-[#D4AF37]/40">
              <Zap className="w-8 h-8 text-[#D4AF37]" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0B192C]">
              KJ EV MOBILITY
            </h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              Your Future, Your Electric Mobility.
            </p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6">
            <div className="grid grid-cols-2 bg-[#F1F5F9] p-1.5 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
                  authMode === 'login'
                    ? 'bg-white text-[#0B192C] shadow-sm'
                    : 'text-slate-500 hover:text-[#0B192C]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
                  authMode === 'register'
                    ? 'bg-white text-[#0B192C] shadow-sm'
                    : 'text-slate-500 hover:text-[#0B192C]'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
                  Mobile number
                </label>
                <input
                  type="tel"
                  placeholder="09xxxxxxxx"
                  value={mobileInput}
                  onChange={(e) => setMobileInput(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
                  {authMode === 'register' ? 'Create password' : 'Password'}
                </label>
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              {authMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
                      Confirm password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter password again"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0B192C] mb-1.5">
                      Fleet invitation code (optional)
                    </label>
                    <input
                      type="text"
                      value={inviteCodeInput}
                      onChange={(e) => setInviteCodeInput(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-semibold text-slate-700"
                    />
                  </div>
                </>
              )}

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#D97706] text-[#0B192C] font-extrabold text-sm tracking-wide shadow-md hover:brightness-105 transition"
              >
                {authLoading
                  ? 'PLEASE WAIT...'
                  : authMode === 'register'
                  ? 'CREATE ACCOUNT'
                  : 'LOGIN TO STOREFRONT'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsAuthenticated(true);
                  showToast('Entered KJ EV Mobility Storefront');
                }}
                className="text-xs font-bold text-[#059669] hover:underline"
              >
                Continue with Instant Store Demo →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0B192C] pb-24 font-sans">
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-[#0B192C] text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#D4AF37]/50 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B192C] to-[#059669] flex items-center justify-center shadow border border-[#D4AF37]/50">
              <Zap className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#0B192C] leading-none">
                KJ EV MOBILITY
              </h1>
              <span className="text-[11px] font-semibold text-[#059669]">
                Ethiopia EV Store & Charging Hub
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAdminMode(!isAdminMode)}
              className={`px-2.5 py-1.5 roun                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search scooters, batteries, chargers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {['All', ...EV_CATEGORIES.slice(0, 6).map((c) => c.title)].map((catName) => (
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
               <div className="space-y-3">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#059669]">
                          {product.category}
                        </span>
                        <h3 className="text-sm font-extrabold text-[#0B192C]">
                          {product.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">{product.specs}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold whitespace-nowrap">
                        {product.stock}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{product.description}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Store Price</span>
                        <span className="text-sm font-black text-[#0B192C]">
                          {formatETB(product.price)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="px-4 py-2 rounded-xl bg-[#0B192C] text-[#D4AF37] text-xs font-extrabold"
                      >
                        + Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-[#0B192C]">
                  EV Service & Charging Plans
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('packages')}
                  className="text-xs font-extrabold text-[#D97706] hover:underline"
                >
                  My packages &gt;
                </button>
              </div>

              <div className="space-y-3.5">
                {VIP_SERVICE_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/90 space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-black text-[#0B192C]">{plan.tier}</h3>
                        <p className="text-lg font-black text-[#1D4ED8] mt-0.5">
                          {formatETB(plan.price)}
                        </p>
                      </div>
                      <div className="px-3.5 py-1.5 rounded-2xl bg-[#0B192C] text-center">
                        <span className="block text-[9px] font-bold tracking-wider text-slate-300 uppercase">
                          DURATION
                        </span>
                        <span className="text-xs font-extrabold text-[#FBBF24]">
                          {plan.durationDays} Days
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 bg-slate-50 rounded-2xl p-3 border border-slate-100 divide-x divide-slate-200 text-center">
                      <div className="px-2">
                        <span className="block text-[11px] font-medium text-slate-500">
                          Charging Bundle
                        </span>
                        <span className="text-xs font-extrabold text-[#059669] mt-0.5 block">
                          {plan.chargingCredits}
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-[11px] font-medium text-slate-500">
                          Store Perk
                        </span>
                        <span className="text-xs font-extrabold text-[#0B192C] mt-0.5 block">
                          {plan.serviceDiscount}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600">{plan.description}</p>

                    <button
                      type="button"
                      onClick={() => handlePurchasePlan(plan)}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-[#0B192C] font-extrabold text-sm shadow-sm"
                    >
                      Purchase Pass
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 pt-1">
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#0B192C] flex items-center justify-center text-[#D4AF37]">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0B192C]">
                      Customer Support (@Kvpn247)
                    </h3>
                    <p className="text-[11px] text-slate-500">Official Telegram Support Desk</p>
                  </div>
                </div>
                <a
                  href="https://t.me/Kvpn247"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-2xl bg-[#0B192C] text-[#D4AF37] font-extrabold text-xs flex items-center justify-center gap-2"
                >
                  <span>Contact Customer Support</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-gradient-to-br from-[#0B192C] to-[#064E3B] rounded-3xl p-5 text-white shadow-md border border-[#D4AF37]/40 space-y-3">
                <h3 className="text-sm font-extrabold text-[#FBBF24]">
                  Official KJ EV Mobility Community
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Join our official Telegram group for announcements, platform updates, and EV discussions.
                </p>
                <a
                  href="https://t.me/+65O7Nnj3YyBlN2I8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-[#0B192C] font-extrabold text-xs flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Join Our Telegram Group</span>
                </a>
              </div>
            </section>
          </>
        )}

        {activeTab === 'team' && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-gradient-to-r from-[#0B192C] to-[#13294B] p-5 text-white shadow-lg border border-[#D4AF37]/40 grid grid-cols-2 divide-x divide-slate-700">
              <div className="pr-4">
                <span className="text-xs font-bold text-slate-300">Fleet Group Members</span>
                <p className="text-2xl font-black text-[#FBBF24] mt-1">3 / 10</p>
                <span className="text-[11px] text-slate-400">Active EV Riders</span>
              </div>
              <div className="pl-4">
                <span className="text-xs font-bold text-slate-300">Loyalty Discount</span>
                <p className="text-2xl font-black text-[#10B981] mt-1">10% OFF</p>
                <span className="text-[11px] text-slate-400">On Spare Parts</span>
              </div>
            </div>

            <div className="rounded-3xl bg-[#0B192C] p-5 text-white shadow-lg space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] text-[#0B192C] text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Share Fleet Loyalty Code</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl border border-dashed border-slate-600 bg-slate-900/60 text-center space-y-2">
                  <span className="block text-[11px] text-slate-400">Group Code</span>
                  <span className="block text-sm font-black text-[#FBBF24]">
                    {userReferralCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(userReferralCode, 'ref-code', 'Group Code')}
                    className="w-full py-2 rounded-xl bg-[#FBBF24] text-[#0B192C] text-xs font-extrabold flex items-center justify-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="p-3 rounded-2xl border border-slate-700 bg-slate-900/60 text-center space-y-2">
                  <span className="block text-[11px] text-slate-400">Store Invite Link</span>
                  <span className="block text-xs font-semibold text-slate-200 truncate px-1">
                    kjev.et/join/{userReferralCode}
                  </span>
                  <button
                    type="button"
                                          onClick={() => showToast('Group Code: ' + userReferralCode)}
                                          
                    className="w-full py-2 rounded-xl bg-[#FBBF24] text-[#0B192C] text-xs font-extrabold flex items-center justify-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'packages' && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-gradient-to-r from-[#0B192C] to-[#13294B] p-5 text-white shadow-lg">
              <h2 className="text-lg font-extrabold">My EV Packages</h2>
              <p className="text-xs text-slate-300 mt-1">
                Active charging passes and validity dates.
              </p>
            </div>
            <div className="space-y-3">
              {myPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#059669] text-[11px] font-extrabold">
                      {pkg.status}
                    </span>
                    <span className="text-xs font-black text-[#0B192C]">
                      {formatETB(pkg.price)}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0B192C]">{pkg.tier}</h3>
                  <div className="grid grid-cols-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>Purchased: {pkg.purchaseDate}</span>
                    <span className="text-right">Expires: {pkg.expirationDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-[#0B192C]">Payment Records</h2>
                <p className="text-xs text-slate-500">CBE & Telebirr receipts and status</p>
              </div>
              <button
                type="button"
                onClick={() => openPaymentModal('Store Credit Top-Up', '1500')}
                className="px-3.5 py-2 rounded-xl bg-[#059669] text-white text-xs font-extrabold shadow"
              >
                + New Deposit
              </button>
            </div>

            {isAdminMode && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-bold text-[#0B192C]">
                Admin Payment Verification Active — Approving credits the wallet once.
              </div>
            )}

            <div className="space-y-3">
              {paymentRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0B192C]">
                      {rec.referenceCode}
                    </span>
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

                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-700">
                        {rec.paymentMethod} • {rec.purpose}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Ref ID: <span className="font-mono font-bold">{rec.transactionRef}</span>
                      </p>
                    </div>
                    <span className="text-sm font-black text-[#0B192C]">
                      {formatETB(rec.amountEtb)}
                    </span>
                  </div>

                  {rec.receiptPreviewUrl && (
                    <img
                      src={rec.receiptPreviewUrl}
                      alt="Uploaded payment receipt"
                      className="w-full h-32 object-cover rounded-2xl border border-slate-200"
                    />
                  )}

                  {rec.status === 'Rejected' && rec.rejectionReason && (
                    <div className="p-2.5 rounded-xl bg-red-50 text-[11px] text-red-700 font-medium">
                      Reason: {rec.rejectionReason}
                    </div>
                  )}

                  {isAdminMode && rec.status === 'Pending' && (
                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      {rejectingRecordId === rec.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="Enter rejection reason..."
                            value={rejectionReasonInput}
                            onChange={(e) => setRejectionReasonInput(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-red-300 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdminRejectReceipt(rec.id)}
                              className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-extrabold"
                            >
                              Confirm Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectingRecordId(null)}
                              className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleAdminApproveReceipt(rec)}
                            className="py-2 rounded-xl bg-[#059669] text-white text-xs font-extrabold flex items-center justify-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve & Credit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingRecordId(rec.id)}
                            className="py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-extrabold flex items-center justify-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'me' && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-gradient-to-br from-[#0B192C] to-[#064E3B] p-5 text-white shadow-lg flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#D4AF37] text-[#0B192C] flex items-center justify-center font-black text-xl">
                KJ
              </div>
              <div><h2 className="text-base font-extrabold">KJ EV Customer</h2>
<p className="text-xs text-slate-300">Customer Dashboard</p>
Customer Dashboard
</p>
