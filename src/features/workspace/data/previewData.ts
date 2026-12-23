/**
 * Cohesive sample preview dataset (integer paise) used across workspace views
 * until live Supabase ledger queries (Phase P5) are connected.
 */

export interface MonthlyCashflowPoint {
  month: string;
  incomePaise: number;
  expensePaise: number;
  savingsPaise: number;
}

export interface CategorySpendPoint {
  name: string;
  amountPaise: number;
  budgetPaise: number;
  color: string;
  count: number;
}

export interface PreviewTransaction {
  id: string;
  date: string;
  title: string;
  category: string;
  categoryColor: string;
  type: 'income' | 'expense';
  method: 'UPI' | 'Card' | 'NetBanking' | 'Cash';
  amountPaise: number;
  source: 'manual' | 'moment_payment';
}

export interface PreviewIncomeStream {
  id: string;
  source: string;
  cadence: string;
  amountPaise: number;
  sharePct: number;
  color: string;
  lastReceived: string;
}

export interface PreviewCategory {
  name: string;
  type: 'expense' | 'income';
  color: string;
  icon: string;
  txnCount: number;
  monthTotalPaise: number;
}

export interface PreviewMoment {
  id: string;
  title: string;
  subtitle: string;
  targetDate: string;
  status: 'active' | 'planning' | 'completed';
  plannedPaise: number;
  paidPaise: number;
  itemsCount: number;
  accentColor: string;
}

export const MONTHLY_CASHFLOW: MonthlyCashflowPoint[] = [
  { month: 'Jul', incomePaise: 13800000, expensePaise: 7240000, savingsPaise: 6560000 },
  { month: 'Aug', incomePaise: 14200000, expensePaise: 7910000, savingsPaise: 6290000 },
  { month: 'Sep', incomePaise: 14600000, expensePaise: 6580000, savingsPaise: 8020000 },
  { month: 'Oct', incomePaise: 15500000, expensePaise: 8420000, savingsPaise: 7080000 },
  { month: 'Nov', incomePaise: 15000000, expensePaise: 6845050, savingsPaise: 8154950 },
  { month: 'Dec', incomePaise: 15250000, expensePaise: 6410000, savingsPaise: 8840000 },
];

export const CATEGORY_BUDGETS: CategorySpendPoint[] = [
  { name: 'Rent & Housing', amountPaise: 2400000, budgetPaise: 2400000, color: '#6E1D27', count: 1 },
  { name: 'Groceries', amountPaise: 1125000, budgetPaise: 1400000, color: '#15803D', count: 9 },
  { name: 'Food & Dining', amountPaise: 895000, budgetPaise: 800000, color: '#C2410C', count: 14 },
  { name: 'Transport & Fuel', amountPaise: 540000, budgetPaise: 700000, color: '#1D4ED8', count: 7 },
  { name: 'Utilities & Bills', amountPaise: 485050, budgetPaise: 600000, color: '#B45309', count: 4 },
  { name: 'Shopping', amountPaise: 680000, budgetPaise: 900000, color: '#9D174D', count: 5 },
  { name: 'Health & Medical', amountPaise: 320000, budgetPaise: 500000, color: '#0F766E', count: 2 },
  { name: 'Subscriptions', amountPaise: 400000, budgetPaise: 450000, color: '#6D28D9', count: 6 },
];

export const PREVIEW_TRANSACTIONS: PreviewTransaction[] = [
  {
    id: 'txn-1',
    date: '2026-12-22',
    title: 'Monthly Salary — Acme Systems',
    category: 'Salary',
    categoryColor: '#15803D',
    type: 'income',
    method: 'NetBanking',
    amountPaise: 13200000,
    source: 'manual',
  },
  {
    id: 'txn-2',
    date: '2026-12-21',
    title: 'Fresh Mart Organic Groceries',
    category: 'Groceries',
    categoryColor: '#15803D',
    type: 'expense',
    method: 'UPI',
    amountPaise: 245000,
    source: 'manual',
  },
  {
    id: 'txn-3',
    date: '2026-12-20',
    title: 'Goa Trip — Resort Advance',
    category: 'Travel',
    categoryColor: '#0F766E',
    type: 'expense',
    method: 'Card',
    amountPaise: 1200000,
    source: 'moment_payment',
  },
  {
    id: 'txn-4',
    date: '2026-12-19',
    title: 'UI Design Advisory Retainer',
    category: 'Freelance',
    categoryColor: '#0E7490',
    type: 'income',
    method: 'NetBanking',
    amountPaise: 1500000,
    source: 'manual',
  },
  {
    id: 'txn-5',
    date: '2026-12-18',
    title: 'Apartment Monthly Rent',
    category: 'Rent & Housing',
    categoryColor: '#6E1D27',
    type: 'expense',
    method: 'NetBanking',
    amountPaise: 2400000,
    source: 'manual',
  },
  {
    id: 'txn-6',
    date: '2026-12-16',
    title: 'Artisan Coffee & Brunch',
    category: 'Food & Dining',
    categoryColor: '#C2410C',
    type: 'expense',
    method: 'UPI',
    amountPaise: 142000,
    source: 'manual',
  },
  {
    id: 'txn-7',
    date: '2026-12-14',
    title: 'Electricity & Broadband Bill',
    category: 'Utilities & Bills',
    categoryColor: '#B45309',
    type: 'expense',
    method: 'UPI',
    amountPaise: 385050,
    source: 'manual',
  },
  {
    id: 'txn-8',
    date: '2026-12-11',
    title: 'FD Quarterly Interest Credit',
    category: 'Interest & Dividends',
    categoryColor: '#1D4ED8',
    type: 'income',
    method: 'NetBanking',
    amountPaise: 550000,
    source: 'manual',
  },
];

