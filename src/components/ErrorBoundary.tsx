import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('UdhaarFlow ErrorBoundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fcf9f1] flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border-2 border-black shadow-brutal p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#ffe1e1] border-2 border-black flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-red-700" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold uppercase tracking-tight text-black">
                  Something Went Wrong
                </h1>
                <p className="text-xs font-semibold text-zinc-600">
                  Unable to load the ledger view cleanly.
                </p>
              </div>
            </div>
            <p className="text-xs font-mono bg-zinc-50 border-2 border-black p-3 text-zinc-800 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-accent text-black font-extrabold uppercase text-xs border-2 border-black shadow-brutal-sm hover:bg-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Reload Ledger</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
