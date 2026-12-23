import { Plus, Calendar, Wand2, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '@/lib/money';
import { formatDisplayDate } from '@/lib/dates';
import { PREVIEW_MOMENTS } from '@/features/workspace/data/previewData';

const totalPlanned = PREVIEW_MOMENTS.reduce((s, m) => s + m.plannedPaise, 0);
const totalPaid = PREVIEW_MOMENTS.reduce((s, m) => s + m.paidPaise, 0);

export default function MomentsPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-[28px] sm:text-[32px] leading-tight" style={{ color: '#5F1620' }}>
            Moments
          </h1>
          <p className="text-[13px] mt-1" style={{ color: '#6E5A50' }}>
            Plan life events cleanly &middot; Planned commitments stay isolated until paid
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info('Plan a Moment builder will connect in the Moments phase.')}
          className="samridd-btn-primary px-5 py-2.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Plan a Moment</span>
        </button>
      </div>

      {/* Overview Strip */}
      <div className="samridd-card-tinted rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Total Planned
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-0.5" style={{ color: '#5F1620' }}>
            {formatINR(totalPlanned)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Paid to Date
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-0.5" style={{ color: '#15803D' }}>
            {formatINR(totalPaid)}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: '#6E5A50' }}>
            Remaining Commitment
          </div>
          <div className="text-[22px] font-extrabold tabular-nums mt-0.5" style={{ color: '#2A1E1B' }}>
            {formatINR(totalPlanned - totalPaid)}
          </div>
        </div>
      </div>

      {/* Moment Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {PREVIEW_MOMENTS.map((moment) => {
          const pct = Math.round((moment.paidPaise / moment.plannedPaise) * 100);
          const isDone = moment.status === 'completed';
          const isActive = moment.status === 'active';

          return (
            <div
              key={moment.id}
              onClick={() => toast.info(`Opening "${moment.title}" checklist comes in the Moments phase.`)}
              className="samridd-card samridd-card-hover rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${moment.accentColor}1A`, color: moment.accentColor }}
                  >
                    <Wand2 className="w-5 h-5" />
                  </div>
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold capitalize"
                    style={{
                      backgroundColor: isDone
                        ? 'rgba(21,128,61,0.12)'
                        : isActive
                          ? 'rgba(15,118,110,0.12)'
                          : '#F1E5DB',
                      color: isDone ? '#15803D' : isActive ? '#0F766E' : '#6E5A50',
                    }}
                  >
                    {isDone ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {moment.status}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-[19px]" style={{ color: '#5F1620' }}>
                  {moment.title}
                </h3>
                <p className="text-[12px] mt-1" style={{ color: '#6E5A50' }}>
                  {moment.subtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[12px] tabular-nums">
                  <span className="font-bold" style={{ color: '#2A1E1B' }}>
                    {formatINR(moment.paidPaise)} paid
                  </span>
                  <span className="font-semibold" style={{ color: moment.accentColor }}>
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#EAE0D6' }}>
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: moment.accentColor }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px]" style={{ color: '#786459' }}>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDisplayDate(moment.targetDate)}
                  </span>
                  <span>{moment.itemsCount} line items</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
