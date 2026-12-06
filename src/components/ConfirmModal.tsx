import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete Entry',
  isBusy = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white border-2 border-black shadow-brutal-lg max-w-md w-full p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#ffe1e1] border-2 border-black flex items-center justify-center shrink-0">
              <AlertTriangle size={18} className="text-red-700" />
            </div>
            <h2
              id="confirm-modal-title"
              className="text-base font-extrabold uppercase tracking-tight text-black"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation"
            className="w-8 h-8 flex items-center justify-center border-2 border-black bg-white hover:bg-zinc-100 cursor-pointer shrink-0"
          >
            <X size={15} />
          </button>
        </div>

        <p className="text-xs sm:text-sm font-semibold text-zinc-700 leading-relaxed">
          {message}
        </p>

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="flex-1 min-h-[44px] py-2.5 bg-white text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm hover:bg-zinc-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className="flex-1 min-h-[44px] py-2.5 bg-[#ffe1e1] text-red-900 hover:bg-red-600 hover:text-white font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Trash2 size={14} />
            <span>{isBusy ? 'Deleting...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
