import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { PeriodSummary, UdhaarEntry } from '../types';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function sanitizeMoney(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(String(value ?? '').replace(/,/g, '').trim());
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(Math.round(num * 100) / 100, 1_000_000_000);
}

export function computeRemainingBalance(
  udhaarDiya: number,
  udhaarMila: number,
  paymentMade: number
): number {
  const raw = sanitizeMoney(udhaarDiya) - sanitizeMoney(udhaarMila) - sanitizeMoney(paymentMade);
  return Math.max(0, Math.round(raw * 100) / 100);
}

export function formatINR(amount: number | undefined | null): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(safe);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(isoDate: string | undefined): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) return isoDate;
  return new Date(year, month, day).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthLabel(monthKey: string): string {
  if (monthKey === 'all') return 'All Time';
  const parts = monthKey.split('-');
  if (parts.length !== 2) return monthKey;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  if (Number.isNaN(year) || Number.isNaN(month)) return monthKey;
  return new Date(year, month, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

export function extractMonths(entries: UdhaarEntry[]): string[] {
  const set = new Set<string>();
  for (const item of entries) {
    if (item.date && item.date.length >= 7) {
      set.add(item.date.substring(0, 7));
    }
  }
  return Array.from(set).sort().reverse();
}

export function computeSummary(entries: UdhaarEntry[]): PeriodSummary {
  let totalUdhaarDiya = 0;
  let totalUdhaarMila = 0;
  let totalPaymentMade = 0;
  let totalOutstanding = 0;
  let pendingCount = 0;
  let settledCount = 0;

  for (const e of entries) {
    const diya = sanitizeMoney(e.udhaarDiya);
    const mila = sanitizeMoney(e.udhaarMila);
    const paid = sanitizeMoney(e.paymentMade);
    const rem = sanitizeMoney(e.remainingBalance);
    totalUdhaarDiya += diya;
    totalUdhaarMila += mila;
    totalPaymentMade += paid;
    totalOutstanding += rem;
    if (rem > 0) {
      pendingCount += 1;
    } else {
      settledCount += 1;
    }
  }

  return {
    totalUdhaarDiya: Math.round(totalUdhaarDiya * 100) / 100,
    totalUdhaarMila: Math.round(totalUdhaarMila * 100) / 100,
    totalPaymentMade: Math.round(totalPaymentMade * 100) / 100,
    totalOutstanding: Math.round(totalOutstanding * 100) / 100,
    count: entries.length,
    pendingCount,
    settledCount,
  };
}

function escapeCSV(value: string | number): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportMonthlyReportCSV(entries: UdhaarEntry[], periodKey: string): boolean {
  if (entries.length === 0) return false;

  const summary = computeSummary(entries);
  const periodLabel = periodKey === 'all' ? 'All_Time' : periodKey;

  const headers = [
    'Date',
    'Month',
    'Name',
    'Mobile Number',
    'Udhaar Diya (INR)',
    'Udhaar Mila (INR)',
    'Payment Made (INR)',
    'Remaining Balance (INR)',
    'Status',
    'Notes',
  ];

  const rows = entries.map((e) => {
    const rem = sanitizeMoney(e.remainingBalance);
    return [
      escapeCSV(e.date || ''),
      escapeCSV(e.date ? formatMonthLabel(e.date.substring(0, 7)) : ''),
      escapeCSV(e.name || ''),
      escapeCSV(e.mobileNumber || ''),
      sanitizeMoney(e.udhaarDiya),
      sanitizeMoney(e.udhaarMila),
      sanitizeMoney(e.paymentMade),
      rem,
      escapeCSV(rem > 0 ? 'PENDING' : 'SETTLED'),
      escapeCSV(e.notes || ''),
    ].join(',');
  });

  const summaryRows = [
    '',
    [
      escapeCSV('SUMMARY TOTALS'),
      escapeCSV(formatMonthLabel(periodKey)),
      escapeCSV(`${summary.count} Entries`),
      escapeCSV(`${summary.pendingCount} Pending / ${summary.settledCount} Settled`),
      summary.totalUdhaarDiya,
      summary.totalUdhaarMila,
      summary.totalPaymentMade,
      summary.totalOutstanding,
      escapeCSV(summary.totalOutstanding > 0 ? 'OUTSTANDING' : 'ALL SETTLED'),
      escapeCSV('Generated by UdhaarFlow'),
    ].join(','),
  ];

  const csvContent = '\uFEFF' + [headers.join(','), ...rows, ...summaryRows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `udhaarflow_report_${periodLabel}_${getTodayISO()}.csv`;
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
