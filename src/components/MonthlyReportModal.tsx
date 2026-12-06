import React, { useMemo } from 'react';
import { Calendar, ChevronRight, Download, Printer, X } from 'lucide-react';
import type { UdhaarEntry } from '../types';
import {
  cn,
  computeSummary,
  extractMonths,
  formatDisplayDate,
  formatINR,
  formatMonthLabel,
} from '../utils/format';

interface MonthlyReportModalProps {
  isOpen: boolean;
  entries: UdhaarEntry[];
  monthKey: string;
  onMonthChange: (month: string) => void;
  onExportCSV: (entries: UdhaarEntry[], periodKey: string) => void;
  onClose: () => void;
}

export const MonthlyReportModal: React.FC<MonthlyReportModalProps> = ({
  isOpen,
  entries,
  monthKey,
  onMonthChange,
  onExportCSV,
  onClose,
}) => {
  const months = useMemo(() => extractMonths(entries), [entries]);

  const reportEntries = useMemo(() => {
    const list =
      monthKey === 'all'
        ? entries
        : entries.filter((e) => e.date && e.date.startsWith(monthKey));
    return [...list].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [entries, monthKey]);

  const summary = useMemo(() => computeSummary(reportEntries), [reportEntries]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Monthly Udhaar Report"
      onClick={onClose}
    >
      <div
        className="bg-white border-2 border-black shadow-brutal-lg max-w-4xl w-full p-4 sm:p-6 space-y-4 my-auto max-h-[92vh] overflow-y-auto"
        onClick={(ev) => ev.stopPropagation()}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-black pb-3">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tighter italic text-black">
              Monthly Udhaar Report
            </h2>
            <p className="text-xs font-bold text-zinc-600">
              Period: {formatMonthLabel(monthKey)} · {summary.count}{' '}
              {summary.count === 1 ? 'entry' : 'entries'}
            </p>
          </div>

          <div className="no-print flex items-center gap-2">
            <div className="relative bg-white border-2 border-black shadow-brutal-sm flex items-center min-h-[40px]">
              <Calendar
                size={14}
                className="absolute left-2.5 text-zinc-600 pointer-events-none"
              />
              <select
                aria-label="Select report month"
                value={monthKey}
                onChange={(e) => onMonthChange(e.target.value)}
                className="pl-8 pr-7 py-1.5 bg-transparent font-extrabold uppercase text-xs outline-none cursor-pointer appearance-none"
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
                className="rotate-90 stroke-[3] absolute right-2 pointer-events-none"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="w-10 h-10 border-2 border-black bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Summary Totals Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 border-2 border-black bg-[#ffe1e1]">
            <span className="text-[10px] font-extrabold uppercase block">
              Total Outstanding
            </span>
            <span className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-red-800">
              {formatINR(summary.totalOutstanding)}
            </span>
          </div>
          <div className="p-3 border-2 border-black bg-[#e1f4ff]">
            <span className="text-[10px] font-extrabold uppercase block">
              Udhaar Diya
            </span>
            <span className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-black">
              {formatINR(summary.totalUdhaarDiya)}
            </span>
          </div>
          <div className="p-3 border-2 border-black bg-white">
            <span className="text-[10px] font-extrabold uppercase block">
              Udhaar Mila
            </span>
            <span className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-black">
              {formatINR(summary.totalUdhaarMila)}
            </span>
          </div>
          <div className="p-3 border-2 border-black bg-[#e1fff3]">
            <span className="text-[10px] font-extrabold uppercase block">
              Payment Made
            </span>
            <span className="text-base sm:text-lg font-extrabold font-mono tabular-nums text-emerald-950">
              {formatINR(summary.totalPaymentMade)}
            </span>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto border-2 border-black">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-100 border-b-2 border-black font-extrabold uppercase text-[10px]">
                <th className="p-2.5 border-r border-black">Date</th>
                <th className="p-2.5 border-r border-black">Name &amp; Mobile</th>
                <th className="p-2.5 border-r border-black text-right">Diya</th>
                <th className="p-2.5 border-r border-black text-right">Mila</th>
                <th className="p-2.5 border-r border-black text-right">Paid</th>
                <th className="p-2.5 text-right">Remaining</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {reportEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center font-bold text-zinc-500">
                    No entries found for {formatMonthLabel(monthKey)}.
                  </td>
                </tr>
              ) : (
                reportEntries.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fcf9f1]">
                    <td className="p-2.5 border-r border-zinc-200 font-mono whitespace-nowrap">
                      {formatDisplayDate(item.date)}
                    </td>
                    <td className="p-2.5 border-r border-zinc-200">
                      <p className="font-extrabold uppercase text-black">{item.name}</p>
                      {item.mobileNumber && (
                        <p className="text-[10px] font-mono text-zinc-600">
                          {item.mobileNumber}
                        </p>
                      )}
                    </td>
                    <td className="p-2.5 border-r border-zinc-200 text-right font-mono tabular-nums font-bold">
                      {formatINR(item.udhaarDiya)}
                    </td>
                    <td className="p-2.5 border-r border-zinc-200 text-right font-mono tabular-nums font-bold">
                      {formatINR(item.udhaarMila)}
                    </td>
                    <td className="p-2.5 border-r border-zinc-200 text-right font-mono tabular-nums font-bold">
                      {formatINR(item.paymentMade)}
                    </td>
                    <td
                      className={cn(
                        'p-2.5 text-right font-mono tabular-nums font-extrabold',
                        item.remainingBalance > 0 ? 'text-red-700' : 'text-emerald-800'
                      )}
                    >
                      {formatINR(item.remainingBalance)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {reportEntries.length > 0 && (
              <tfoot>
                <tr className="bg-[#fcf9f1] border-t-2 border-black font-extrabold">
                  <td colSpan={2} className="p-2.5 border-r border-black uppercase">
                    Totals ({summary.count} Entries)
                  </td>
                  <td className="p-2.5 border-r border-black text-right font-mono tabular-nums">
                    {formatINR(summary.totalUdhaarDiya)}
                  </td>
                  <td className="p-2.5 border-r border-black text-right font-mono tabular-nums">
                    {formatINR(summary.totalUdhaarMila)}
                  </td>
                  <td className="p-2.5 border-r border-black text-right font-mono tabular-nums">
                    {formatINR(summary.totalPaymentMade)}
                  </td>
                  <td className="p-2.5 text-right font-mono tabular-nums text-red-800">
                    {formatINR(summary.totalOutstanding)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Export & Print Buttons */}
        <div className="no-print flex flex-col sm:flex-row gap-2.5 pt-2 border-t-2 border-black">
          <button
            type="button"
            disabled={reportEntries.length === 0}
            onClick={() => onExportCSV(reportEntries, monthKey)}
            className="flex-1 min-h-[46px] py-3 bg-[#e1f4ff] text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal hover:bg-white cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download size={16} />
            <span>Download Monthly CSV</span>
          </button>

          <button
            type="button"
            disabled={reportEntries.length === 0}
            onClick={() => window.print()}
            className="flex-1 min-h-[46px] py-3 bg-accent text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal hover:bg-white cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Printer size={16} />
            <span>Print / Save PDF Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
