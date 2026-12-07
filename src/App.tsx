import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home,
  Users,
  Package,
  Receipt,
  User,
  Wallet,
  ShoppingBag,
  Send,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  BatteryCharging,
  Car,
  Bike,
  Wrench,
  Cpu,
  Building2,
  ChevronRight,
  Upload,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  LogOut,
  Lock,
  Phone,
  Mail,
  Sparkles,
  FileCheck,
  Search,
  Plus,
  Minus,
  Trash2,
  X
} from 'lucide-react';

// ==========================================
// SUPABASE CONFIGURATION (Enjoyable_life)
// ==========================================
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ==========================================
// TYPES & INTERFACES
// ==========================================
type NavTab = 'home' | 'team' | 'packages' | 'records' | 'me';
type PaymentMethodType = 'CBE' | 'Telebirr';
type ReceiptStatus = 'Pending' | 'Approved' | 'Rejected';

interface EVServicePackage {
  id: string;
  tier: string;
  price: number;
  durationDays: number;
  perkTitle: string;
  chargingCredits: string;
  serviceDiscount: string;
  description: string;
}

interface EVProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  specs: string;
  stock: string;
  description: string;
}

interface EVCategoriesItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  iconName: string;
}

interface PurchasedPackage {
  id: string;
  tier: string;
  price: number;
  purchaseDate: string;
  expirationDate: string;
  status: 'Active' | 'Expired';
}

interface PaymentReceiptRecord {
  id: string;
  referenceCode: string;
  paymentMethod: PaymentMethodType;
  amountEtb: number;
  transactionRef: string;
  receiptPreviewUrl?: string;
  purpose: string;
  status: ReceiptStatus;
  rejectionReason?: string;
  creditedOnce: boolean;
  createdAt: string;
  customerPhone?: string;
}

interface CartItem {
  product: EVProduct;
  quantity: number;
}

// ==========================================
// STATIC DATA (ETHIOPIAN EV STOREFRONT)
// ==========================================
const PAYMENT_ACCOUNTS = {
  CBE: {
    bankName: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000547016932',
    accountName: 'Kefalo',
    badge: 'CBE Transfer'
  },
  Telebirr: {
    bankName: 'Telebirr Mobile Money',
    accountNumber: '0902616563',
    accountName: 'Jilo',
    badge: 'Telebirr Express'
  }
};

const VIP_SERVICE_PLANS: EVServicePackage[] = [
  {
    id: 'vip-1',
    tier: 'VIP 1',
    price: 700,
    durationDays: 10,
    perkTitle: 'Starter Scooter & Charging Pass',
    chargingCredits: '35 kWh Fast Charge',
    serviceDiscount: '5% Parts Discount',
    description: '10-day access to Addis Ababa partner charging stations and basic diagnostic checks.'
  },
  {
    id: 'vip-2',
    tier: 'VIP 2',
    price: 1500,
    durationDays: 10,
    perkTitle: 'Commuter E-Moto Care Pass',
    chargingCredits: '80 kWh Fast Charge',
    serviceDiscount: '8% Parts Discount',
    description: 'Priority battery swap bay access and brake/tire inspection for daily electric riders.'
  },
  {
    id: 'vip-3',
    tier: 'VIP 3',
    price: 3000,
    durationDays: 30,
    perkTitle: 'Monthly Urban EV Pass',
    chargingCredits: '175 kWh Fast Charge',
    serviceDiscount: '10% Parts Discount',
    description: 'Full 30-day fast-charging bundle plus scheduled firmware & controller diagnostics.'
  },
  {
    id: 'vip-4',
    tier: 'VIP 4',
    price: 6000,
    durationDays: 30,
    perkTitle: 'Pro Delivery Fleet Pass',
    chargingCredits: '380 kWh Fast Charge',
    serviceDiscount: '12% Parts Discount',
    description: 'Designed for commercial e-motorcycle and cargo tricycle operators needing rapid turnaround.'
  },
  {
    id: 'vip-5',
    tier: 'VIP 5',
    price: 12000,
    durationDays: 60,
    perkTitle: 'Executive Sedan Care Plan',
    chargingCredits: '800 kWh DC Fast Charge',
    serviceDiscount: '15% Parts Discount',
    description: '60-day DC fast-charging allowance, battery thermal health check, and roadside assistance.'
  },
  {
    id: 'vip-6',
    tier: 'VIP 6',
    price: 25000,
    durationDays: 60,
    perkTitle: 'Multi-Vehicle Business Pass',
    chargingCredits: '1,750 kWh DC Fast Charge',
    serviceDiscount: '18% Parts Discount',
    description: 'Covers up to 3 company EVs with dedicated charging slots and preventative maintenance.'
  },
  {
    id: 'vip-7',
    tier: 'VIP 7',
    price: 50000,
    durationDays: 90,
    perkTitle: 'Enterprise EV Hub Membership',
    chargingCredits: '3,600 kWh DC Fast Charge',
    serviceDiscount: '22% Parts Discount',
    description: '90-day high-volume energy bundle, priority spare parts reservation, and on-site technician support.'
  },
  {
    id: 'vip-8',
    tier: 'VIP 8',
    price: 100000,
    durationDays: 90,
    perkTitle: 'Platinum Fleet & Infrastructure Partner',
    chargingCredits: '7,500 kWh DC Fast Charge',
    serviceDiscount: '25% Parts Discount',
    description: 'Complete 90-day fleet energy allocation, charger installation consultation, and 24/7 dispatch.'
  }
];

