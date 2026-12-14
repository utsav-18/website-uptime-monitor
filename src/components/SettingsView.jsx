import {
  Clock,
  Download,
  FlaskConical,
  Info,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { INTERVAL_OPTIONS } from '../constants/defaultWebsites';

export default function SettingsView({
  settings,
  onUpdateSettings,
  onRegenerateDemo,
  onExportCSV,
  onRequestClearHistory,
  onRequestRestoreDefaults,
  onRequestFullReset,
  recordCount,
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Monitoring Schedule */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-5 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-blue-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Automatic Monitoring Schedule
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Enable Automatic Monitoring
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Periodically run checks across all configured websites
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoMonitor}
              onClick={() => onUpdateSettings({ autoMonitor: !settings.autoMonitor })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                settings.autoMonitor ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                  settings.autoMonitor ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div>
            <label
              htmlFor="interval-select"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Monitoring Interval
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Default is 30 minutes
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INTERVAL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ intervalMinutes: opt.value })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    settings.intervalMinutes === opt.value
                      ? 'border-blue-500 bg-blue-600/10 text-blue-600 dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/20 bg-blue-500/5 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
            <p className="leading-relaxed">
              Automatic monitoring runs inside your browser and{' '}
              <span className="font-semibold">requires this application tab to remain open</span>.
              Timers may be throttled by the browser when the tab is inactive or in the background.
            </p>
          </div>
        </div>
      </section>

      {/* Appearance & Demo Mode */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Appearance &amp; Academic Demo Mode
        </h2>

        <div className="mt-4 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Color Theme
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Switch between dark navy SaaS theme and light theme
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                  <FlaskConical className="h-4 w-4 text-amber-500" />
                  Demo Mode (Simulated Data)
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Uses realistic simulated 7-day data for presentation. Kept strictly separate from real browser checks.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.demoMode}
                onClick={() => onUpdateSettings({ demoMode: !settings.demoMode })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  settings.demoMode ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    settings.demoMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.demoMode && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={onRegenerateDemo}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate Simulated 7-Day Dataset
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Data & Reset Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-5 shadow-xs">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Browser Storage &amp; Reset Controls
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Currently storing {recordCount} {settings.demoMode ? 'simulated' : 'live'} monitoring records in browser localStorage (7-day retention).
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onExportCSV}
            disabled={recordCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export Monitoring CSV
          </button>

          <button
            type="button"
            onClick={onRequestClearHistory}
            disabled={recordCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Monitoring History
          </button>

          <button
            type="button"
            onClick={onRequestRestoreDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Default Settings
          </button>

          <button
            type="button"
            onClick={onRequestFullReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-500 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset App to Default Configuration
          </button>
        </div>
      </section>
    </div>
  );
}
