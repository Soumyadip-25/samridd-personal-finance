import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { formatDisplayDate } from '@/lib/dates';
import { PREVIEW_TRANSACTIONS } from '@/features/workspace/data/previewData';

type TypeFilter = 'all' | 'income' | 'expense';

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(
    () => Array.from(new Set(PREVIEW_TRANSACTIONS.map((t) => t.category))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return PREVIEW_TRANSACTIONS.filter((txn) => {
      if (typeFilter !== 'all' && txn.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && txn.category !== categoryFilter) return false;
      if (
        query &&
        !txn.title.toLowerCase().includes(query) &&
        !txn.category.toLowerCase().includes(query) &&
        !txn.method.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, search, typeFilter]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, txn) => {
        if (txn.type === 'income') acc.income += txn.amountPaise;
        else acc.expense += txn.amountPaise;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filtered]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Transactions Ledger
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Single unified ledger &middot; Deterministic integer-paise INR
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => toast.info('CSV export will connect once live ledger queries are enabled.')}
            className="samridd-btn-secondary px-4 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => toast.info('New Transaction dialog will connect in the Ledger phase.')}
            className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Transaction</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="samridd-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="pointer-events-none w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: '#8A7366' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, category, method..."
              className="samridd-input w-full h-9 pl-9 pr-3 rounded-xl text-[13px]"
            />
          </div>

          <div
            className="inline-flex p-0.5 rounded-xl"
            style={{ backgroundColor: '#EFE4D8', border: '1px solid #DFCFC0' }}
          >
            {(['all', 'income', 'expense'] as const).map((tab) => {
              const active = typeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className="px-3 py-1 rounded-lg text-[12px] font-semibold capitalize transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? '#6E1D27' : 'transparent',
                    color: active ? '#FFFFFF' : '#5E4940',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="samridd-input h-9 px-3 rounded-xl text-[12.5px] font-medium cursor-pointer"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-[12px] tabular-nums">
          <span style={{ color: '#15803D' }} className="font-bold">
            +{formatINR(totals.income)}
          </span>
          <span style={{ color: '#B7A89A' }}>|</span>
          <span style={{ color: '#6E1D27' }} className="font-bold">
            -{formatINR(totals.expense)}
          </span>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="samridd-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-serif font-bold text-[18px]" style={{ color: '#5F1620' }}>
              No matching entries
            </p>
            <p className="text-[12.5px]" style={{ color: '#786459' }}>
              Try clearing your search or switching category filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className="text-[10.5px] uppercase tracking-wider font-bold"
                  style={{ backgroundColor: '#F3E8DC', color: '#6E5A50', borderBottom: '1px solid #DFCFC0' }}
                >
                  <th className="py-3 px-5">Entry</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Category</th>
                  <th className="py-3 px-4 hidden md:table-cell">Date</th>
                  <th className="py-3 px-4 hidden md:table-cell">Method</th>
                  <th className="py-3 px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: '#EDE0D4' }}>
                {filtered.map((txn) => (
                  <tr key={txn.id} className="samridd-row-hover">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor:
                              txn.type === 'income' ? 'rgba(21,128,61,0.12)' : 'rgba(110,29,39,0.1)',
                            color: txn.type === 'income' ? '#15803D' : '#6E1D27',
                          }}
                        >
                          {txn.type === 'income' ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13.5px] font-semibold" style={{ color: '#2A1E1B' }}>
                              {txn.title}
                            </span>
                            {txn.source === 'moment_payment' && (
                              <span
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold"
                                style={{ backgroundColor: '#E7F3F1', color: '#0F766E' }}
                              >
                                <Wand2 className="w-2.5 h-2.5" />
                                Moment
                              </span>
                            )}
                          </div>
                          <div className="sm:hidden text-[11px]" style={{ color: '#786459' }}>
                            {txn.category} &middot; {formatDisplayDate(txn.date)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 hidden sm:table-cell">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold"
                        style={{
                          backgroundColor: `${txn.categoryColor}15`,
                          color: txn.categoryColor,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: txn.categoryColor }}
                        />
                        {txn.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell text-[12.5px]" style={{ color: '#5F4B43' }}>
                      {formatDisplayDate(txn.date)}
                    </td>
                    <td className="py-3.5 px-4 hidden md:table-cell">
                      <span className="samridd-pill-chip px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                        {txn.method}
                      </span>
                    </td>
                    <td
                      className="py-3.5 px-5 text-right text-[13.5px] font-extrabold tabular-nums whitespace-nowrap"
                      style={{ color: txn.type === 'income' ? '#15803D' : '#6E1D27' }}
                    >
                      {txn.type === 'income' ? '+' : '-'}
                      {formatINR(txn.amountPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div
          className="px-5 py-3 flex items-center justify-between text-[11.5px]"
          style={{ backgroundColor: '#F7EFE6', borderTop: '1px solid #E6D7C9', color: '#6E5A50' }}
        >
          <span>Showing {filtered.length} of {PREVIEW_TRANSACTIONS.length} entries</span>
          <span>Preview ledger &middot; Page 1 of 1</span>
        </div>
      </div>
    </div>
  );
}
