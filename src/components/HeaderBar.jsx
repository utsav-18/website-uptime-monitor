import {
  Clock,
  FlaskConical,
  Loader2,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  Timer,
} from 'lucide-react';
import { formatCountdown, formatDateTime } from '../utils/formatters';

const PAGE_TITLES = {
  overview: {
    title: 'Monitoring Overview',
    subtitle: 'Real-time browser-observed availability & response telemetry',
  },
  monitoring: {
    title: 'Website Monitoring',
    subtitle: 'Manage monitored endpoints, run checks, and inspect status',
  },
  analytics: {
    title: 'Performance Analytics',
    subtitle: 'Latency trends, uptime metrics, and response distributions',
  },
  history: {
    title: 'Monitoring History',
    subtitle: '7-day local browser audit log of website checks',
  },
  settings: {
    title: 'System Settings',
    subtitle: 'Configure intervals, theme, Demo Mode, and local data retention',
  },
};

export default function HeaderBar({
  activeTab,
  onOpenMobileMenu,
  lastCheckTime,
  nextCheckTime,
  autoMonitor,
  now,
  isCheckingAll,
  checkProgress,
  onCheckAll,
  demoMode,
  onToggleDemoMode,
  theme,
  onToggleTheme,
}) {
  const meta = PAGE_TITLES[activeTab] || PAGE_TITLES.overview;
  const pct =
    checkProgress && checkProgress.total > 0
      ? Math.round((checkProgress.completed / checkProgress.total) * 100)
      : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Last & Next Check Timestamps */}
          <div className="hidden items-center gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 text-xs xl:flex">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              <span>Last check:</span>
              <span className="font-medium text-slate-900 dark:text-slate-200">
                {formatDateTime(lastCheckTime)}
              </span>
            </div>
            <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Timer className="h-3.5 w-3.5 text-emerald-500" />
              <span>Next check:</span>
              <span className="font-medium text-slate-900 dark:text-slate-200">
                {autoMonitor ? formatCountdown(nextCheckTime, now) : 'Manual only'}
              </span>
            </div>
          </div>

          {/* Demo Mode Quick Toggle */}
          <button
            type="button"
            onClick={onToggleDemoMode}
            title="Toggle between live browser checks and simulated academic Demo Mode"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
              demoMode
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{demoMode ? 'Demo Mode: ON' : 'Demo Mode'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Check All Websites CTA */}
          <button
            type="button"
            onClick={onCheckAll}
            disabled={isCheckingAll}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 transition-colors sm:text-sm"
          >
            {isCheckingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>{isCheckingAll ? 'Checking...' : 'Check All Websites'}</span>
          </button>
        </div>
      </div>

      {/* Monitoring Progress Indicator */}
      {isCheckingAll && checkProgress && (
        <div className="border-t border-slate-200 dark:border-slate-800/80 bg-blue-500/5 px-4 py-2 sm:px-6">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="truncate font-medium">
              Checking {checkProgress.completed} of {checkProgress.total} websites
              {checkProgress.currentName ? ` — ${checkProgress.currentName}` : ''}
            </span>
            <span className="ml-3 shrink-0 font-semibold text-blue-600 dark:text-blue-400">
              {pct}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
