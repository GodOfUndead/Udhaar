import React from 'react';
import { Printer, X } from 'lucide-react';
import type { UdhaarEntry } from '../types';
import { cn, formatDisplayDate, formatINR } from '../utils/format';

interface ReceiptModalProps {
  entry: UdhaarEntry | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ entry, onClose }) => {
  if (!entry) return null;

  const isDue = entry.remainingBalance > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Udhaar Statement Slip"
      onClick={onClose}
    >
      <div
        className="bg-white border-2 border-black shadow-brutal-lg max-w-lg w-full p-5 sm:p-7 space-y-5 my-auto"
        onClick={(ev) => ev.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b-2 border-black pb-3">
          <div>
            <h2 className="text-xl font-extrabold uppercase tracking-tighter italic text-black">
              UdhaarFlow Slip
            </h2>
            <p className="text-[11px] font-bold text-zinc-600 uppercase">
              Credit &amp; Payment Statement
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slip"
            className="no-print w-9 h-9 border-2 border-black bg-white hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs border-b-2 border-black pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 block">
              Contact Name
            </span>
            <p className="text-base font-extrabold uppercase text-black break-words">
              {entry.name}
            </p>
            {entry.mobileNumber && (
              <p className="font-mono font-bold text-zinc-700 mt-0.5">
                {entry.mobileNumber}
              </p>
            )}
          </div>
          <div className="text-right">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 block">
              Entry Date
            </span>
            <p className="font-mono font-bold text-black">
              {formatDisplayDate(entry.date)}
            </p>
            <p className="text-[10px] font-mono text-zinc-500 mt-0.5">
              Ref: #{entry.id.slice(-8).toUpperCase()}
            </p>
            <span
              className={cn(
                'inline-block mt-1 text-[10px] font-extrabold px-2 py-0.5 border border-black uppercase',
                isDue ? 'bg-[#ffe1e1] text-red-900' : 'bg-[#e1fff3] text-emerald-950'
              )}
            >
              {isDue ? 'BALANCE DUE' : 'FULLY SETTLED'}
            </span>
          </div>
        </div>

        <div className="p-4 bg-zinc-50 border-2 border-black space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="font-bold text-zinc-600 uppercase">
              Udhaar Diya (Money Lent)
            </span>
            <span className="font-extrabold font-mono tabular-nums text-black text-sm">
              {formatINR(entry.udhaarDiya)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-zinc-600 uppercase">
              Udhaar Mila (Money Received)
            </span>
            <span className="font-extrabold font-mono tabular-nums text-black text-sm">
              {formatINR(entry.udhaarMila)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-zinc-600 uppercase">Payment Made</span>
            <span className="font-extrabold font-mono tabular-nums text-black text-sm">
              {formatINR(entry.paymentMade)}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm pt-2.5 border-t-2 border-black">
            <span className="font-extrabold uppercase">Remaining Balance</span>
            <span
              className={cn(
                'text-base font-extrabold font-mono tabular-nums',
                isDue ? 'text-red-700' : 'text-emerald-800'
              )}
            >
              {formatINR(entry.remainingBalance)}
            </span>
          </div>
        </div>

        {entry.notes && (
          <div className="text-xs border-t border-dashed border-zinc-400 pt-3">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 block">
              Notes
            </span>
            <p className="font-semibold text-zinc-800 mt-0.5">{entry.notes}</p>
          </div>
        )}

        <div className="no-print pt-3 border-t-2 border-black flex gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[46px] py-3 bg-accent text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal hover:bg-white active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer size={16} />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 py-3 bg-white text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal hover:bg-zinc-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
