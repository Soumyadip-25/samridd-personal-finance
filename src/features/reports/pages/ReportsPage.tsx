import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { CATEGORY_BUDGETS, MONTHLY_CASHFLOW } from '@/features/workspace/data/previewData';

type RangeKey = '3m' | '6m';

export default function ReportsPage() {
  const [range, setRange] = useState<RangeKey>('6m');
  const slice = range === '3m' ? MONTHLY_CASHFLOW.slice(-3) : MONTHLY_CASHFLOW;

  const chartData = slice.map((pt) => ({
    month: pt.month,
    income: Math.round(pt.incomePaise / 100),
    expense: Math.round(pt.expensePaise / 100),
    savings: Math.round(pt.savingsPaise / 100),
  }));

  const totalIncomePaise = slice.reduce((s, p) => s + p.incomePaise, 0);
  const totalExpensePaise = slice.reduce((s, p) => s + p.expensePaise, 0);
  const totalSavingsPaise = totalIncomePaise - totalExpensePaise;
  const savingsRate = ((totalSavingsPaise / totalIncomePaise) * 100).toFixed(1);
  const totalCategorySpend = CATEGORY_BUDGETS.reduce((s, c) => s + c.amountPaise, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Financial Reports
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Period-aggregated performance across income, expenses &amp; net savings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex p-0.5 rounded-full"
            style={{ backgroundColor: '#EFE4D8', border: '1px solid #DFCFC0' }}
          >
            <button
              type="button"
              onClick={() => setRange('3m')}
              className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer"
              style={{
                backgroundColor: range === '3m' ? '#6E1D27' : 'transparent',
                color: range === '3m' ? '#FFFFFF' : '#5E4940',
              }}
            >
              Last 3 Months
            </button>
            <button
              type="button"
              onClick={() => setRange('6m')}
              className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer"
              style={{
                backgroundColor: range === '6m' ? '#6E1D27' : 'transparent',
                color: range === '6m' ? '#FFFFFF' : '#5E4940',
              }}
            >
              Last 6 Months
            </button>
          </div>
          <button
            type="button"
            onClick={() => toast.info('Report export will connect once report RPCs are active.')}
            className="samridd-btn-secondary px-4 py-2 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Summary</span>
          </button>
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="samridd-card rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Period Income
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1.5" style={{ color: '#15803D' }}>
            {formatINR(totalIncomePaise)}
          </div>
        </div>
        <div className="samridd-card rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Period Expenses
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1.5" style={{ color: '#6E1D27' }}>
            {formatINR(totalExpensePaise)}
          </div>
        </div>
        <div className="samridd-card rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Net Retained
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1.5" style={{ color: '#2A1E1B' }}>
            {formatINR(totalSavingsPaise)}
          </div>
        </div>
        <div className="samridd-card rounded-2xl p-5">
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Savings Rate
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-1.5" style={{ color: '#5F1620' }}>
            {savingsRate}%
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="samridd-card rounded-2xl p-5 sm:p-6">
          <h2 className="font-serif font-bold text-[18px] mb-1" style={{ color: '#5F1620' }}>
            Income vs Expense
          </h2>
          <p className="text-[12px] mb-4" style={{ color: '#756056' }}>
            Side-by-side monthly comparison
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 4" stroke="#E6D7C9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#6E5A50', fontSize: 12 }} axisLine={false} tickLine={false} />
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
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    formatINR(Math.round(value * 100)),
                    name === 'income' ? 'Income' : 'Expense',
                  ]}
                />
                <Bar dataKey="income" fill="#15803D" radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="expense" fill="#6E1D27" radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="samridd-card rounded-2xl p-5 sm:p-6">
          <h2 className="font-serif font-bold text-[18px] mb-1" style={{ color: '#5F1620' }}>
            Net Savings Trajectory
          </h2>
          <p className="text-[12px] mb-4" style={{ color: '#756056' }}>
            Surplus retained each month
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="samriddSavingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B45309" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#B45309" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="#E6D7C9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#6E5A50', fontSize: 12 }} axisLine={false} tickLine={false} />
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
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [formatINR(Math.round(value * 100)), 'Net Savings']}
                />
                <Area type="monotone" dataKey="savings" stroke="#B45309" strokeWidth={2.5} fill="url(#samriddSavingsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Spend Breakdown */}
      <div className="samridd-card rounded-2xl p-5 sm:p-6">
        <h2 className="font-serif font-bold text-[18px] mb-1" style={{ color: '#5F1620' }}>
          Category Breakdown
        </h2>
        <p className="text-[12px] mb-4" style={{ color: '#756056' }}>
          Share of total monthly spending
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
          {CATEGORY_BUDGETS.map((cat) => {
            const share = Math.round((cat.amountPaise / totalCategorySpend) * 100);
            return (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold" style={{ color: '#2A1E1B' }}>{cat.name}</span>
                  <span className="tabular-nums font-bold" style={{ color: '#5F1620' }}>
                    {formatINR(cat.amountPaise)} <span className="text-[11px] font-medium" style={{ color: '#786459' }}>({share}%)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
                  <div className="h-2 rounded-full" style={{ width: `${share}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
