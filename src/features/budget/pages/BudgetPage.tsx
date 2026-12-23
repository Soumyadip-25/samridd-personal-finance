import { Plus, Copy, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { CATEGORY_BUDGETS } from '@/features/workspace/data/previewData';

const totalBudgetPaise = CATEGORY_BUDGETS.reduce((sum, item) => sum + item.budgetPaise, 0);
const totalSpentPaise = CATEGORY_BUDGETS.reduce((sum, item) => sum + item.amountPaise, 0);
const remainingPaise = totalBudgetPaise - totalSpentPaise;
const overallPct = Math.round((totalSpentPaise / totalBudgetPaise) * 1000) / 10;

export default function BudgetPage() {
  const daysLeft = 8;
  const safeDailyPaise = Math.max(0, Math.round(remainingPaise / daysLeft));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Monthly Budgets
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Compare actual expenses against planned limits &middot; December 2026
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => toast.info('Copy Previous Month will activate once budget RPCs are wired.')}
            className="samridd-btn-secondary px-4 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Prev Month</span>
          </button>
          <button
            type="button"
            onClick={() => toast.info('Set Category Budget modal will activate in the Budgets phase.')}
            className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Set Budget</span>
          </button>
        </div>
      </div>

      {/* Hero Overall Budget Card */}
      <section className="samridd-card rounded-3xl p-6 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
                Overall Monthly Limit
              </span>
              <span className="text-[14px] font-bold tabular-nums" style={{ color: '#2A1E1B' }}>
                <span style={{ color: '#6E1D27' }}>{formatINR(totalSpentPaise)}</span> of{' '}
                {formatINR(totalBudgetPaise)}
              </span>
            </div>

            <div className="w-full h-3.5 rounded-full overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
              <div
                className="h-3.5 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(overallPct, 100)}%`,
                  background: 'linear-gradient(90deg, #8B2B37 0%, #5F1620 100%)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-semibold" style={{ color: '#5F1620' }}>
                {overallPct}% utilized across {CATEGORY_BUDGETS.length} categories
              </span>
              <span className="inline-flex items-center gap-1" style={{ color: '#786459' }}>
                <Clock className="w-3.5 h-3.5" />
                {daysLeft} days left in month
              </span>
            </div>
          </div>

          <div
            className="lg:col-span-4 rounded-2xl p-4 grid grid-cols-2 gap-3"
            style={{ backgroundColor: '#F3E8DC', border: '1px solid #DFCCB8' }}
          >
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
                Remaining
              </div>
              <div className="text-[18px] font-extrabold tabular-nums mt-0.5" style={{ color: '#15803D' }}>
                {formatINR(remainingPaise)}
              </div>
            </div>
            <div>
              <div className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
                Safe / Day
              </div>
              <div className="text-[18px] font-extrabold tabular-nums mt-0.5" style={{ color: '#5F1620' }}>
                {formatINR(safeDailyPaise)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Budgets Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATEGORY_BUDGETS.map((cat) => {
          const pct = Math.round((cat.amountPaise / cat.budgetPaise) * 100);
          const isOver = pct > 100;
          const isFull = pct === 100;
          const diff = cat.budgetPaise - cat.amountPaise;

          return (
            <div key={cat.name} className="samridd-card samridd-card-hover rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div>
                    <h3 className="text-[14.5px] font-bold" style={{ color: '#2A1E1B' }}>
                      {cat.name}
                    </h3>
                    <span className="text-[11px]" style={{ color: '#786459' }}>
                      {cat.count} {cat.count === 1 ? 'transaction' : 'transactions'}
                    </span>
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold"
                  style={{
                    backgroundColor: isOver
                      ? 'rgba(185,28,28,0.12)'
                      : isFull
                        ? 'rgba(180,83,9,0.12)'
                        : 'rgba(21,128,61,0.12)',
                    color: isOver ? '#B91C1C' : isFull ? '#B45309' : '#15803D',
                  }}
                >
                  {isOver ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3" />
                  )}
                  {isOver ? 'Over limit' : isFull ? 'At limit' : 'On track'}
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
                <div
                  className="h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(pct, 100)}%`,
                    backgroundColor: isOver ? '#B91C1C' : cat.color,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[12px] tabular-nums">
                <span style={{ color: '#5F4B43' }}>
                  <strong>{formatINR(cat.amountPaise)}</strong> of {formatINR(cat.budgetPaise)}
                </span>
                <span
                  className="font-bold"
                  style={{ color: isOver ? '#B91C1C' : '#15803D' }}
                >
                  {isOver ? `${formatINR(Math.abs(diff))} over` : `${formatINR(diff)} left`}
                </span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
