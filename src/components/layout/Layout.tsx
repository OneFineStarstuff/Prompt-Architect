
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { BottomStatusBar } from './BottomStatusBar';
import { Sidebar } from './Sidebar';
import { ToastProvider } from '../ui/Toast';
import { EmergencyLockdown } from '../ui/EmergencyLockdown';
import { KeyboardShortcutModal } from '../ui/KeyboardShortcutModal';

export const Layout: React.FC = () => {
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle shortcuts with '?' (Shift + /) or Ctrl + /
      if (e.key === '?' && !['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        e.preventDefault();
        setShortcutsOpen(prev => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShortcutsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTriggerBreach = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, shiftKey: true }));
  };

  return (
    <ToastProvider>
      <div className="h-screen w-full flex flex-col bg-slate-950 overflow-hidden selection:bg-cyan-500/30">
        <TopBar 
          onOpenShortcuts={() => setShortcutsOpen(true)}
          onTriggerBreach={handleTriggerBreach}
        />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative">
            <Outlet />
          </main>
        </div>
        <BottomStatusBar />
        <EmergencyLockdown />
        <KeyboardShortcutModal 
          isOpen={shortcutsOpen} 
          onClose={() => setShortcutsOpen(false)} 
        />
      </div>
    </ToastProvider>
  );
};
