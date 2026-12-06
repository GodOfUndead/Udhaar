export type ActiveTab = 'dashboard' | 'entry' | 'list';

export type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'month_desc'
  | 'month_asc'
  | 'balance_desc'
  | 'lent_desc'
  | 'name_asc';

export type StatusFilter = 'all' | 'pending' | 'settled';

export interface UdhaarEntry {
  id: string;
  name: string;
  mobileNumber: string;
  date: string; // YYYY-MM-DD
  udhaarDiya: number; // Money Lent
  udhaarMila: number; // Money Received
  paymentMade: number; // Payment Made
  remainingBalance: number; // Remaining Balance
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface UdhaarEntryInput {
  name: string;
  mobileNumber: string;
  date: string;
  udhaarDiya: number;
  udhaarMila: number;
  paymentMade: number;
  remainingBalance: number;
  notes: string;
}

export interface PeriodSummary {
  totalUdhaarDiya: number;
  totalUdhaarMila: number;
  totalPaymentMade: number;
  totalOutstanding: number;
  count: number;
  pendingCount: number;
  settledCount: number;
}

export interface ToastMessage {
  message: string;
  type: 'success' | 'error';
}
