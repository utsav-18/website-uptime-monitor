import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AddWebsiteModal from './components/AddWebsiteModal';
import AnalyticsView from './components/AnalyticsView';
import ConfirmModal from './components/ConfirmModal';
import HeaderBar from './components/HeaderBar';
import HistoryView from './components/HistoryView';
import MonitoringView from './components/MonitoringView';
import OverviewView from './components/OverviewView';
import SettingsView from './components/SettingsView';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/ToastContainer';
import { DEFAULT_SETTINGS, DEFAULT_WEBSITES } from './constants/defaultWebsites';
import {
  buildResponseTrendSeries,
  computeSummaryStats,
  filterRecordsByRange,
} from './utils/analytics';
import { generateSimulatedRecords } from './utils/demoData';
import {
  checkSingleWebsite,
  checkWebsitesConcurrently,
  simulateWebsiteCheck,
} from './utils/monitor';
import {
  clearRecords,
  exportRecordsToCSV,
  loadRecords,
  loadSettings,
  loadTimestamps,
  loadWebsites,
  pruneOldRecords,
  resetAllStorage,
  saveRecords,
  saveSettings,
  saveTimestamps,
  saveWebsites,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeRange, setTimeRange] = useState('24h');

  const [websites, setWebsites] = useState(() => loadWebsites());
  const [settings, setSettings] = useState(() => loadSettings());
  const [realRecords, setRealRecords] = useState(() => loadRecords(false));
  const [demoRecords, setDemoRecords] = useState(() => loadRecords(true));
  const [timestamps, setTimestamps] = useState(() => loadTimestamps());

  const [now, setNow] = useState(() => Date.now());
  const [nextCheckTime, setNextCheckTime] = useState(() => {
    const initial = loadSettings();
    return initial.autoMonitor ? Date.now() + initial.intervalMinutes * 60 * 1000 : null;
  });

  const [isCheckingAll, setIsCheckingAll] = useState(false);
  const [checkProgress, setCheckProgress] = useState(null);
  const [checkingSiteIds, setCheckingSiteIds] = useState(() => new Set());

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({ open: false });
  const [toasts, setToasts] = useState([]);

  const isCheckingAllRef = useRef(false);
  const initialMountCheckRef = useRef(false);

  const addToast = useCallback((message, type = 'info', detail = '') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Persist websites
  useEffect(() => {
    saveWebsites(websites);
  }, [websites]);

  // Persist timestamps
  useEffect(() => {
    saveTimestamps(timestamps);
  }, [timestamps]);

  // Ensure Demo Mode always has a baseline simulated dataset when toggled on
  useEffect(() => {
    if (settings.demoMode && demoRecords.length === 0) {
      const generated = generateSimulatedRecords(websites);
      setDemoRecords(generated);
      saveRecords(generated, true);
      setTimestamps((prev) => ({ ...prev, demoLastCheck: Date.now() }));
    }
  }, [settings.demoMode, demoRecords.length, websites]);

  // 1-second clock tick for countdowns & relative timestamps
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const runAllChecks = useCallback(
    async ({ silent = false } = {}) => {
      if (isCheckingAllRef.current || websites.length === 0) return;

      isCheckingAllRef.current = true;
      setIsCheckingAll(true);
      setCheckProgress({ completed: 0, total: websites.length, currentName: websites[0]?.name });

      const isDemo = settings.demoMode;

      try {
        const newRecords = await checkWebsitesConcurrently(websites, {
          concurrency: 5,
          timeoutMs: 8000,
          isDemo,
          onProgress: ({ completed, total, website }) => {
            setCheckProgress({
              completed,
              total,
              currentName: website?.name || '',
            });
          },
        });

        const completedAt = Date.now();

        if (isDemo) {
          setDemoRecords((prev) => {
            const next = pruneOldRecords([...prev, ...newRecords], completedAt);
            const saved = saveRecords(next, true);
            if (!saved.ok) addToast('Storage warning', 'error', saved.error);
            return next;
          });
          setTimestamps((prev) => ({ ...prev, demoLastCheck: completedAt }));
        } else {
          setRealRecords((prev) => {
            const next = pruneOldRecords([...prev, ...newRecords], completedAt);
            const saved = saveRecords(next, false);
            if (!saved.ok) addToast('Storage warning', 'error', saved.error);
            return next;
          });
          setTimestamps((prev) => ({ ...prev, realLastCheck: completedAt }));
        }

        if (settings.autoMonitor) {
          setNextCheckTime(completedAt + settings.intervalMinutes * 60 * 1000);
        }

        if (!silent) {
          addToast(
            `Completed check for ${newRecords.length} websites`,
            'success',
            isDemo ? 'Simulated records added to Demo Mode storage' : 'Saved to local browser storage'
          );
        }
      } finally {
        isCheckingAllRef.current = false;
        setIsCheckingAll(false);
        setCheckProgress(null);
      }
    },
    [websites, settings.demoMode, settings.autoMonitor, settings.intervalMinutes, addToast]
  );

  // Run one initial live check on first visit if no real records exist yet
  useEffect(() => {
    if (initialMountCheckRef.current) return;
    initialMountCheckRef.current = true;

    if (!settings.demoMode && realRecords.length === 0 && websites.length > 0) {
      runAllChecks({ silent: true });
    }
  }, [settings.demoMode, realRecords.length, websites.length, runAllChecks]);

  // Automatic periodic monitoring scheduler
  useEffect(() => {
    if (!settings.autoMonitor) {
      setNextCheckTime(null);
      return undefined;
    }

    const intervalMs = settings.intervalMinutes * 60 * 1000;
    const target = Date.now() + intervalMs;
    setNextCheckTime(target);

    const timer = window.setInterval(() => {
      runAllChecks({ silent: true });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [settings.autoMonitor, settings.intervalMinutes, runAllChecks]);

  const handleCheckSingle = useCallback(
    async (site) => {
      if (checkingSiteIds.has(site.id)) return;

      setCheckingSiteIds((prev) => {
        const next = new Set(prev);
        next.add(site.id);
        return next;
      });

      const isDemo = settings.demoMode;
      try {
        const record = isDemo
          ? await simulateWebsiteCheck(site)
          : await checkSingleWebsite(site, 8000);

        const ts = Date.now();
        if (isDemo) {
          setDemoRecords((prev) => {
            const next = pruneOldRecords([...prev, record], ts);
            saveRecords(next, true);
            return next;
          });
          setTimestamps((prev) => ({ ...prev, demoLastCheck: ts }));
        } else {
          setRealRecords((prev) => {
            const next = pruneOldRecords([...prev, record], ts);
            saveRecords(next, false);
            return next;
          });
          setTimestamps((prev) => ({ ...prev, realLastCheck: ts }));
        }

        addToast(
          `${site.name} checked`,
          record.status === 'offline' ? 'error' : 'success',
          record.note
        );
      } finally {
        setCheckingSiteIds((prev) => {
          const next = new Set(prev);
          next.delete(site.id);
          return next;
        });
      }
    },
    [checkingSiteIds, settings.demoMode, addToast]
  );

  const handleAddWebsite = useCallback(
    ({ name, url }) => {
      const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const newSite = { id, name, url };
      setWebsites((prev) => [...prev, newSite]);
      addToast(`Added ${name}`, 'success', url);
    },
    [addToast]
  );

  const handleRequestRemoveWebsite = useCallback(
    (site) => {
      setConfirmState({
        open: true,
        title: `Remove ${site.name}?`,
        message: `Are you sure you want to remove "${site.name}" (${site.url}) from your monitored websites list?`,
        confirmLabel: 'Remove Website',
        variant: 'danger',
        onConfirm: () => {
          setWebsites((prev) => prev.filter((w) => w.id !== site.id));
          setConfirmState({ open: false });
          addToast(`Removed ${site.name}`, 'info');
        },
      });
    },
    [addToast]
  );

  const handleRequestClearHistory = useCallback(() => {
    const modeLabel = settings.demoMode ? 'simulated Demo Mode' : 'live monitoring';
    setConfirmState({
      open: true,
      title: 'Clear Monitoring History?',
      message: `This will permanently delete all stored ${modeLabel} records from your browser's localStorage. Configured websites and settings will be preserved.`,
      confirmLabel: 'Clear History',
      variant: 'danger',
      onConfirm: () => {
        if (settings.demoMode) {
          setDemoRecords([]);
          clearRecords(true);
          setTimestamps((prev) => ({ ...prev, demoLastCheck: null }));
        } else {
          setRealRecords([]);
          clearRecords(false);
          setTimestamps((prev) => ({ ...prev, realLastCheck: null }));
        }
        setConfirmState({ open: false });
        addToast('Monitoring history cleared', 'info');
      },
    });
  }, [settings.demoMode, addToast]);

  const handleRequestRestoreDefaults = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Restore Default Settings?',
      message:
        'Restore monitoring interval (30 minutes), automatic monitoring (enabled), dark theme, and Demo Mode (off)? Your websites and history will not be deleted.',
      confirmLabel: 'Restore Settings',
      variant: 'primary',
      onConfirm: () => {
        setSettings({ ...DEFAULT_SETTINGS });
        setConfirmState({ open: false });
        addToast('Default settings restored', 'success');
      },
    });
  }, [addToast]);

  const handleRequestFullReset = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Reset Application to Defaults?',
      message:
        'This will restore the 15 preconfigured websites, reset all settings to defaults, and clear all live and simulated records stored in localStorage.',
      confirmLabel: 'Reset Application',
      variant: 'danger',
      onConfirm: () => {
        resetAllStorage();
        setWebsites(DEFAULT_WEBSITES.map((s) => ({ ...s })));
        setSettings({ ...DEFAULT_SETTINGS });
        setRealRecords([]);
        setDemoRecords([]);
        setTimestamps({ realLastCheck: null, demoLastCheck: null });
        setConfirmState({ open: false });
        addToast('Application reset to default configuration', 'success');
      },
    });
  }, [addToast]);

  const handleUpdateSettings = useCallback(
    (patch) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      if ('demoMode' in patch) {
        addToast(
          patch.demoMode ? 'Demo Mode enabled' : 'Switched to Live Browser Monitoring',
          'info',
          patch.demoMode
            ? 'Viewing simulated academic dataset (kept separate from real checks).'
            : 'Showing your real browser-observed monitoring records.'
        );
      }
    },
    [addToast]
  );

  const handleRegenerateDemo = useCallback(() => {
    const regenerated = generateSimulatedRecords(websites);
    setDemoRecords(regenerated);
    saveRecords(regenerated, true);
    setTimestamps((prev) => ({ ...prev, demoLastCheck: Date.now() }));
    addToast('Simulated 7-day dataset regenerated', 'success');
  }, [websites, addToast]);

  const activeRecords = settings.demoMode ? demoRecords : realRecords;
  const activeLastCheck = settings.demoMode
    ? timestamps.demoLastCheck
    : timestamps.realLastCheck;

  const handleExportCSV = useCallback(() => {
    if (activeRecords.length === 0) {
      addToast('No records available to export', 'info');
      return;
    }
    exportRecordsToCSV(activeRecords, websites, settings.demoMode);
    addToast('Exported monitoring records to CSV', 'success');
  }, [activeRecords, websites, settings.demoMode, addToast]);

  // Bucket clock to 15s intervals for heavy analytics memoization so 1s clock doesn't re-render charts
  const analyticsClock = Math.floor(now / 15000) * 15000;

  const filteredRecords = useMemo(
    () => filterRecordsByRange(activeRecords, timeRange, analyticsClock),
    [activeRecords, timeRange, analyticsClock]
  );

  const stats = useMemo(
    () => computeSummaryStats(websites, activeRecords, filteredRecords),
    [websites, activeRecords, filteredRecords]
  );

  const trendSeries = useMemo(
    () => buildResponseTrendSeries(filteredRecords, timeRange),
    [filteredRecords, timeRange]
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        demoMode={settings.demoMode}
        autoMonitor={settings.autoMonitor}
        intervalMinutes={settings.intervalMinutes}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <HeaderBar
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          lastCheckTime={activeLastCheck}
          nextCheckTime={nextCheckTime}
          autoMonitor={settings.autoMonitor}
          now={now}
          isCheckingAll={isCheckingAll}
          checkProgress={checkProgress}
          onCheckAll={() => runAllChecks({ silent: false })}
          demoMode={settings.demoMode}
          onToggleDemoMode={() => handleUpdateSettings({ demoMode: !settings.demoMode })}
          theme={settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {activeTab === 'overview' && (
            <OverviewView
              stats={stats}
              trendSeries={trendSeries}
              timeRange={timeRange}
              onChangeTimeRange={setTimeRange}
              theme={settings.theme}
              demoMode={settings.demoMode}
              lastCheckTime={activeLastCheck}
              nextCheckTime={nextCheckTime}
              autoMonitor={settings.autoMonitor}
              now={now}
              websites={websites}
              onNavigate={setActiveTab}
              onToggleDemoMode={() => handleUpdateSettings({ demoMode: !settings.demoMode })}
            />
          )}

          {activeTab === 'monitoring' && (
            <MonitoringView
              websites={websites}
              latestMap={stats.latestMap}
              perSiteAll={stats.perSiteAll}
              checkingSiteIds={checkingSiteIds}
              isCheckingAll={isCheckingAll}
              onCheckAll={() => runAllChecks({ silent: false })}
              onCheckSingle={handleCheckSingle}
              onOpenAddModal={() => setAddModalOpen(true)}
              onRequestRemove={handleRequestRemoveWebsite}
              now={now}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              stats={stats}
              trendSeries={trendSeries}
              timeRange={timeRange}
              onChangeTimeRange={setTimeRange}
              theme={settings.theme}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              records={activeRecords}
              websites={websites}
              demoMode={settings.demoMode}
              onExportCSV={handleExportCSV}
              onRequestClearHistory={handleRequestClearHistory}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onRegenerateDemo={handleRegenerateDemo}
              onExportCSV={handleExportCSV}
              onRequestClearHistory={handleRequestClearHistory}
              onRequestRestoreDefaults={handleRequestRestoreDefaults}
              onRequestFullReset={handleRequestFullReset}
              recordCount={activeRecords.length}
            />
          )}
        </main>
      </div>

      <AddWebsiteModal
        open={addModalOpen}
        existingWebsites={websites}
        onAdd={handleAddWebsite}
        onClose={() => setAddModalOpen(false)}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState({ open: false })}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
