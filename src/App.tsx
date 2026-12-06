import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { Dashboard } from './components/Dashboard';
import { EntryForm } from './components/EntryForm';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { MonthlyReportModal } from './components/MonthlyReportModal';
import { ReceiptModal } from './components/ReceiptModal';
import { RecordsList } from './components/RecordsList';
import {
  createUdhaarEntry,
  deleteUdhaarEntry,
  subscribeToUdhaarEntries,
  updateUdhaarEntry,
} from './services/udhaarService';
import type { ActiveTab, ToastMessage, UdhaarEntry, UdhaarEntryInput } from './types';
import { exportMonthlyReportCSV, formatMonthLabel } from './utils/format';

function UdhaarAppContent() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [entries, setEntries] = useState<UdhaarEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const [dashboardMonth, setDashboardMonth] = useState('all');
  const [editingEntry, setEditingEntry] = useState<UdhaarEntry | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [receiptEntry, setReceiptEntry] = useState<UdhaarEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UdhaarEntry | null>(null);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportMonth, setReportMonth] = useState('all');

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const unsubscribe = subscribeToUdhaarEntries({
      onData: (data) => {
        setEntries(data);
        setIsLoading(false);
      },
      onSyncStatus: (synced) => {
        setIsSynced(synced);
      },
      onError: () => {
        setIsLoading(false);
        showToast('Database sync issue. Please check connection.', 'error');
      },
    });
    return unsubscribe;
  }, [showToast]);

  const handleTabChange = (tab: ActiveTab) => {
    if (tab === 'entry' && activeTab !== 'entry') {
      setEditingEntry(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveEntry = async (data: UdhaarEntryInput) => {
    setIsBusy(true);
    try {
      if (editingEntry) {
        await updateUdhaarEntry(editingEntry.id, data);
        setSelectedEntryId(editingEntry.id);
        setEditingEntry(null);
        showToast(`Updated entry for "${data.name}".`);
      } else {
        const created = await createUdhaarEntry(data);
        setSelectedEntryId(created.id);
        showToast(`Saved udhaar entry for "${data.name}".`);
      }
      setActiveTab('list');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Error saving udhaar entry:', error);
      showToast('Failed to save entry. Please check your input and try again.', 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsBusy(true);
    try {
      const targetId = deleteTarget.id;
      const targetName = deleteTarget.name;
      await deleteUdhaarEntry(targetId);
      setDeleteTarget(null);
      if (selectedEntryId === targetId) {
        const remaining = entries.filter((e) => e.id !== targetId);
        setSelectedEntryId(remaining[0]?.id || null);
      }
      showToast(`Deleted entry for "${targetName}".`);
    } catch (error) {
      console.error('Delete error:', error);
      showToast('Failed to delete entry. Please try again.', 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleQuickSettle = async (entry: UdhaarEntry) => {
    setIsBusy(true);
    try {
      const settledPayment =
        Math.round((entry.paymentMade + entry.remainingBalance) * 100) / 100;
      await updateUdhaarEntry(entry.id, {
        name: entry.name,
        mobileNumber: entry.mobileNumber,
        date: entry.date,
        udhaarDiya: entry.udhaarDiya,
        udhaarMila: entry.udhaarMila,
        paymentMade: settledPayment,
        remainingBalance: 0,
        notes: entry.notes,
      });
      showToast(`Marked "${entry.name}" as fully settled!`);
    } catch (error) {
      console.error('Quick settle error:', error);
      showToast('Could not update payment status.', 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportCSV = (exportEntries: UdhaarEntry[], periodKey: string) => {
    const ok = exportMonthlyReportCSV(exportEntries, periodKey);
    if (ok) {
      showToast(`Exported ${formatMonthLabel(periodKey)} report (${exportEntries.length} rows).`);
    } else {
      showToast('No entries available to export.', 'error');
    }
  };

  const handleOpenMonthlyReport = (month: string) => {
    setReportMonth(month);
    setReportModalOpen(true);
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={handleTabChange}
      recordCount={entries.length}
      isSynced={isSynced}
    >
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 left-4 sm:left-auto z-50 sm:max-w-md sm:w-full"
        >
          <div
            className={`p-3.5 border-2 border-black shadow-brutal flex items-center gap-3 ${
              toast.type === 'success'
                ? 'bg-[#e1fff3] text-black'
                : 'bg-[#ffe1e1] text-red-900'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0" />
            )}
            <p className="text-xs font-extrabold uppercase tracking-tight flex-1">
              {toast.message}
            </p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
              className="text-zinc-600 hover:text-black cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <Dashboard
          entries={entries}
          isLoading={isLoading}
          selectedMonth={dashboardMonth}
          onMonthChange={setDashboardMonth}
          onSelectEntry={(entry) => {
            setSelectedEntryId(entry.id);
            setActiveTab('list');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditEntry={(entry) => {
            setEditingEntry(entry);
            setActiveTab('entry');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateToEntry={() => {
            setEditingEntry(null);
            setActiveTab('entry');
          }}
          onNavigateToRecords={() => {
            setActiveTab('list');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onExportCSV={handleExportCSV}
          onOpenMonthlyReport={handleOpenMonthlyReport}
        />
      )}

      {activeTab === 'entry' && (
        <EntryForm
          onSubmit={handleSaveEntry}
          isSubmitting={isBusy}
          initialData={editingEntry}
          existingEntries={entries}
          onCancel={
            editingEntry
              ? () => {
                  setEditingEntry(null);
                  setActiveTab('list');
                }
              : undefined
          }
        />
      )}

      {activeTab === 'list' && (
        <RecordsList
          entries={entries}
          selectedEntryId={selectedEntryId}
          onSelectEntry={(entry) => setSelectedEntryId(entry?.id || null)}
          onEdit={(entry) => {
            setEditingEntry(entry);
            setActiveTab('entry');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDeleteRequest={(entry) => setDeleteTarget(entry)}
          onQuickSettle={handleQuickSettle}
          onPrintReceipt={(entry) => setReceiptEntry(entry)}
          onNavigateToEntry={() => {
            setEditingEntry(null);
            setActiveTab('entry');
          }}
          onExportCSV={handleExportCSV}
          onOpenMonthlyReport={handleOpenMonthlyReport}
          isBusy={isBusy}
        />
      )}

      {/* Printable Individual Udhaar Slip Modal */}
      <ReceiptModal entry={receiptEntry} onClose={() => setReceiptEntry(null)} />

      {/* Printable & CSV Monthly Report Modal */}
      <MonthlyReportModal
        isOpen={reportModalOpen}
        entries={entries}
        monthKey={reportMonth}
        onMonthChange={setReportMonth}
        onExportCSV={handleExportCSV}
        onClose={() => setReportModalOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Udhaar Entry"
        message={
          deleteTarget
            ? `Permanently delete the udhaar entry for "${deleteTarget.name}" (${deleteTarget.date})? The summary totals will update immediately.`
            : ''
        }
        confirmLabel="Delete Entry"
        isBusy={isBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <UdhaarAppContent />
    </ErrorBoundary>
  );
}