const EV_CATEGORIES: EVCategoriesItem[] = [
  {
    id: 'cat-1',
    title: 'Electric Motorcycles',
    subtitle: 'High-torque urban & delivery bikes',
    description: 'Zero-emission electric motorcycles engineered for steep city gradients and commercial delivery routes.',
    highlights: ['72V Lithium-Ion Swappable Packs', 'Up to 130 km Range per Charge', 'Regenerative Braking'],
    iconName: 'Bike'
  },
  {
    id: 'cat-2',
    title: 'Electric Scooters',
    subtitle: 'Lightweight commuter mobility',
    description: 'Foldable and step-through electric scooters built for daily campus, office, and neighborhood commutes.',
    highlights: ['350W–1200W Hub Motors', 'Portable Home Charging', 'Smart App Lock'],
    iconName: 'Zap'
  },
  {
    id: 'cat-3',
    title: 'EV Batteries',
    subtitle: 'LiFePO4 & NMC battery modules',
    description: 'High-cycle-life lithium iron phosphate packs with smart BMS protection for two-wheelers and cars.',
    highlights: ['3,000+ Charge Cycles', 'Smart Thermal BMS', '2-Year Store Warranty'],
    iconName: 'BatteryCharging'
  },
  {
    id: 'cat-4',
    title: 'EV Charging Stations',
    subtitle: 'AC Wallboxes & DC Fast Chargers',
    description: 'Home, commercial, and fleet charging hardware compatible with GB/T, Type 2, and CCS2 standards.',
    highlights: ['7kW–22kW AC Wallboxes', '60kW–120kW DC Fast Units', 'RFID & Mobile Billing'],
    iconName: 'PlugZap'
  },
  {
    id: 'cat-5',
    title: 'Electric Cars',
    subtitle: 'Compact hatchbacks & family SUVs',
    description: 'Modern pure-electric passenger vehicles available for showroom reservation and fleet procurement.',
    highlights: ['400–520 km CLTC Range', 'CCS2 / GB/T Dual Port Support', 'Full Local Parts Support'],
    iconName: 'Car'
  },
  {
    id: 'cat-6',
    title: 'EV Spare Parts',
    subtitle: 'Controllers, motors, tires & brakes',
    description: 'Genuine OEM replacement components for electric scooters, motorcycles, and passenger EVs.',
    highlights: ['Sine-Wave Controllers', 'Brushless Hub Motors', 'Ceramic Brake Pads'],
    iconName: 'Wrench'
  },
  {
    id: 'cat-7',
    title: 'EV Infrastructure',
    subtitle: 'Solar carports & swap cabinets',
    description: 'Turnkey microgrid charging canopies and multi-bay battery swapping stations for commercial sites.',
    highlights: ['Solar-Hybrid Integration', '8-Slot Battery Swap Cabinets', 'Load Balancing'],
    iconName: 'Building2'
  },
  {
    id: 'cat-8',
    title: 'Advanced Electric Mobility',
    subtitle: 'Fleet telematics & smart BMS',
    description: 'GPS fleet tracking, remote battery diagnostics, and smart energy management software.',
    highlights: ['Real-Time State of Health', 'Geofencing & Anti-Theft', 'Energy Analytics'],
    iconName: 'Cpu'
  }
];

