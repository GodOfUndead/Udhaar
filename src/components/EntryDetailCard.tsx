import React from 'react';
import {
  Calendar,
  CheckCircle2,
  FileText,
  Pencil,
  Phone,
  Printer,
  Trash2,
} from 'lucide-react';
import type { UdhaarEntry } from '../types';
import { cn, formatDisplayDate, formatINR } from '../utils/format';

interface EntryDetailCardProps {
  entry: UdhaarEntry;
  onEdit: (entry: UdhaarEntry) => void;
  onDeleteRequest: (entry: UdhaarEntry) => void;
  onQuickSettle: (entry: UdhaarEntry) => void;
  onPrintReceipt: (entry: UdhaarEntry) => void;
  isBusy: boolean;
}

export const EntryDetailCard: React.FC<EntryDetailCardProps> = ({
  entry,
  onEdit,
  onDeleteRequest,
  onQuickSettle,
  onPrintReceipt,
  isBusy,
}) => {
  const isDue = entry.remainingBalance > 0;
  const cleanPhone = entry.mobileNumber.replace(/[^+\d]/g, '');

  return (
    <div className="bg-white border-2 border-black shadow-brutal overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b-2 border-black bg-[#fcf9f1]">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-black uppercase tracking-tighter italic break-words">
              {entry.name}
            </h3>
            <p className="text-[11px] font-bold text-zinc-600 mt-0.5">
              {isDue ? 'Pending Credit Balance' : 'Account Settled'}
            </p>
          </div>
          <span
            className={cn(
              'shrink-0 text-[10px] font-extrabold tracking-widest px-2 py-0.5 uppercase border border-black italic shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]',
              isDue ? 'bg-[#ffe1e1] text-red-900' : 'bg-[#e1fff3] text-emerald-950'
            )}
          >
            {isDue ? 'DUE' : 'SETTLED'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-zinc-800 truncate">
            <Phone size={13} className="shrink-0 text-zinc-500" />
            {cleanPhone ? (
              <a
                href={`tel:${cleanPhone}`}
                className="underline hover:text-black font-mono truncate"
              >
                {entry.mobileNumber}
              </a>
            ) : (
              <span className="text-zinc-500">No phone</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 font-bold text-zinc-700 justify-end">
            <Calendar size={13} className="shrink-0 text-zinc-500" />
            <span className="font-mono">{formatDisplayDate(entry.date)}</span>
          </div>
        </div>
      </div>

      {/* Breakdown Body */}
      <div className="p-4 space-y-4">
        <div className="space-y-2 text-xs">
          <div className="p-2.5 bg-[#e1f4ff]/50 border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-700 uppercase tracking-wider">
              Udhaar Diya (Lent)
            </span>
            <span className="text-sm font-extrabold font-mono tabular-nums text-black">
              {formatINR(entry.udhaarDiya)}
            </span>
          </div>

          <div className="p-2.5 bg-white border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-700 uppercase tracking-wider">
              Udhaar Mila (Received)
            </span>
            <span className="text-sm font-extrabold font-mono tabular-nums text-black">
              {formatINR(entry.udhaarMila)}
            </span>
          </div>

          <div className="p-2.5 bg-[#e1fff3]/60 border-2 border-black shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-zinc-700 uppercase tracking-wider">
              Payment Made
            </span>
            <span className="text-sm font-extrabold font-mono tabular-nums text-emerald-950">
              {formatINR(entry.paymentMade)}
            </span>
          </div>

          <div
            className={cn(
              'p-3 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-between',
              isDue ? 'bg-[#ffe1e1]' : 'bg-[#e1fff3]'
            )}
          >
            <span className="text-[10px] font-extrabold text-black uppercase tracking-wider">
              Remaining Balance
            </span>
            <span
              className={cn(
                'text-base font-extrabold font-mono tabular-nums italic',
                isDue ? 'text-red-800' : 'text-emerald-900'
              )}
            >
              {formatINR(entry.remainingBalance)}
            </span>
          </div>
        </div>

        {entry.notes && (
          <div className="p-2.5 bg-[#fcf9f1] border-2 border-black text-xs">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase text-zinc-600 mb-1">
              <FileText size={12} />
              <span>Notes</span>
            </div>
            <p className="font-semibold text-zinc-800 break-words">{entry.notes}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t-2 border-black flex flex-col gap-2">
          {isDue && (
            <button
              type="button"
              onClick={() => onQuickSettle(entry)}
              disabled={isBusy}
              className="w-full min-h-[44px] py-2.5 bg-[#e1fff3] text-emerald-950 text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-brutal-sm hover:bg-white active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 size={15} />
              <span>Mark Fully Settled</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEdit(entry)}
              disabled={isBusy}
              className="min-h-[44px] py-2.5 bg-accent text-black text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-brutal-sm hover:bg-white active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Pencil size={14} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onPrintReceipt(entry)}
              disabled={isBusy}
              className="min-h-[44px] py-2.5 bg-[#e1f4ff] text-black text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-brutal-sm hover:bg-white active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Printer size={14} />
              <span>Slip</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDeleteRequest(entry)}
            disabled={isBusy}
            className="w-full min-h-[44px] py-2.5 bg-[#ffe1e1] text-red-900 hover:text-black text-xs font-extrabold uppercase tracking-wider border-2 border-black shadow-brutal-sm active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 size={14} />
            <span>{isBusy ? 'Processing...' : 'Delete Entry'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
