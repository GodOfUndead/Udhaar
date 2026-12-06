import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { UdhaarEntry, UdhaarEntryInput } from '../types';
import {
  cn,
  computeRemainingBalance,
  formatINR,
  getTodayISO,
  sanitizeMoney,
} from '../utils/format';

interface EntryFormProps {
  onSubmit: (data: UdhaarEntryInput) => Promise<void>;
  isSubmitting: boolean;
  initialData: UdhaarEntry | null;
  existingEntries: UdhaarEntry[];
  onCancel?: () => void;
}

interface FormState {
  name: string;
  mobileNumber: string;
  date: string;
  udhaarDiya: string;
  udhaarMila: string;
  paymentMade: string;
  remainingBalance: string;
  notes: string;
}

function buildInitialState(initialData: UdhaarEntry | null): FormState {
  if (!initialData) {
    return {
      name: '',
      mobileNumber: '',
      date: getTodayISO(),
      udhaarDiya: '',
      udhaarMila: '',
      paymentMade: '',
      remainingBalance: '0',
      notes: '',
    };
  }
  return {
    name: initialData.name || '',
    mobileNumber: initialData.mobileNumber || '',
    date: initialData.date || getTodayISO(),
    udhaarDiya: initialData.udhaarDiya === 0 ? '' : String(initialData.udhaarDiya),
    udhaarMila: initialData.udhaarMila === 0 ? '' : String(initialData.udhaarMila),
    paymentMade: initialData.paymentMade === 0 ? '' : String(initialData.paymentMade),
    remainingBalance: String(initialData.remainingBalance ?? 0),
    notes: initialData.notes || '',
  };
}

