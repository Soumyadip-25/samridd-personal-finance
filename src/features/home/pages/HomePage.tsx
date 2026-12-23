import { Link, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  PieChart as PieChartIcon,
  Plus,
  ArrowRight,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { formatDisplayDate, getFinancialYear, getTodayIST } from '@/lib/dates';
import { useAuth } from '@/app/providers/AuthProvider';
import {
  CATEGORY_BUDGETS,
  MONTHLY_CASHFLOW,
  PREVIEW_TRANSACTIONS,
} from '@/features/workspace/data/previewData';

const cashflowChartData = MONTHLY_CASHFLOW.map((pt) => ({
  month: pt.month,
  income: Math.round(pt.incomePaise / 100),
  expense: Math.round(pt.expensePaise / 100),
  incomePaise: pt.incomePaise,
  expensePaise: pt.expensePaise,
}));

const topCategories = CATEGORY_BUDGETS.slice(0, 5);
const totalSpentPaise = CATEGORY_BUDGETS.reduce((sum, item) => sum + item.amountPaise, 0);
const totalBudgetPaise = CATEGORY_BUDGETS.reduce((sum, item) => sum + item.budgetPaise, 0);
const budgetPct = Math.round((totalSpentPaise / totalBudgetPaise) * 1000) / 10;

export default function HomePage() {
  const { profileId } = useParams<{ profileId: string }>();
  const { user, profiles } = useAuth();
  const activeProfile =
    profiles.find((p) => p.id === profileId) ??
    profiles.find((p) => p.isDefault) ??
    profiles[0];
  const activeProfileId = activeProfile?.id ?? profileId ?? 'default';
  const fy = getFinancialYear(getTodayIST(), activeProfile?.financialYearStart ?? 4);
  const firstName = user?.fullName.split(' ')[0];

  const latest = MONTHLY_CASHFLOW[MONTHLY_CASHFLOW.length - 1] ?? {
    month: 'Dec',
    incomePaise: 15250000,
    expensePaise: 6410000,
    savingsPaise: 8840000,
  };
  const savingsRate = ((latest.savingsPaise / latest.incomePaise) * 100).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Hero Welcome Banner */}
      <section className="relative rounded-3xl overflow-hidden samridd-card p-6 sm:p-7">
        {/* Decorative Subtle Layered Corner Accent */}
        <svg
          className="pointer-events-none select-none absolute top-0 right-0 w-[220px] sm:w-[300px] h-full opacity-90"
          viewBox="0 0 300 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M300 0 H110 C155 48, 200 78, 245 110 C272 130, 288 152, 300 180 Z"
            fill="#F1DFD0"
            fillOpacity="0.65"
          />
          <path
            d="M300 0 H175 C208 42, 240 68, 272 95 C286 108, 294 126, 300 148 Z"
            fill="#D4B09B"
            fillOpacity="0.55"
          />
          <path
            d="M300 0 H232 C252 30, 274 52, 300 74 Z"
            fill="#6E1D27"
            fillOpacity="0.88"
          />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-cinzel font-bold uppercase tracking-[0.2em] mb-2" style={{ color: '#7D353E' }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeProfile?.name ?? 'Primary Profile'} &middot; {fy.fyLabel}</span>
            </div>
            <h1 className="font-serif font-bold text-[28px] sm:text-[34px] leading-tight tracking-[-0.01em]" style={{ color: '#5F1620' }}>
              {firstName ? `Welcome back, ${firstName}` : 'Financial Overview'}
            </h1>
            <p className="text-[13.5px] mt-1.5 max-w-xl" style={{ color: '#57423B' }}>
              {activeProfile?.description
                ? `${activeProfile.description} — here is your December snapshot at a glance.`
                : 'Your single unified INR ledger snapshot for December, showing cashflow, budgets, and recent activity.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => toast.info('Add Income form will connect when the Ledger API is enabled.')}
              className="samridd-btn-secondary px-4 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" style={{ color: '#15803D' }} />
              <span>Add Income</span>
            </button>
            <button
              type="button"
              onClick={() => toast.info('Add Expense form will connect when the Ledger API is enabled.')}
              className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4 Elevated KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Income */}
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Total Income
            </span>
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(21, 128, 61, 0.12)', color: '#15803D' }}
            >
              <TrendingUp className="w-4 h-4 stroke-[2.2]" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold tracking-tight tabular-nums" style={{ color: '#15803D' }}>
            {formatINR(latest.incomePaise)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11.5px] font-semibold" style={{ color: '#15803D' }}>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(21, 128, 61, 0.12)' }}>
              +1.7% vs Nov
            </span>
            <span className="font-normal" style={{ color: '#786459' }}>3 streams</span>
          </div>
        </div>

        {/* Expenses */}
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Total Expenses
            </span>
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(110, 29, 39, 0.11)', color: '#6E1D27' }}
            >
              <TrendingDown className="w-4 h-4 stroke-[2.2]" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold tracking-tight tabular-nums" style={{ color: '#6E1D27' }}>
            {formatINR(latest.expensePaise)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11.5px] font-semibold" style={{ color: '#15803D' }}>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(21, 128, 61, 0.12)' }}>
              -6.4% vs Nov
            </span>
            <span className="font-normal" style={{ color: '#786459' }}>incl. Moments</span>
          </div>
        </div>

        {/* Net Savings */}
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Net Savings
            </span>
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(180, 83, 9, 0.12)', color: '#B45309' }}
            >
              <Wallet className="w-4 h-4 stroke-[2.2]" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold tracking-tight tabular-nums" style={{ color: '#2A1E1B' }}>
            {formatINR(latest.savingsPaise)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-[11.5px] font-semibold" style={{ color: '#5F1620' }}>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full" style={{ backgroundColor: '#F1DFD0' }}>
              {savingsRate}% savings rate
            </span>
          </div>
        </div>

        {/* Budget Utilization */}
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-start justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Budget Used
            </span>
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(110, 29, 39, 0.1)', color: '#6E1D27' }}
            >
              <PieChartIcon className="w-4 h-4 stroke-[2.2]" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[24px] font-extrabold tracking-tight tabular-nums" style={{ color: '#2A1E1B' }}>
              {budgetPct}%
            </span>
            <span className="text-[11px] font-medium tabular-nums" style={{ color: '#786459' }}>
              of {formatINR(totalBudgetPaise)}
            </span>
          </div>
          <div className="w-full h-2 rounded-full mt-3 overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(budgetPct, 100)}%`,
                background: 'linear-gradient(90deg, #8B2B37 0%, #5F1620 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* Analytics Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 6-Month Cashflow Trend */}
        <div className="lg:col-span-7 samridd-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
                Cashflow Trend
              </h2>
              <p className="text-[12px]" style={{ color: '#756056' }}>
                Monthly income vs expenses (last 6 months)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1.5" style={{ color: '#15803D' }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#15803D' }} />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5" style={{ color: '#6E1D27' }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#6E1D27' }} />
                Expense
              </span>
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowChartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="samriddIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803D" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#15803D" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="samriddExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6E1D27" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#6E1D27" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="#E6D7C9" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6E5A50', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6E5A50', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF9',
                    border: '1px solid #D6C3B3',
                    borderRadius: '14px',
                    boxShadow: '0 12px 24px -10px rgba(92,38,38,0.22)',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    formatINR(Math.round(value * 100)),
                    name === 'income' ? 'Income' : 'Expense',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#15803D"
                  strokeWidth={2.5}
                  fill="url(#samriddIncomeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#6E1D27"
                  strokeWidth={2.5}
                  fill="url(#samriddExpenseGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Spending Donut */}
        <div className="lg:col-span-5 samridd-card rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="mb-3">
            <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
              Spending Mix
            </h2>
            <p className="text-[12px]" style={{ color: '#756056' }}>
              Top expense categories by share
            </p>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
            <div className="relative h-[185px] w-[185px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories}
                    dataKey="amountPaise"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {topCategories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFDF9',
                      border: '1px solid #D6C3B3',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => formatINR(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: '#7A655A' }}>
                  Total
                </span>
                <span className="text-[14px] font-extrabold tabular-nums" style={{ color: '#5F1620' }}>
                  {formatINR(totalSpentPaise)}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {topCategories.map((cat) => {
                const pct = Math.round((cat.amountPaise / totalSpentPaise) * 100);
                return (
                  <div key={cat.name} className="flex items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="truncate font-medium" style={{ color: '#3B2B27' }}>
                        {cat.name}
                      </span>
                    </div>
                    <span className="tabular-nums font-bold shrink-0" style={{ color: '#5F1620' }}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Ledger Activity + Budget Watch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Transactions */}
        <div className="lg:col-span-7 samridd-card rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3">
            <div>
              <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
                Recent Ledger Activity
              </h2>
              <p className="text-[12px]" style={{ color: '#756056' }}>
                Latest unified income &amp; expense entries
              </p>
            </div>
            <Link
              to={`/p/${activeProfileId}/transactions`}
              className="samridd-auth-link inline-flex items-center gap-1 text-[12.5px] font-bold hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y" style={{ borderColor: '#EDE0D4' }}>
            {PREVIEW_TRANSACTIONS.slice(0, 5).map((txn) => (
              <div
                key={txn.id}
                className="samridd-row-hover flex items-center justify-between gap-3 px-5 sm:px-6 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: txn.type === 'income' ? 'rgba(21,128,61,0.12)' : 'rgba(110,29,39,0.1)',
                      color: txn.type === 'income' ? '#15803D' : '#6E1D27',
                    }}
                  >
                    {txn.type === 'income' ? (
                      <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 stroke-[2.2]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13.5px] font-semibold" style={{ color: '#2A1E1B' }}>
                        {txn.title}
                      </span>
                      {txn.source === 'moment_payment' && (
                        <span
                          className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold"
                          style={{ backgroundColor: '#E7F3F1', color: '#0F766E' }}
                        >
                          <Wand2 className="w-2.5 h-2.5" />
                          Moment
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] flex items-center gap-1.5" style={{ color: '#786459' }}>
                      <span>{txn.category}</span>
                      <span>&bull;</span>
                      <span>{formatDisplayDate(txn.date)}</span>
                      <span className="hidden sm:inline">&bull;</span>
                      <span className="hidden sm:inline">{txn.method}</span>
                    </div>
                  </div>
                </div>

                <span
                  className="text-[13.5px] font-bold tabular-nums shrink-0"
                  style={{ color: txn.type === 'income' ? '#15803D' : '#6E1D27' }}
                >
                  {txn.type === 'income' ? '+' : '-'}
                  {formatINR(txn.amountPaise)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Watch */}
        <div className="lg:col-span-5 samridd-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
                  Budget Watch
                </h2>
                <p className="text-[12px]" style={{ color: '#756056' }}>
                  Monthly category pacing
                </p>
              </div>
              <Link
                to={`/p/${activeProfileId}/budget`}
                className="samridd-auth-link inline-flex items-center gap-1 text-[12.5px] font-bold hover:underline"
              >
                <span>Manage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {CATEGORY_BUDGETS.slice(0, 4).map((cat) => {
                const pct = Math.round((cat.amountPaise / cat.budgetPaise) * 100);
                const isOver = pct > 100;
                const isHigh = pct >= 90 && !isOver;
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="font-semibold" style={{ color: '#2E201D' }}>
                        {cat.name}
                      </span>
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="text-[11px]" style={{ color: '#756056' }}>
                          {formatINR(cat.amountPaise)} / {formatINR(cat.budgetPaise)}
                        </span>
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: isOver
                              ? 'rgba(185,28,28,0.12)'
                              : isHigh
                                ? 'rgba(180,83,9,0.12)'
                                : 'rgba(21,128,61,0.12)',
                            color: isOver ? '#B91C1C' : isHigh ? '#B45309' : '#15803D',
                          }}
                        >
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                          backgroundColor: isOver ? '#B91C1C' : cat.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="mt-5 p-3.5 rounded-xl flex items-center justify-between gap-3"
            style={{ backgroundColor: '#F3E8DC', border: '1px solid #DFCCB8' }}
          >
            <div className="text-[12px]" style={{ color: '#4A352E' }}>
              <span className="font-bold" style={{ color: '#5F1620' }}>Remaining limit:</span>{' '}
              <span className="tabular-nums font-semibold">
                {formatINR(totalBudgetPaise - totalSpentPaise)}
              </span>
            </div>
            <Link
              to={`/p/${activeProfileId}/moments`}
              className="text-[11.5px] font-bold whitespace-nowrap samridd-auth-link hover:underline"
            >
              View Moments &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