export const PREVIEW_INCOME_STREAMS: PreviewIncomeStream[] = [
  {
    id: 'inc-1',
    source: 'Salary',
    cadence: 'Monthly · 1st week',
    amountPaise: 13200000,
    sharePct: 86.6,
    color: '#15803D',
    lastReceived: '2026-12-22',
  },
  {
    id: 'inc-2',
    source: 'Freelance Consulting',
    cadence: 'Project-based',
    amountPaise: 1500000,
    sharePct: 9.8,
    color: '#0E7490',
    lastReceived: '2026-12-19',
  },
  {
    id: 'inc-3',
    source: 'Interest & Dividends',
    cadence: 'Quarterly',
    amountPaise: 550000,
    sharePct: 3.6,
    color: '#6E1D27',
    lastReceived: '2026-12-11',
  },
];

export const PREVIEW_CATEGORIES: PreviewCategory[] = [
  { name: 'Food & Dining', type: 'expense', color: '#C2410C', icon: 'Utensils', txnCount: 14, monthTotalPaise: 895000 },
  { name: 'Groceries', type: 'expense', color: '#15803D', icon: 'ShoppingCart', txnCount: 9, monthTotalPaise: 1125000 },
  { name: 'Rent & Housing', type: 'expense', color: '#6E1D27', icon: 'Home', txnCount: 1, monthTotalPaise: 2400000 },
  { name: 'Utilities & Bills', type: 'expense', color: '#B45309', icon: 'Zap', txnCount: 4, monthTotalPaise: 485050 },
  { name: 'Transport & Fuel', type: 'expense', color: '#1D4ED8', icon: 'Car', txnCount: 7, monthTotalPaise: 540000 },
  { name: 'Health & Medical', type: 'expense', color: '#0F766E', icon: 'HeartPulse', txnCount: 2, monthTotalPaise: 320000 },
  { name: 'Shopping', type: 'expense', color: '#9D174D', icon: 'ShoppingBag', txnCount: 5, monthTotalPaise: 680000 },
  { name: 'Subscriptions', type: 'expense', color: '#6D28D9', icon: 'Repeat', txnCount: 6, monthTotalPaise: 400000 },
  { name: 'Travel', type: 'expense', color: '#0E7490', icon: 'Plane', txnCount: 2, monthTotalPaise: 1200000 },
  { name: 'Salary', type: 'income', color: '#15803D', icon: 'Briefcase', txnCount: 1, monthTotalPaise: 13200000 },
  { name: 'Freelance', type: 'income', color: '#0E7490', icon: 'Laptop', txnCount: 1, monthTotalPaise: 1500000 },
  { name: 'Interest & Dividends', type: 'income', color: '#1D4ED8', icon: 'TrendingUp', txnCount: 1, monthTotalPaise: 550000 },
  { name: 'Rental Income', type: 'income', color: '#6D28D9', icon: 'Key', txnCount: 0, monthTotalPaise: 0 },
  { name: 'Refunds', type: 'income', color: '#B45309', icon: 'RotateCcw', txnCount: 0, monthTotalPaise: 0 },
];

export const PREVIEW_MOMENTS: PreviewMoment[] = [
  {
    id: 'mom-1',
    title: 'Goa Winter Retreat',
    subtitle: 'Flights, stay, local travel & dining fund',
    targetDate: '2027-01-18',
    status: 'active',
    plannedPaise: 4500000,
    paidPaise: 2450000,
    itemsCount: 6,
    accentColor: '#0F766E',
  },
  {
    id: 'mom-2',
    title: 'Home Office Upgrade',
    subtitle: 'Ergonomic desk, monitor arm & lighting',
    targetDate: '2027-03-10',
    status: 'planning',
    plannedPaise: 3200000,
    paidPaise: 850000,
    itemsCount: 4,
    accentColor: '#6E1D27',
  },
  {
    id: 'mom-3',
    title: 'Diwali Family Celebration',
    subtitle: 'Gifts, decor, sweets & family dinner',
    targetDate: '2026-11-08',
    status: 'completed',
    plannedPaise: 2800000,
    paidPaise: 2680000,
    itemsCount: 8,
    accentColor: '#B45309',
  },
];