export const EntryForm: React.FC<EntryFormProps> = ({
  onSubmit,
  isSubmitting,
  initialData,
  existingEntries,
  onCancel,
}) => {
  const [form, setForm] = useState<FormState>(() => buildInitialState(initialData));
  const [manualBalance, setManualBalance] = useState<boolean>(() => {
    if (!initialData) return false;
    const auto = computeRemainingBalance(
      initialData.udhaarDiya,
      initialData.udhaarMila,
      initialData.paymentMade
    );
    return Math.abs(auto - sanitizeMoney(initialData.remainingBalance)) > 0.01;
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setForm(buildInitialState(initialData));
    if (initialData) {
      const auto = computeRemainingBalance(
        initialData.udhaarDiya,
        initialData.udhaarMila,
        initialData.paymentMade
      );
      setManualBalance(Math.abs(auto - sanitizeMoney(initialData.remainingBalance)) > 0.01);
    } else {
      setManualBalance(false);
    }
    setFormError(null);
  }, [initialData]);

  // Known contacts map for fast Android repeat entry autocomplete
  const knownContacts = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of existingEntries) {
      const key = e.name.trim();
      if (key && !map.has(key)) {
        map.set(key, e.mobileNumber || '');
      }
    }
    return map;
  }, [existingEntries]);

  const diyaNum = sanitizeMoney(form.udhaarDiya);
  const milaNum = sanitizeMoney(form.udhaarMila);
  const paidNum = sanitizeMoney(form.paymentMade);
  const autoRemaining = computeRemainingBalance(diyaNum, milaNum, paidNum);
  const effectiveRemaining = manualBalance
    ? sanitizeMoney(form.remainingBalance)
    : autoRemaining;

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormError(null);

    if (name === 'name') {
      const matchedMobile = knownContacts.get(value.trim());
      setForm((prev) => ({
        ...prev,
        name: value,
        mobileNumber:
          !prev.mobileNumber.trim() && matchedMobile ? matchedMobile : prev.mobileNumber,
      }));
      return;
    }

    if (name === 'remainingBalance') {
      setManualBalance(true);
      setForm((prev) => ({ ...prev, remainingBalance: value }));
      return;
    }

    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (!manualBalance && (name === 'udhaarDiya' || name === 'udhaarMila' || name === 'paymentMade')) {
        const calc = computeRemainingBalance(
          sanitizeMoney(next.udhaarDiya),
          sanitizeMoney(next.udhaarMila),
          sanitizeMoney(next.paymentMade)
        );
        next.remainingBalance = String(calc);
      }
      return next;
    });
  };

  const handleMarkSettled = () => {
    const targetPay = Math.max(0, Math.round((diyaNum - milaNum) * 100) / 100);
    setManualBalance(false);
    setForm((prev) => ({
      ...prev,
      paymentMade: String(targetPay),
      remainingBalance: '0',
    }));
  };

  const handleResetAutoBalance = () => {
    setManualBalance(false);
    setForm((prev) => ({
      ...prev,
      remainingBalance: String(autoRemaining),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setFormError('Please enter the contact name.');
      return;
    }
    if (!form.date) {
      setFormError('Please select a valid date.');
      return;
    }

    await onSubmit({
      name: trimmedName,
      mobileNumber: form.mobileNumber.trim(),
      date: form.date,
      udhaarDiya: diyaNum,
      udhaarMila: milaNum,
      paymentMade: paidNum,
      remainingBalance: effectiveRemaining,
      notes: form.notes.trim(),
    });
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto pb-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Go back"
              className="w-11 h-11 bg-white border-2 border-black flex items-center justify-center shadow-brutal-sm cursor-pointer active:translate-x-[1px] active:translate-y-[1px] shrink-0"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-black uppercase tracking-tighter italic truncate">
              {initialData ? 'Edit Udhaar Entry' : 'New Udhaar Entry'}
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-600 font-bold uppercase tracking-tight">
              {initialData
                ? 'Update credit & payment details'
                : 'Record Udhaar Diya, Mila & payment'}
            </p>
          </div>
        </div>

        <div className="bg-white border-2 border-black px-2.5 py-2 text-xs font-extrabold uppercase shadow-brutal-sm flex items-center gap-1.5 shrink-0">
          <Calendar size={14} className="text-zinc-600 shrink-0" />
          <input
            type="date"
            name="date"
            aria-label="Entry Date"
            value={form.date}
            onChange={handleFieldChange}
            className="bg-transparent text-xs font-extrabold font-mono outline-none cursor-pointer"
          />
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="bg-white border-2 border-black shadow-brutal p-4 sm:p-6 md:p-8 space-y-5 md:space-y-6"
      >
        {formError && (
          <div
            role="alert"
            className="p-3 bg-[#ffe1e1] border-2 border-black text-xs font-extrabold text-red-900 uppercase"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-8">
          {/* Column 1: Contact & Date Details */}
          <div className="space-y-4">
            <div className="border-b-2 border-black pb-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-black">
                1. Contact Details
              </h2>
            </div>

            <div>
              <label
                htmlFor="udhaar-name"
                className="block text-[11px] font-extrabold text-black uppercase mb-1"
              >
                Name <span className="text-red-600">*</span>
              </label>
              <input
                id="udhaar-name"
                type="text"
                name="name"
                list="udhaar-known-contacts"
                required
                maxLength={120}
                autoComplete="name"
                placeholder="e.g. Ramesh Kumar"
                value={form.name}
                onChange={handleFieldChange}
                className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-bold bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
              />
              <datalist id="udhaar-known-contacts">
                {Array.from(knownContacts.keys()).map((contact) => (
                  <option key={contact} value={contact} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="udhaar-mobile"
                  className="block text-[11px] font-extrabold text-black uppercase mb-1"
                >
                  Mobile Number
                </label>
                <input
                  id="udhaar-mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="mobileNumber"
                  maxLength={20}
                  placeholder="e.g. 9876543210"
                  value={form.mobileNumber}
                  onChange={handleFieldChange}
                  className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-bold font-mono bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="udhaar-date"
                  className="block text-[11px] font-extrabold text-black uppercase mb-1"
                >
                  Date <span className="text-red-600">*</span>
                </label>
                <input
                  id="udhaar-date"
                  type="date"
                  name="date"
                  required
                  value={form.date}
                  onChange={handleFieldChange}
                  className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-bold font-mono bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="udhaar-notes"
                className="block text-[11px] font-extrabold text-black uppercase mb-1"
              >
                Notes / Item Remark (Optional)
              </label>
              <textarea
                id="udhaar-notes"
                name="notes"
                rows={3}
                maxLength={300}
                placeholder="Optional note: shop items, UPI ref, or promise date..."
                value={form.notes}
                onChange={handleFieldChange}
                className="w-full border-2 border-black p-2.5 text-base sm:text-sm font-semibold bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
              />
            </div>
          </div>

          {/* Column 2: Udhaar Amounts */}
          <div className="space-y-4">
            <div className="border-b-2 border-black pb-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-black">
                2. Udhaar (Credit) Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="udhaar-diya"
                  className="block text-[11px] font-extrabold text-black uppercase mb-1"
                >
                  Udhaar Diya (Money Lent) ₹
                </label>
                <input
                  id="udhaar-diya"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  name="udhaarDiya"
                  placeholder="0"
                  value={form.udhaarDiya}
                  onChange={handleFieldChange}
                  className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-extrabold font-mono tabular-nums bg-[#e1f4ff]/40 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="udhaar-mila"
                  className="block text-[11px] font-extrabold text-black uppercase mb-1"
                >
                  Udhaar Mila (Received) ₹
                </label>
                <input
                  id="udhaar-mila"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  name="udhaarMila"
                  placeholder="0"
                  value={form.udhaarMila}
                  onChange={handleFieldChange}
                  className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-extrabold font-mono tabular-nums bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="udhaar-paid"
                  className="block text-[11px] font-extrabold text-black uppercase"
                >
                  Payment Made ₹
                </label>
                {diyaNum > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkSettled}
                    className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#e1fff3] border border-black hover:bg-accent cursor-pointer flex items-center gap-1"
                  >
                    <Check size={11} strokeWidth={3} />
                    <span>Mark Full Settled</span>
                  </button>
                )}
              </div>
              <input
                id="udhaar-paid"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                name="paymentMade"
                placeholder="0"
                value={form.paymentMade}
                onChange={handleFieldChange}
                className="w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-extrabold font-mono tabular-nums bg-[#e1fff3]/40 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="udhaar-remaining"
                  className="block text-[11px] font-extrabold text-black uppercase"
                >
                  Remaining Balance ₹
                </label>
                {manualBalance ? (
                  <button
                    type="button"
                    onClick={handleResetAutoBalance}
                    className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-zinc-100 border border-black hover:bg-accent cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw size={10} />
                    <span>Auto-Calc ({formatINR(autoRemaining)})</span>
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-zinc-500">
                    Auto: Diya − Mila − Paid
                  </span>
                )}
              </div>
              <input
                id="udhaar-remaining"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                name="remainingBalance"
                placeholder="0"
                value={manualBalance ? form.remainingBalance : String(autoRemaining)}
                onChange={handleFieldChange}
                className={cn(
                  'w-full min-h-[46px] border-2 border-black p-2.5 text-base sm:text-sm font-extrabold font-mono tabular-nums shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:shadow-none focus:outline-none focus:ring-2 focus:ring-accent transition-all',
                  effectiveRemaining > 0
                    ? 'bg-[#ffe1e1]/60 text-red-900'
                    : 'bg-[#e1fff3]/60 text-emerald-950'
                )}
              />
            </div>

            {/* Live Calculation Summary Box */}
            <div className="p-3.5 bg-[#fcf9f1] border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-zinc-600 uppercase">Udhaar Diya</span>
                <span className="font-extrabold font-mono tabular-nums text-black">
                  {formatINR(diyaNum)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-zinc-600 uppercase">Udhaar Mila</span>
                <span className="font-extrabold font-mono tabular-nums text-black">
                  {formatINR(milaNum)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-zinc-600 uppercase">Payment Made</span>
                <span className="font-extrabold font-mono tabular-nums text-black">
                  {formatINR(paidNum)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t-2 border-black">
                <span className="font-extrabold uppercase text-black">
                  Remaining Balance
                </span>
                <span
                  className={cn(
                    'text-base font-extrabold font-mono tabular-nums italic',
                    effectiveRemaining > 0 ? 'text-red-700' : 'text-emerald-800'
                  )}
                >
                  {formatINR(effectiveRemaining)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit & Cancel Buttons */}
        <div className="pt-4 border-t-2 border-black flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 min-h-[48px] py-3.5 px-6 bg-accent text-black font-extrabold uppercase tracking-wider text-xs sm:text-sm border-2 border-black shadow-brutal hover:bg-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save size={16} strokeWidth={2.5} />
            <span>
              {isSubmitting
                ? 'Saving to Database...'
                : initialData
                  ? 'Update Udhaar Entry'
                  : 'Save Udhaar Entry'}
            </span>
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="min-h-[48px] px-6 py-3.5 bg-white text-black font-extrabold uppercase tracking-wider text-xs sm:text-sm border-2 border-black shadow-brutal hover:bg-zinc-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
