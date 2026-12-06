import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { UdhaarEntry } from '../types';
import {
  cn,
  computeSummary,
  extractMonths,
  formatDisplayDate,
  formatINR,
  formatMonthLabel,
} from '../utils/format';

interface DashboardProps {
  entries: UdhaarEntry[];
  isLoading: boolean;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onSelectEntry: (entry: UdhaarEntry) => void;
  onEditEntry: (entry: UdhaarEntry) => void;
  onNavigateToEntry: () => void;
  onNavigateToRecords: () => void;
  onExportCSV: (entries: UdhaarEntry[], periodKey: string) => void;
  onOpenMonthlyReport: (month: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  entries,
  isLoading,
  selectedMonth,
  onMonthChange,
  onSelectEntry,
  onEditEntry,
  onNavigateToEntry,
  onNavigateToRecords,
  onExportCSV,
  onOpenMonthlyReport,
}) => {
  const months = useMemo(() => extractMonths(entries), [entries]);

  const periodEntries = useMemo(() => {
    const filtered =
      selectedMonth === 'all'
        ? entries
        : entries.filter((e) => e.date && e.date.startsWith(selectedMonth));
    return [...filtered].sort((a, b) => {
      const dateCmp = (b.date || '').localeCompare(a.date || '');
      if (dateCmp !== 0) return dateCmp;
      return b.createdAt - a.createdAt;
    });
  }, [entries, selectedMonth]);

  const summary = useMemo(() => computeSummary(periodEntries), [periodEntries]);

  const monthlyRollups = useMemo(() => {
    const map = new Map<string, UdhaarEntry[]>();
    for (const e of entries) {
      const key = e.date && e.date.length >= 7 ? e.date.substring(0, 7) : 'unknown';
      const bucket = map.get(key) || [];
      bucket.push(e);
      map.set(key, bucket);
    }
    return Array.from(map.entries())
      .filter(([k]) => k !== 'unknown')
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([monthKey, items]) => ({
        monthKey,
        summary: computeSummary(items),
      }));
  }, [entries]);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Top Header with Month Selector and Export Actions */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-black pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-black uppercase tracking-tighter italic">
            Udhaar Summary
          </h1>
          <p className="text-xs text-zinc-600 font-bold mt-0.5">
            Live credit balance, repayments &amp; monthly overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative bg-white border-2 border-black shadow-brutal-sm flex items-center min-h-[42px]">
            <Calendar
              size={14}
              className="absolute left-2.5 text-zinc-600 pointer-events-none"
            />
            <select
              aria-label="Filter dashboard by month"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="pl-8 pr-7 py-2 bg-transparent font-extrabold uppercase tracking-tight text-xs outline-none cursor-pointer appearance-none"
            >
              <option value="all">All Time</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
            <ChevronRight
              size={13}
              className="rotate-90 text-black stroke-[3] absolute right-2 pointer-events-none"
            />
          </div>

          <button
            type="button"
            onClick={() => onOpenMonthlyReport(selectedMonth)}
            disabled={periodEntries.length === 0}
            className="min-h-[42px] bg-white text-black px-3 py-2 font-extrabold uppercase tracking-tight hover:bg-[#e1fff3] transition-all shadow-brutal-sm border-2 border-black flex items-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 whitespace-nowrap"
          >
            <FileSpreadsheet size={14} />
            <span>Report</span>
          </button>

          <button
            type="button"
            onClick={() => onExportCSV(periodEntries, selectedMonth)}
            disabled={periodEntries.length === 0}
            className="min-h-[42px] bg-[#e1f4ff] text-black px-3 py-2 font-extrabold uppercase tracking-tight hover:bg-white transition-all shadow-brutal-sm border-2 border-black flex items-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 whitespace-nowrap"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
        </div>
      </header>

      {/* Primary KPI Grid - Total Outstanding First & Prominent */}
      <section aria-label="Udhaar financial summary" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Card 1: Total Outstanding (Remaining Balance) */}
        <div
          className={cn(
            'p-3.5 sm:p-5 border-2 border-black shadow-brutal col-span-2 sm:col-span-1',
            summary.totalOutstanding > 0 ? 'bg-[#ffe1e1]' : 'bg-[#e1fff3]'
          )}
        >
          <div className="text-[10px] font-extrabold text-black uppercase tracking-wider mb-1 flex items-center justify-between gap-1">
            <span className="truncate">
              {selectedMonth === 'all'
                ? 'Total Outstanding'
                : `${formatMonthLabel(selectedMonth)} Due`}
            </span>
            {summary.totalOutstanding > 0 && (
              <AlertTriangle size={13} className="text-red-700 shrink-0" />
            )}
          </div>
          <p
            className={cn(
              'text-2xl sm:text-2xl font-extrabold font-mono tabular-nums tracking-tight italic truncate',
              summary.totalOutstanding > 0 ? 'text-red-800' : 'text-emerald-900'
            )}
          >
            {formatINR(summary.totalOutstanding)}
          </p>
          <p className="text-[10px] font-bold text-zinc-700 mt-1">
            {summary.pendingCount} pending · {summary.settledCount} settled
          </p>
        </div>

        {/* Card 2: Udhaar Diya (Money Lent) */}
        <div className="p-3.5 sm:p-5 border-2 border-black shadow-brutal bg-[#e1f4ff]">
          <div className="text-[10px] font-extrabold text-black uppercase tracking-wider mb-1 truncate">
            Udhaar Diya (Lent)
          </div>
          <p className="text-lg sm:text-2xl font-extrabold font-mono tabular-nums tracking-tight italic text-black truncate">
            {formatINR(summary.totalUdhaarDiya)}
          </p>
          <p className="text-[10px] font-bold text-zinc-700 mt-1 truncate">
            Total credit given
          </p>
        </div>

        {/* Card 3: Udhaar Mila (Money Received) */}
        <div className="p-3.5 sm:p-5 border-2 border-black shadow-brutal bg-white">
          <div className="text-[10px] font-extrabold text-black uppercase tracking-wider mb-1 truncate">
            Udhaar Mila (Recv)
          </div>
          <p className="text-lg sm:text-2xl font-extrabold font-mono tabular-nums tracking-tight italic text-black truncate">
            {formatINR(summary.totalUdhaarMila)}
          </p>
          <p className="text-[10px] font-bold text-zinc-600 mt-1 truncate">
            Money received
          </p>
        </div>

        {/* Card 4: Payment Made */}
        <div className="p-3.5 sm:p-5 border-2 border-black shadow-brutal bg-[#e1fff3]">
          <div className="text-[10px] font-extrabold text-black uppercase tracking-wider mb-1 flex items-center justify-between gap-1">
            <span className="truncate">Payment Made</span>
            <TrendingUp size={13} className="text-emerald-800 shrink-0" />
          </div>
          <p className="text-lg sm:text-2xl font-extrabold font-mono tabular-nums tracking-tight italic text-emerald-950 truncate">
            {formatINR(summary.totalPaymentMade)}
          </p>
          <p className="text-[10px] font-bold text-emerald-900 mt-1 truncate">
            Payments recorded
          </p>
        </div>
      </section>

      {/* Quick Action Bar */}
      <div className="bg-white border-2 border-black p-3 shadow-brutal flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase min-w-0">
          <Users size={16} className="text-zinc-600 shrink-0" />
          <span className="truncate">
            {summary.count} {summary.count === 1 ? 'Entry' : 'Entries'}{' '}
            {selectedMonth === 'all' ? 'Recorded' : `in ${formatMonthLabel(selectedMonth)}`}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNavigateToRecords}
            className="min-h-[38px] bg-white text-black px-3 py-1.5 text-xs font-extrabold uppercase border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] hover:bg-[#e1f4ff] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none cursor-pointer whitespace-nowrap"
          >
            View All
          </button>
          <button
            type="button"
            onClick={onNavigateToEntry}
            className="min-h-[38px] bg-accent text-black px-3 py-1.5 text-xs font-extrabold uppercase border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] hover:bg-white active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Plus size={14} strokeWidth={3} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Monthly Rollup Strip (Quick Month Switching) */}
      {monthlyRollups.length > 1 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-700">
              Monthly Breakdown
            </h2>
            {selectedMonth !== 'all' && (
              <button
                type="button"
                onClick={() => onMonthChange('all')}
                className="text-xs font-extrabold underline cursor-pointer text-black"
              >
                Show All Months
              </button>
            )}
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {monthlyRollups.map(({ monthKey, summary: mSum }) => {
              const isActive = selectedMonth === monthKey;
              return (
                <button
                  key={monthKey}
                  type="button"
                  onClick={() => onMonthChange(isActive ? 'all' : monthKey)}
                  className={cn(
                    'shrink-0 min-w-[148px] text-left p-2.5 border-2 border-black transition-all cursor-pointer',
                    isActive
                      ? 'bg-accent shadow-none translate-x-[2px] translate-y-[2px]'
                      : 'bg-white shadow-brutal-sm hover:bg-[#fcf9f1]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase">
                      {formatMonthLabel(monthKey)}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-zinc-600">
                      {mSum.count}
                    </span>
                  </div>
                  <p
                    className={cn(
                      'text-sm font-extrabold font-mono tabular-nums mt-1',
                      mSum.totalOutstanding > 0 ? 'text-red-700' : 'text-emerald-800'
                    )}
                  >
                    {mSum.totalOutstanding > 0
                      ? `Due ${formatINR(mSum.totalOutstanding)}`
                      : 'All Settled'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Udhaar Entries */}
      <section className="bg-white border-2 border-black shadow-brutal overflow-hidden">
        <div className="p-3 sm:p-4 border-b-2 border-black flex items-center justify-between bg-zinc-50">
          <h2 className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-tight">
            Recent Udhaar Entries
          </h2>
          <span className="text-[11px] font-bold text-zinc-600">
            {periodEntries.length} in this period
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center">
            <p className="text-xs font-extrabold uppercase tracking-tight text-zinc-500">
              Loading ledger entries...
            </p>
          </div>
        ) : periodEntries.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center">
            <p className="font-extrabold uppercase tracking-tight text-zinc-500 text-xs">
              No udhaar entries recorded for this period.
            </p>
            <button
              type="button"
              onClick={onNavigateToEntry}
              className="mt-3 min-h-[44px] px-4 py-2 bg-accent text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm hover:bg-white cursor-pointer"
            >
              + Add First Udhaar Entry
            </button>
          </div>
        ) : (
          <div className="divide-y-2 divide-zinc-100">
            {periodEntries.slice(0, 10).map((entry) => {
              const initial = entry.name?.trim()
                ? entry.name.trim()[0].toUpperCase()
                : '?';
              const isDue = entry.remainingBalance > 0;
              return (
                <div
                  key={entry.id}
                  onClick={() => onSelectEntry(entry)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      onSelectEntry(entry);
                    }
                  }}
                  className="p-3 sm:p-4 flex items-center justify-between gap-3 hover:bg-[#fcf9f1] active:bg-accent/40 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 bg-accent flex items-center justify-center text-black font-extrabold text-sm border-2 border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-tight truncate">
                        {entry.name}
                      </p>
                      <p className="text-[11px] font-semibold text-zinc-600 truncate">
                        {formatDisplayDate(entry.date)}
                        {entry.mobileNumber ? ` · ${entry.mobileNumber}` : ''}
                      </p>
                      <p className="text-[10px] font-mono font-bold text-zinc-500 truncate mt-0.5 tabular-nums">
                        Diya {formatINR(entry.udhaarDiya)} · Mila{' '}
                        {formatINR(entry.udhaarMila)} · Paid{' '}
                        {formatINR(entry.paymentMade)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p
                        className={cn(
                          'text-xs sm:text-sm font-extrabold font-mono tabular-nums italic',
                          isDue ? 'text-red-700' : 'text-emerald-800'
                        )}
                      >
                        {formatINR(entry.remainingBalance)}
                      </p>
                      <p
                        className={cn(
                          'text-[10px] font-extrabold uppercase tracking-wider',
                          isDue ? 'text-red-800' : 'text-emerald-800'
                        )}
                      >
                        {isDue ? 'Due' : 'Settled'}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Edit ${entry.name}`}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onEditEntry(entry);
                      }}
                      className="hidden sm:flex w-9 h-9 border-2 border-black bg-white hover:bg-accent items-center justify-center cursor-pointer shrink-0"
                    >
                      <Pencil size={14} />
                    </button>

                    <ChevronRight size={16} className="text-zinc-400 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
