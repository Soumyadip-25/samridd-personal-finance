import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Plus, TrendingUp, ArrowUpRight, Layers, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { formatDisplayDate } from '@/lib/dates';
import {
  MONTHLY_CASHFLOW,
  PREVIEW_INCOME_STREAMS,
  PREVIEW_TRANSACTIONS,
} from '@/features/workspace/data/previewData';

const incomeChartData = MONTHLY_CASHFLOW.map((pt) => ({
  month: pt.month,
  income: Math.round(pt.incomePaise / 100),
}));

const incomeTxns = PREVIEW_TRANSACTIONS.filter((t) => t.type === 'income');
const avgMonthlyPaise = Math.round(
  MONTHLY_CASHFLOW.reduce((sum, pt) => sum + pt.incomePaise, 0) / MONTHLY_CASHFLOW.length
);

export default function IncomePage() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Income Analytics
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Filtered view of your unified ledger &middot; Verified inflow streams only
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info('Record Income modal will connect in the Ledger phase.')}
          className="px-5 py-2.5 rounded-full text-[13px] font-semibold text-white inline-flex items-center gap-1.5 shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
          style={{ background: 'linear-gradient(135deg, #16803C 0%, #11622E 100%)' }}
        >
          <Plus className="w-4 h-4" />
          <span>Record Income</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Monthly Average
            </span>
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(21,128,61,0.12)', color: '#15803D' }}
            >
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold tabular-nums" style={{ color: '#15803D' }}>
            {formatINR(avgMonthlyPaise)}
          </div>
          <span className="inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(21,128,61,0.12)', color: '#15803D' }}>
            6-month rolling mean
          </span>
        </div>

        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Primary Source
            </span>
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(110,29,39,0.1)', color: '#6E1D27' }}
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold" style={{ color: '#5F1620' }}>
            Salary <span className="text-[16px] font-bold">(86.6%)</span>
          </div>
          <span className="block mt-2 text-[11.5px]" style={{ color: '#786459' }}>
            Consistent monthly credit
          </span>
        </div>

        <div className="samridd-card samridd-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
              Active Streams
            </span>
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'rgba(180,83,9,0.12)', color: '#B45309' }}
            >
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[24px] font-extrabold" style={{ color: '#2A1E1B' }}>
            {PREVIEW_INCOME_STREAMS.length} Sources
          </div>
          <span className="block mt-2 text-[11.5px]" style={{ color: '#786459' }}>
            Salary, freelance &amp; passive interest
          </span>
        </div>
      </div>

      {/* Chart + Stream Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 samridd-card rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
              Monthly Inflow History
            </h2>
            <p className="text-[12px]" style={{ color: '#756056' }}>
              Total recorded income across all sources
            </p>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeChartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 4" stroke="#E6D7C9" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#6E5A50', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#6E5A50', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(21,128,61,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#FFFDF9',
                    border: '1px solid #D6C3B3',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [formatINR(Math.round(value * 100)), 'Income']}
                />
                <Bar dataKey="income" fill="#15803D" radius={[8, 8, 2, 2]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 samridd-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
              Inflow Streams
            </h2>
            <p className="text-[12px]" style={{ color: '#756056' }}>
              Contribution share for December
            </p>
          </div>

          <div className="space-y-3.5">
            {PREVIEW_INCOME_STREAMS.map((stream) => (
              <div
                key={stream.id}
                className="p-3.5 rounded-xl"
                style={{ backgroundColor: '#F5ECE2', border: '1px solid #E2D1C1' }}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div>
                    <div className="text-[13.5px] font-bold" style={{ color: '#2A1E1B' }}>
                      {stream.source}
                    </div>
                    <div className="text-[11px]" style={{ color: '#786459' }}>
                      {stream.cadence}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[14px] font-extrabold" style={{ color: stream.color }}>
                      {formatINR(stream.amountPaise)}
                    </div>
                    <div className="text-[10.5px] font-semibold" style={{ color: '#6E5A50' }}>
                      {stream.sharePct}% share
                    </div>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#E3D5C7' }}>
                  <div
                    className="h-1.5 rounded-full"
                    style={{ width: `${stream.sharePct}%`, backgroundColor: stream.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Income Credits */}
      <div className="samridd-card rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-3">
          <h2 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
            Recent Income Credits
          </h2>
        </div>
        <div className="divide-y" style={{ borderColor: '#EDE0D4' }}>
          {incomeTxns.map((txn) => (
            <div key={txn.id} className="samridd-row-hover flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'rgba(21,128,61,0.12)', color: '#15803D' }}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold" style={{ color: '#2A1E1B' }}>
                    {txn.title}
                  </div>
                  <div className="text-[11px] flex items-center gap-1.5" style={{ color: '#786459' }}>
                    <span>{txn.category}</span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDisplayDate(txn.date)}
                    </span>
                    <span>&bull;</span>
                    <span>{txn.method}</span>
                  </div>
                </div>
              </div>
              <span className="text-[14px] font-extrabold tabular-nums shrink-0" style={{ color: '#15803D' }}>
                +{formatINR(txn.amountPaise)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
