import { ArrowRight, Clock, FlaskConical, Info, Timer } from 'lucide-react';
import { formatCountdown, formatDateTime, formatMs } from '../utils/formatters';
import ChartsSection from './ChartsSection';
import StatusBadge from './StatusBadge';
import SummaryCards from './SummaryCards';
import WebsiteFavicon from './WebsiteFavicon';

export default function OverviewView({
  stats,
  trendSeries,
  timeRange,
  onChangeTimeRange,
  theme,
  demoMode,
  lastCheckTime,
  nextCheckTime,
  autoMonitor,
  now,
  websites,
  onNavigate,
  onToggleDemoMode,
}) {
  return (
    <div className="space-y-6">
      {/* Mode / Browser Restriction Banner */}
      {demoMode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm">
          <div className="flex items-start gap-2.5 text-amber-800 dark:text-amber-300">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <span className="font-semibold">Demo Mode (Simulated Data):</span>{' '}
              Displaying simulated 7-day academic monitoring records. Live browser observations are stored separately and remain untouched.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className="rounded-lg border border-amber-500/30 bg-white/70 dark:bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-900 transition-colors"
          >
            Switch to Live Mode
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <p className="leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Browser-Side Monitoring Notice:
            </span>{' '}
            Cross-origin websites that block CORS are classified as{' '}
            <span className="font-medium text-amber-600 dark:text-amber-400">
              Unknown / Restricted
            </span>{' '}
            (not offline), with opaque round-trip latency recorded and no fabricated HTTP status codes. Use{' '}
            <button
              type="button"
              onClick={onToggleDemoMode}
              className="font-semibold text-blue-600 dark:text-blue-400 underline-offset-2 hover:underline"
            >
              Demo Mode
            </button>{' '}
            for simulated full-telemetry classroom demonstrations.
          </p>
        </div>
      )}

      {/* Compact Schedule Strip for smaller viewports */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] px-4 py-2.5 text-xs xl:hidden">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 text-blue-500" />
          <span>Last check:</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {formatDateTime(lastCheckTime)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <Timer className="h-3.5 w-3.5 text-emerald-500" />
          <span>Next scheduled:</span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {autoMonitor ? formatCountdown(nextCheckTime, now) : 'Paused'}
          </span>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <SummaryCards stats={stats} />

      {/* Interactive Recharts Visualizations */}
      <ChartsSection
        stats={stats}
        trendSeries={trendSeries}
        timeRange={timeRange}
        onChangeTimeRange={onChangeTimeRange}
        theme={theme}
        showAllCharts
      />

      {/* Quick Monitored Endpoints Snapshot */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monitored Websites Snapshot
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest observed status across configured endpoints
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('monitoring')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            Manage all ({websites.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {websites.slice(0, 9).map((site) => {
            const latest = stats.latestMap.get(site.id);
            return (
              <div
                key={site.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <WebsiteFavicon url={site.url} name={site.name} />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {site.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {latest ? formatMs(latest.responseTimeMs) : 'Not checked'}
                    </div>
                  </div>
                </div>
                <StatusBadge status={latest?.status || 'unchecked'} title={latest?.note} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
