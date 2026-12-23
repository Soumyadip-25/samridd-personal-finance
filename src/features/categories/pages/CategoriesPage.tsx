import { useState } from 'react';
import {
  Plus,
  Utensils,
  ShoppingCart,
  Home,
  Zap,
  Car,
  HeartPulse,
  ShoppingBag,
  Repeat,
  Plane,
  Briefcase,
  Laptop,
  TrendingUp,
  Key,
  RotateCcw,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { PREVIEW_CATEGORIES } from '@/features/workspace/data/previewData';

const ICON_MAP: Record<string, typeof Tag> = {
  Utensils,
  ShoppingCart,
  Home,
  Zap,
  Car,
  HeartPulse,
  ShoppingBag,
  Repeat,
  Plane,
  Briefcase,
  Laptop,
  TrendingUp,
  Key,
  RotateCcw,
};

export default function CategoriesPage() {
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const visible = PREVIEW_CATEGORIES.filter((c) => c.type === tab);
  const expenseCount = PREVIEW_CATEGORIES.filter((c) => c.type === 'expense').length;
  const incomeCount = PREVIEW_CATEGORIES.filter((c) => c.type === 'income').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Categories
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Organize income and expense tags isolated to this financial profile
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info('New Category modal will connect in the Categories phase.')}
          className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div
          className="inline-flex p-1 rounded-full"
          style={{ backgroundColor: '#EFE4D8', border: '1px solid #DFCFC0' }}
        >
          <button
            type="button"
            onClick={() => setTab('expense')}
            className="px-5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer"
            style={{
              backgroundColor: tab === 'expense' ? '#6E1D27' : 'transparent',
              color: tab === 'expense' ? '#FFFFFF' : '#5E4940',
            }}
          >
            Expenses ({expenseCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('income')}
            className="px-5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer"
            style={{
              backgroundColor: tab === 'income' ? '#15803D' : 'transparent',
              color: tab === 'income' ? '#FFFFFF' : '#5E4940',
            }}
          >
            Income ({incomeCount})
          </button>
        </div>
        <span className="samridd-pill-chip px-3 py-1 rounded-full text-[11px] font-semibold">
          Seeded from default_categories
        </span>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((cat) => {
          const Icon = ICON_MAP[cat.icon] ?? Tag;
          return (
            <div key={cat.name} className="samridd-card samridd-card-hover rounded-2xl p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                >
                  <Icon className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-bold truncate" style={{ color: '#2A1E1B' }}>
                    {cat.name}
                  </h3>
                  <p className="text-[11.5px]" style={{ color: '#786459' }}>
                    {cat.txnCount} {cat.txnCount === 1 ? 'entry' : 'entries'} this month
                  </p>
                </div>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <div className="text-[13.5px] font-extrabold" style={{ color: '#5F1620' }}>
                  {formatINR(cat.monthTotalPaise)}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#8A7366' }}>
                  Dec
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
