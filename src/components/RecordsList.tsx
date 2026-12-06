import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  Calendar,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { SortOption, StatusFilter, UdhaarEntry } from '../types';
import {
  cn,
  computeSummary,
  extractMonths,
  formatDisplayDate,
  formatINR,
  formatMonthLabel,
} from '../utils/format';
import { EntryDetailCard } from './EntryDetailCard';

interface RecordsListProps {
  entries: UdhaarEntry[];
  selectedEntryId: string | null;
  onSelectEntry: (entry: UdhaarEntry | null) => void;
  onEdit: (entry: UdhaarEntry) => void;
  onDeleteRequest: (entry: UdhaarEntry) => void;
  onQuickSettle: (entry: UdhaarEntry) => void;
  onPrintReceipt: (entry: UdhaarEntry) => void;
  onNavigateToEntry: () => void;
  onExportCSV: (entries: UdhaarEntry[], periodKey: string) => void;
  onOpenMonthlyReport: (month: string) => void;
  isBusy: boolean;
}

export const RecordsList: React.FC<RecordsListProps> = ({
  entries,
  selectedEntryId,
  onSelectEntry,
  onEdit,
  onDeleteRequest,
  onQuickSettle,
  onPrintReceipt,
  onNavigateToEntry,
  onExportCSV,
  onOpenMonthlyReport,
  isBusy,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedContact, setSelectedContact] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [groupByMonth, setGroupByMonth] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const months = useMemo(() => extractMonths(entries), [entries]);

  const contactNames = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries) {
      if (e.name?.trim()) set.add(e.name.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = entries.filter((e) => {
      if (selectedMonth !== 'all' && (!e.date || !e.date.startsWith(selectedMonth))) {
        return false;
      }
      if (selectedDate && e.date !== selectedDate) {
        return false;
      }
      if (selectedContact !== 'all' && e.name.trim() !== selectedContact) {
        return false;
      }
      if (statusFilter === 'pending' && e.remainingBalance <= 0) {
        return false;
      }
      if (statusFilter === 'settled' && e.remainingBalance > 0) {
        return false;
      }
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.mobileNumber.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        e.date.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date_desc': {
          const cmp = (b.date || '').localeCompare(a.date || '');
          return cmp !== 0 ? cmp : b.createdAt - a.createdAt;
        }
        case 'date_asc': {
          const cmp = (a.date || '').localeCompare(b.date || '');
          return cmp !== 0 ? cmp : a.createdAt - b.createdAt;
        }
        case 'month_desc': {
          const mCmp = (b.date || '').substring(0, 7).localeCompare((a.date || '').substring(0, 7));
          if (mCmp !== 0) return mCmp;
          return (b.date || '').localeCompare(a.date || '');
        }
        case 'month_asc': {
          const mCmp = (a.date || '').substring(0, 7).localeCompare((b.date || '').substring(0, 7));
          if (mCmp !== 0) return mCmp;
          return (a.date || '').localeCompare(b.date || '');
        }
        case 'balance_desc':
          return b.remainingBalance - a.remainingBalance || (b.date || '').localeCompare(a.date || '');
        case 'lent_desc':
          return b.udhaarDiya - a.udhaarDiya || (b.date || '').localeCompare(a.date || '');
        case 'name_asc':
          return a.name.localeCompare(b.name) || (b.date || '').localeCompare(a.date || '');
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [entries, searchQuery, selectedMonth, selectedDate, selectedContact, statusFilter, sortBy]);

  const filteredSummary = useMemo(
    () => computeSummary(filteredAndSorted),
    [filteredAndSorted]
  );

  const groupedByMonth = useMemo(() => {
    const groups = new Map<string, UdhaarEntry[]>();
    for (const item of filteredAndSorted) {
      const mKey = item.date && item.date.length >= 7 ? item.date.substring(0, 7) : 'Unknown';
      const list = groups.get(mKey) || [];
      list.push(item);
      groups.set(mKey, list);
    }
    const sortedKeys = Array.from(groups.keys()).sort((a, b) =>
      sortBy === 'month_asc' || sortBy === 'date_asc'
        ? a.localeCompare(b)
        : b.localeCompare(a)
    );
    return sortedKeys.map((key) => {
      const items = groups.get(key) || [];
      return {
        monthKey: key,
        items,
        summary: computeSummary(items),
      };
    });
  }, [filteredAndSorted, sortBy]);

  const activeEntry = useMemo(() => {
    if (selectedEntryId) {
      return (
        entries.find((e) => e.id === selectedEntryId) ||
        filteredAndSorted[0] ||
        null
      );
    }
    return filteredAndSorted[0] || entries[0] || null;
  }, [selectedEntryId, entries, filteredAndSorted]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedMonth !== 'all' ||
    selectedDate !== '' ||
    selectedContact !== 'all' ||
    statusFilter !== 'all';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedMonth('all');
    setSelectedDate('');
    setSelectedContact('all');
    setStatusFilter('all');
    setSortBy('date_desc');
  };

  const handleRowClick = (entry: UdhaarEntry) => {
    onSelectEntry(entry);
    setMobileDetailOpen(true);
  };

  const renderRow = (entry: UdhaarEntry) => {
    const isSelected = activeEntry?.id === entry.id;
    const isDue = entry.remainingBalance > 0;
    const initial = entry.name?.trim() ? entry.name.trim()[0].toUpperCase() : '?';

    return (
      <div
        key={entry.id}
        onClick={() => handleRowClick(entry)}
        role="button"
        tabIndex={0}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handleRowClick(entry);
          }
        }}
        className={cn(
          'p-3.5 sm:p-4 flex justify-between items-center cursor-pointer transition-colors select-none gap-2',
          isSelected
            ? 'bg-accent/35'
            : 'hover:bg-[#e1fff3]/60 active:bg-[#e1fff3] bg-white'
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-white border-2 border-black flex items-center justify-center font-extrabold text-sm shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-black uppercase tracking-tight truncate">
              {entry.name}
            </p>
            <p className="text-[11px] font-semibold text-zinc-600 mt-0.5 truncate">
              {formatDisplayDate(entry.date)}
              {entry.mobileNumber ? ` · ${entry.mobileNumber}` : ''}
            </p>
            <p className="text-[10px] font-mono font-bold text-zinc-500 mt-0.5 truncate tabular-nums">
              Diya {formatINR(entry.udhaarDiya)} · Mila {formatINR(entry.udhaarMila)} · Paid{' '}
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
            <span
              className={cn(
                'text-[9px] font-extrabold tracking-wider px-1.5 py-0.5 uppercase border border-black inline-block mt-0.5 italic',
                isDue ? 'bg-[#ffe1e1] text-red-900' : 'bg-[#e1fff3] text-emerald-950'
              )}
            >
              {isDue ? 'DUE' : 'SETTLED'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              aria-label={`Edit ${entry.name}`}
              onClick={(ev) => {
                ev.stopPropagation();
                onEdit(entry);
              }}
              className="w-8 h-8 border-2 border-black bg-white hover:bg-accent flex items-center justify-center cursor-pointer"
            >
              <Pencil size={13} />
            </button>
            <button
              type="button"
              aria-label={`Delete ${entry.name}`}
              onClick={(ev) => {
                ev.stopPropagation();
                onDeleteRequest(entry);
              }}
              className="w-8 h-8 border-2 border-black bg-[#ffe1e1] hover:bg-red-600 hover:text-white text-red-900 flex items-center justify-center cursor-pointer"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b-2 border-black pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-black uppercase tracking-tighter italic">
              Udhaar Records
            </h1>
            <p className="text-[11px] sm:text-xs text-zinc-600 font-bold">
              Filter by contact, specific date, or month · Sort &amp; export reports
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenMonthlyReport(selectedMonth)}
              disabled={entries.length === 0}
              className="min-h-[42px] bg-white text-black px-3 py-2 font-extrabold uppercase tracking-tight hover:bg-[#e1fff3] transition-all shadow-brutal-sm border-2 border-black flex items-center justify-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 whitespace-nowrap"
            >
              <FileSpreadsheet size={14} />
              <span>Monthly Report</span>
            </button>

            <button
              type="button"
              onClick={() => onExportCSV(filteredAndSorted, selectedMonth)}
              disabled={filteredAndSorted.length === 0}
              className="min-h-[42px] bg-[#e1f4ff] text-black px-3 py-2 font-extrabold uppercase tracking-tight hover:bg-white transition-all shadow-brutal-sm border-2 border-black flex items-center justify-center gap-1.5 cursor-pointer text-xs disabled:opacity-50 whitespace-nowrap"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onNavigateToEntry}
              className="min-h-[42px] bg-accent text-black px-3.5 py-2 font-extrabold uppercase tracking-tight hover:bg-white transition-all shadow-brutal-sm border-2 border-black flex items-center justify-center gap-1.5 cursor-pointer text-xs whitespace-nowrap"
            >
              <Plus size={14} strokeWidth={3} />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Live Filtered Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div
            className={cn(
              'p-2.5 border-2 border-black shadow-brutal-sm',
              filteredSummary.totalOutstanding > 0 ? 'bg-[#ffe1e1]' : 'bg-[#e1fff3]'
            )}
          >
            <span className="text-[10px] font-extrabold uppercase text-black block">
              Outstanding
            </span>
            <span
              className={cn(
                'text-sm sm:text-base font-extrabold font-mono tabular-nums',
                filteredSummary.totalOutstanding > 0 ? 'text-red-800' : 'text-emerald-900'
              )}
            >
              {formatINR(filteredSummary.totalOutstanding)}
            </span>
          </div>
          <div className="p-2.5 border-2 border-black shadow-brutal-sm bg-[#e1f4ff]">
            <span className="text-[10px] font-extrabold uppercase text-black block">
              Udhaar Diya
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-black">
              {formatINR(filteredSummary.totalUdhaarDiya)}
            </span>
          </div>
          <div className="p-2.5 border-2 border-black shadow-brutal-sm bg-white">
            <span className="text-[10px] font-extrabold uppercase text-black block">
              Udhaar Mila
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-black">
              {formatINR(filteredSummary.totalUdhaarMila)}
            </span>
          </div>
          <div className="p-2.5 border-2 border-black shadow-brutal-sm bg-[#e1fff3]">
            <span className="text-[10px] font-extrabold uppercase text-black block">
              Payment Made
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-emerald-950">
              {formatINR(filteredSummary.totalPaymentMade)}
            </span>
          </div>
        </div>

        {/* Filter & Sort Controls Box */}
        <div className="bg-white border-2 border-black p-3 shadow-brutal space-y-2.5">
          {/* Row 1: Search + Contact Name Selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-7 relative">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
                size={15}
              />
              <input
                type="text"
                aria-label="Search by contact name, mobile number, or notes"
                placeholder="Search contact name, phone, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[42px] pl-8 pr-8 py-1.5 bg-[#fcf9f1] border-2 border-black font-bold text-xs sm:text-sm outline-none focus:bg-white placeholder:text-zinc-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-black cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="md:col-span-5 relative">
              <User
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                size={15}
              />
              <select
                aria-label="Filter by contact name"
                value={selectedContact}
                onChange={(e) => setSelectedContact(e.target.value)}
                className="w-full min-h-[42px] pl-8 pr-7 py-1.5 bg-white border-2 border-black appearance-none font-extrabold text-xs uppercase outline-none cursor-pointer"
              >
                <option value="all">All Contacts ({contactNames.length})</option>
                {contactNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronRight
                size={14}
                className="rotate-90 stroke-[3] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          {/* Row 2: Month Filter + Specific Date Filter + Sort By */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="relative">
              <Calendar
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                size={14}
              />
              <select
                aria-label="Filter by month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  if (e.target.value !== 'all') setSelectedDate('');
                }}
                className="w-full min-h-[42px] pl-8 pr-7 py-1.5 bg-white border-2 border-black appearance-none font-extrabold uppercase text-xs outline-none cursor-pointer"
              >
                <option value="all">All Months</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
              <ChevronRight
                size={14}
                className="rotate-90 stroke-[3] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>

            <div className="relative flex items-center">
              <input
                type="date"
                aria-label="Filter by specific date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  if (e.target.value) setSelectedMonth('all');
                }}
                className="w-full min-h-[42px] px-2.5 py-1.5 bg-white border-2 border-black font-extrabold font-mono text-xs outline-none cursor-pointer"
              />
              {selectedDate && (
                <button
                  type="button"
                  aria-label="Clear specific date filter"
                  onClick={() => setSelectedDate('')}
                  className="ml-1.5 min-w-[38px] min-h-[42px] border-2 border-black bg-[#ffe1e1] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="relative">
              <ArrowUpDown
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                size={14}
              />
              <select
                aria-label="Sort entries"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full min-h-[42px] pl-8 pr-7 py-1.5 bg-white border-2 border-black appearance-none font-extrabold uppercase text-xs outline-none cursor-pointer"
              >
                <option value="date_desc">Sort: Date (Newest)</option>
                <option value="date_asc">Sort: Date (Oldest)</option>
                <option value="month_desc">Sort: Month (Newest)</option>
                <option value="month_asc">Sort: Month (Oldest)</option>
                <option value="balance_desc">Sort: Balance (High → Low)</option>
                <option value="lent_desc">Sort: Udhaar Diya (High → Low)</option>
                <option value="name_asc">Sort: Name (A → Z)</option>
              </select>
              <ChevronRight
                size={14}
                className="rotate-90 stroke-[3] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          {/* Row 3: Status Filter Segmented Controls + Group by Month + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1">
              {(['all', 'pending', 'settled'] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    'min-h-[36px] px-3 py-1 text-[11px] font-extrabold uppercase border-2 border-black transition-all cursor-pointer whitespace-nowrap',
                    statusFilter === st
                      ? 'bg-black text-white'
                      : 'bg-white text-black hover:bg-[#fcf9f1]'
                  )}
                >
                  {st === 'all' ? 'All' : st === 'pending' ? 'Pending Due' : 'Settled'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGroupByMonth((prev) => !prev)}
                className={cn(
                  'min-h-[36px] px-3 py-1 text-[11px] font-extrabold uppercase border-2 border-black transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap',
                  groupByMonth
                    ? 'bg-accent text-black'
                    : 'bg-white text-black hover:bg-[#fcf9f1]'
                )}
              >
                <Layers size={13} />
                <span>Group by Month</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="min-h-[36px] px-2.5 py-1 text-[11px] font-extrabold uppercase border-2 border-black bg-[#ffe1e1] text-red-900 hover:bg-white cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Split View: List + Sticky Desktop Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white border-2 border-black shadow-brutal flex flex-col">
            <div className="p-3 border-b-2 border-black bg-zinc-50 flex items-center justify-between gap-2">
              <h2 className="font-extrabold uppercase tracking-tight text-xs italic truncate">
                {selectedDate
                  ? `Date: ${formatDisplayDate(selectedDate)}`
                  : selectedMonth === 'all'
                    ? 'All Udhaar Records'
                    : formatMonthLabel(selectedMonth)}
                {selectedContact !== 'all' ? ` · ${selectedContact}` : ''}
              </h2>
              <span className="bg-black text-white text-[10px] font-extrabold font-mono tabular-nums px-2 py-0.5 shrink-0">
                {filteredAndSorted.length}
              </span>
            </div>

            <div className="overflow-y-auto max-h-[720px]">
              {filteredAndSorted.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center">
                  <BookOpen size={34} className="text-zinc-300 mb-2 stroke-1" />
                  <p className="font-extrabold uppercase tracking-tight text-zinc-500 text-xs">
                    {hasActiveFilters
                      ? 'No matching udhaar records found.'
                      : 'No udhaar entries recorded yet.'}
                  </p>
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="mt-3 min-h-[42px] px-4 py-2 bg-white text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm hover:bg-accent cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onNavigateToEntry}
                      className="mt-3 min-h-[42px] px-4 py-2 bg-accent text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm hover:bg-white cursor-pointer"
                    >
                      + Add New Entry
                    </button>
                  )}
                </div>
              ) : groupByMonth ? (
                <div>
                  {groupedByMonth.map(({ monthKey, items, summary }) => (
                    <div key={monthKey} className="border-b-2 border-black last:border-b-0">
                      <div className="px-3.5 py-2 bg-[#fcf9f1] border-b-2 border-black flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-tight text-black">
                          {formatMonthLabel(monthKey)} · {items.length}{' '}
                          {items.length === 1 ? 'entry' : 'entries'}
                        </span>
                        <span className="text-xs font-extrabold font-mono tabular-nums text-red-700">
                          Due {formatINR(summary.totalOutstanding)}
                        </span>
                      </div>
                      <div className="divide-y-2 divide-zinc-100">
                        {items.map(renderRow)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y-2 divide-zinc-100">
                  {filteredAndSorted.map(renderRow)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Sticky Detail Card */}
        <div className="hidden lg:block">
          {activeEntry ? (
            <div className="sticky top-6">
              <EntryDetailCard
                entry={activeEntry}
                onEdit={onEdit}
                onDeleteRequest={onDeleteRequest}
                onQuickSettle={onQuickSettle}
                onPrintReceipt={onPrintReceipt}
                isBusy={isBusy}
              />
            </div>
          ) : (
            <div className="bg-white border-2 border-black p-8 text-center shadow-brutal flex flex-col items-center justify-center min-h-[250px]">
              <BookOpen size={32} className="text-zinc-300 mb-2 stroke-1" />
              <p className="text-xs font-extrabold uppercase tracking-tight text-zinc-400">
                Select an entry to view details
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet / Modal Detail Drawer */}
      {mobileDetailOpen && activeEntry && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${activeEntry.name}`}
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-[#fcf9f1] border-t-2 sm:border-2 border-black p-3 pb-6"
            onClick={(ev) => ev.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-black">
                Udhaar Entry Details
              </span>
              <button
                type="button"
                aria-label="Close entry details"
                onClick={() => setMobileDetailOpen(false)}
                className="w-10 h-10 bg-white border-2 border-black flex items-center justify-center shadow-brutal-sm cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <EntryDetailCard
              entry={activeEntry}
              onEdit={(item) => {
                setMobileDetailOpen(false);
                onEdit(item);
              }}
              onDeleteRequest={(item) => {
                setMobileDetailOpen(false);
                onDeleteRequest(item);
              }}
              onQuickSettle={(item) => {
                onQuickSettle(item);
              }}
              onPrintReceipt={(item) => {
                setMobileDetailOpen(false);
                onPrintReceipt(item);
              }}
              isBusy={isBusy}
            />
          </div>
        </div>
      )}
    </div>
  );
};
