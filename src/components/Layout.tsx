import React from 'react';
import {
  BookOpen,
  Cloud,
  LayoutDashboard,
  Plus,
  Wallet,
} from 'lucide-react';
import type { ActiveTab } from '../types';
import { cn } from '../utils/format';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  recordCount: number;
  isSynced: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  recordCount,
  isSynced,
}) => {
  return (
    <div className="min-h-screen bg-[#fcf9f1] text-black font-sans antialiased selection:bg-accent selection:text-black flex flex-col">
      {/* Desktop Left Sidebar - Exact VisionFlow Neo-Brutalist Geometry */}
      <aside className="fixed left-0 top-0 h-full w-[220px] bg-white border-r-2 border-black z-50 hidden md:flex flex-col p-6">
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className="text-black font-extrabold text-2xl mb-8 flex items-center gap-2.5 italic uppercase tracking-tighter cursor-pointer hover:opacity-85 transition-opacity text-left"
        >
          <span className="w-9 h-9 bg-accent border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] not-italic shrink-0">
            <Wallet className="w-5 h-5 text-black" strokeWidth={2.5} />
          </span>
          <span className="whitespace-nowrap">UdhaarFlow</span>
        </button>

        <nav className="flex-1" aria-label="Main navigation">
          <ul className="space-y-2">
            <li>
              <button
                type="button"
                onClick={() => onTabChange('dashboard')}
                className={cn(
                  'w-full text-left px-4 py-3 text-sm font-extrabold uppercase tracking-tight transition-all flex items-center justify-between cursor-pointer whitespace-nowrap',
                  activeTab === 'dashboard'
                    ? 'bg-accent text-black translate-x-[2px] translate-y-[2px] shadow-none border-2 border-black'
                    : 'text-zinc-700 hover:bg-[#e1fff3] border-2 border-black mb-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white active:translate-x-[2px] active:translate-y-[2px]'
                )}
              >
                <span className="flex items-center gap-2">
                  <LayoutDashboard size={18} strokeWidth={2.5} />
                  <span>Dashboard</span>
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onTabChange('entry')}
                className={cn(
                  'w-full text-left px-4 py-3 text-sm font-extrabold uppercase tracking-tight transition-all flex items-center justify-between cursor-pointer whitespace-nowrap',
                  activeTab === 'entry'
                    ? 'bg-accent text-black translate-x-[2px] translate-y-[2px] shadow-none border-2 border-black'
                    : 'text-zinc-700 hover:bg-[#e1fff3] border-2 border-black mb-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white active:translate-x-[2px] active:translate-y-[2px]'
                )}
              >
                <span className="flex items-center gap-2">
                  <Plus size={18} strokeWidth={3} />
                  <span>New Entry</span>
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => onTabChange('list')}
                className={cn(
                  'w-full text-left px-4 py-3 text-sm font-extrabold uppercase tracking-tight transition-all flex items-center justify-between cursor-pointer whitespace-nowrap',
                  activeTab === 'list'
                    ? 'bg-accent text-black translate-x-[2px] translate-y-[2px] shadow-none border-2 border-black'
                    : 'text-zinc-700 hover:bg-[#e1fff3] border-2 border-black mb-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white active:translate-x-[2px] active:translate-y-[2px]'
                )}
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={18} strokeWidth={2.5} />
                  <span>Records</span>
                </span>
                <span className="bg-black text-white text-[10px] font-extrabold font-mono tabular-nums px-1.5 py-0.5">
                  {recordCount}
                </span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="pt-4 border-t-2 border-black">
          <div className="p-3 bg-[#e1f4ff] border-2 border-black text-[10px] font-extrabold uppercase tracking-tight shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center justify-between text-black">
              <span className="flex items-center gap-1.5">
                <Cloud className="w-4 h-4 shrink-0" />
                <span>UdhaarFlow Cloud</span>
              </span>
              <span className="text-[9px] font-mono text-emerald-900">
                {isSynced ? 'LIVE' : 'SYNC'}
              </span>
            </div>
            <p className="text-[10px] text-zinc-700 normal-case mt-1 font-semibold leading-snug">
              Shared link access · Real-time multi-device sync
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <header className="md:hidden sticky top-0 left-0 right-0 h-14 bg-white border-b-2 border-black z-40 flex items-center justify-between px-3 sm:px-5">
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className="text-black font-extrabold text-lg italic uppercase tracking-tighter flex items-center gap-2 cursor-pointer active:opacity-75 min-h-[44px]"
        >
          <span className="w-7 h-7 bg-accent border-2 border-black flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] not-italic shrink-0">
            <Wallet className="w-4 h-4 text-black" strokeWidth={2.5} />
          </span>
          <span className="whitespace-nowrap">UdhaarFlow</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
            {isSynced ? 'Synced' : 'Syncing'}
          </span>
          <span aria-hidden="true" className="text-zinc-400 text-xs">
            ·
          </span>
          <span className="text-[11px] font-extrabold font-mono tabular-nums px-2 py-0.5 bg-black text-white">
            {recordCount}
          </span>
        </div>
      </header>

      {/* Android Thumb-Zone Floating Center FAB */}
      <div className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
        <button
          type="button"
          onClick={() => onTabChange('entry')}
          aria-label="Add New Udhaar Entry"
          className={cn(
            'w-14 h-14 border-2 border-black shadow-brutal flex items-center justify-center transition-transform cursor-pointer select-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
            activeTab === 'entry' ? 'bg-black text-white' : 'bg-accent text-black'
          )}
        >
          <Plus size={30} strokeWidth={3} />
        </button>
      </div>

      {/* Android Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 h-15 bg-white border-t-2 border-black z-40 flex items-center justify-around px-4 select-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className={cn(
            'flex flex-col items-center justify-center min-w-[76px] min-h-[44px] h-full gap-0.5 transition-transform cursor-pointer active:scale-95',
            activeTab === 'dashboard' ? 'text-black font-extrabold' : 'text-zinc-500 font-bold'
          )}
        >
          <LayoutDashboard size={21} strokeWidth={activeTab === 'dashboard' ? 2.8 : 2} />
          <span className="text-[10px] uppercase tracking-tight">Dashboard</span>
        </button>

        <div className="w-16 h-12 pointer-events-none" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onTabChange('list')}
          className={cn(
            'flex flex-col items-center justify-center min-w-[76px] min-h-[44px] h-full gap-0.5 transition-transform cursor-pointer active:scale-95',
            activeTab === 'list' ? 'text-black font-extrabold' : 'text-zinc-500 font-bold'
          )}
        >
          <BookOpen size={21} strokeWidth={activeTab === 'list' ? 2.8 : 2} />
          <span className="text-[10px] uppercase tracking-tight">Records</span>
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-[220px] pt-3 md:pt-8 min-h-screen p-3 sm:p-4 md:p-8 pb-28 md:pb-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
};