const EV_CATALOG_PRODUCTS: EVProduct[] = [
  {
    id: 'prod-1',
    name: 'KJ Urban Commuter Scooter S1',
    category: 'Electric Scooters',
    price: 42500,
    specs: '800W Motor • 65 km Range • 48V 20Ah',
    stock: 'In Stock (Addis Showroom)',
    description: 'Lightweight foldable commuter scooter with dual disc brakes and LED dashboard.'
  },
  {
    id: 'prod-2',
    name: 'KJ Cargo Pro Electric Motorcycle',
    category: 'Electric Motorcycles',
    price: 148000,
    specs: '3000W Mid-Drive • 125 km Range • Dual Battery',
    stock: 'In Stock',
    description: 'Heavy-duty electric motorcycle built for commercial courier fleets and steep hills.'
  },
  {
    id: 'prod-3',
    name: '72V 45Ah LiFePO4 Swappable Battery',
    category: 'EV Batteries',
    price: 54000,
    specs: '3,500 Cycles • Smart Bluetooth BMS',
    stock: 'In Stock',
    description: 'High-safety lithium iron phosphate pack compatible with KJ electric motorcycles.'
  },
  {
    id: 'prod-4',
    name: '7kW Smart AC Home Wallbox Charger',
    category: 'EV Charging Stations',
    price: 36500,
    specs: 'Type 2 / GB/T • IP65 Weatherproof • RFID',
    stock: 'In Stock',
    description: 'Wall-mounted residential and office charger with surge and earth-leakage protection.'
  },
  {
    id: 'prod-5',
    name: 'KJ City Compact EV Hatchback',
    category: 'Electric Cars',
    price: 1850000,
    specs: '405 km Range • 5 Seats • Fast Charge 30-80% in 35m',
    stock: 'Showroom Booking Open',
    description: 'Efficient 5-door electric city car with modern infotainment and local service warranty.'
  },
  {
    id: 'prod-6',
    name: '72V Sine-Wave Vector Controller Kit',
    category: 'EV Spare Parts',
    price: 11800,
    specs: '100A Peak • Waterproof Aluminum Housing',
    stock: 'In Stock',
    description: 'High-efficiency motor controller for smooth acceleration and regenerative braking.'
  }
];

