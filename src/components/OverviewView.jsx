import { ArrowRight, Clock, Timer } from 'lucide-react';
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
  lastCheckTime,
  nextCheckTime,
  autoMonitor,
  now,
  websites,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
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
          {(() => {
            const nonOnline = websites.filter((site) => {
              const s = stats.latestMap.get(site.id)?.status;
              return s === 'offline' || s === 'unknown';
            });
            const online = websites.filter((site) => {
              const s = stats.latestMap.get(site.id)?.status;
              return s !== 'offline' && s !== 'unknown';
            });
            const snapshot = [...online.slice(0, Math.max(4, 9 - nonOnline.length)), ...nonOnline].slice(0, 9);
            return snapshot;
          })().map((site) => {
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