// ==========================================
// HELPER UTILITIES
// ==========================================
const formatETB = (amount: number) =>
  `ETB ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const generateReferenceCode = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `KJ-PAY-${randomDigits}`;
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [mobileInput, setMobileInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [inviteCodeInput, setInviteCodeInput] = useState<string>('KJ18149398');
  const [authError, setAuthError] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // User Profile & Store Wallet State
  const [userPhone, setUserPhone] = useState<string>('0911234567');
  const [userEmail, setUserEmail] = useState<string>('customer@kjev.et');
  const [userReferralCode] = useState<string>('KJ126689');
  const [storeCreditBalance, setStoreCreditBalance] = useState<number>(200.0);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<EVCategoriesItem | null>(null);
  const [selectedCatalogFilter, setSelectedCatalogFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([
    { product: EV_CATALOG_PRODUCTS[3], quantity: 1 }
  ]);
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);

  // Packages & Orders State
  const [myPackages, setMyPackages] = useState<PurchasedPackage[]>([
    {
      id: 'pkg-init-1',
      tier: 'VIP 1 — Starter Charging Pass',
      price: 700,
      purchaseDate: '2026-12-01',
      expirationDate: '2026-12-11',
      status: 'Active'
    }
  ]);

  // Payment & Deposit Receipt State
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('CBE');
  const [depositAmount, setDepositAmount] = useState<string>('1500');
  const [transactionRefInput, setTransactionRefInput] = useState<string>('');
  const [paymentPurpose, setPaymentPurpose] = useState<string>('Store Credit Top-Up');
  const [receiptFilePreview, setReceiptFilePreview] = useState<string>('');
  const [currentRefCode, setCurrentRefCode] = useState<string>(generateReferenceCode());
  const [paymentSubmitMessage, setPaymentSubmitMessage] = useState<string>('');

  const [paymentRecords, setPaymentRecords] = useState<PaymentReceiptRecord[]>([
    {
      id: 'rec-101',
      referenceCode: 'KJ-PAY-482910',
      paymentMethod: 'CBE',
      amountEtb: 1500,
      transactionRef: 'FT2634098123',
      purpose: 'VIP 2 Service Pass Order',
      status: 'Pending',
      creditedOnce: false,
      createdAt: '2026-12-07 14:20',
      customerPhone: '0911234567'
    },
    {
      id: 'rec-100',
      referenceCode: 'KJ-PAY-391044',
      paymentMethod: 'Telebirr',
      amountEtb: 200,
      transactionRef: 'BKL9823410',
      purpose: 'Initial Store Credit',
      status: 'Approved',
      creditedOnce: true,
      createdAt: '2026-12-05 09:45',
      customerPhone: '0911234567'
    }
  ]);

  // Admin Rejection Modal State
  const [rejectingRecordId, setRejectingRecordId] = useState<string | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>('');

  // Clipboard & Toast Feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleCopy = (text: string, key: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    showToast(`${label} copied: ${text}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Check active Supabase session on mount
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setIsAuthenticated(true);
        setUserEmail(data.session.user.email || 'customer@kjev.et');
      }
    });
  }, []);

  // ==========================================
  // AUTH HANDLERS
  // ==========================================
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const cleanPhone = mobileInput.trim();
    if (!cleanPhone || cleanPhone.length < 9) {
      setAuthError('Please enter a valid Ethiopian mobile number (e.g. 09xxxxxxxx).');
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
    const derivedEmail = `${cleanPhone}@kjev.et`;

    try {
      if (supabase) {
        if (authMode === 'register') {
          const { error } = await supabase.auth.signUp({
            email: derivedEmail,
            password: passwordInput,
            options: {
              data: {
                phone: cleanPhone,
                referral_code: inviteCodeInput || null
              }
            }
          });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.signInWithPassword({
            email: derivedEmail,
            password: passwordInput
          });
          if (error) throw error;
        }
      }

      setUserPhone(cleanPhone);
      setUserEmail(derivedEmail);
      setIsAuthenticated(true);
      showToast(
        authMode === 'register'
          ? 'Account created! Welcome to KJ EV Mobility.'
          : 'Welcome back to KJ EV Mobility!'
      );
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setPasswordInput('');
    setConfirmPasswordInput('');
    showToast('Signed out safely.');
  };

  // ==========================================
  // PAYMENT SUBMISSION & ADMIN VERIFICATION
  // ==========================================
  const openPaymentModal = (purpose = 'Store Credit Top-Up', presetAmount = '1500') => {
    setPaymentPurpose(purpose);
    setDepositAmount(presetAmount);
    setCurrentRefCode(generateReferenceCode());
    setTransactionRefInput('');
    setReceiptFilePreview('');
    setPaymentSubmitMessage('');
    setShowPaymentModal(true);
  };

  const handleReceiptFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPaymentReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(depositAmount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setPaymentSubmitMessage('Please enter a valid ETB amount.');
      return;
    }
    if (!transactionRefInput.trim()) {
      setPaymentSubmitMessage('Please enter your CBE or Telebirr transaction reference ID.');
      return;
    }

    const newRecord: PaymentReceiptRecord = {
      id: `rec-${Date.now()}`,
      referenceCode: currentRefCode,
      paymentMethod: selectedMethod,
      amountEtb: numericAmount,
      transactionRef: transactionRefInput.trim(),
      receiptPreviewUrl: receiptFilePreview || undefined,
      purpose: paymentPurpose,
      status: 'Pending',
      creditedOnce: false,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      customerPhone: userPhone
    };

    if (supabase) {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        await supabase.from('ev_payment_receipts').insert({
          user_id: userData.user.id,
          reference_code: newRecord.referenceCode,
          payment_method: newRecord.paymentMethod,
          amount_etb: newRecord.amountEtb,
          transaction_ref: newRecord.transactionRef,
          purpose: newRecord.purpose,
          status: 'Pending',
          credited_once: false
        });
      }
    }

    setPaymentRecords((prev) => [newRecord, ...prev]);
    setShowPaymentModal(false);
    setActiveTab('records');
    showToast('Payment receipt submitted for manual admin verification.');
  };

  const handleAdminApproveReceipt = async (record: PaymentReceiptRecord) => {
    if (record.status !== 'Pending' || record.creditedOnce) {
      showToast('This receipt has already been processed.');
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

  
