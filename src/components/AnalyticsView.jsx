import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Gauge,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { formatMs } from '../utils/formatters';
import ChartsSection from './ChartsSection';

export default function AnalyticsView({
  stats,
  trendSeries,
  timeRange,
  onChangeTimeRange,
  theme,
}) {
  const analysisCards = [
    {
      label: 'Average Response Time',
      value: formatMs(stats.avgResponseMs),
      hint: 'Mean browser-observed latency',
      icon: Gauge,
      color: 'text-blue-500',
    },
    {
      label: 'Min / Max Response Time',
      value:
        stats.minResponseMs !== null && stats.maxResponseMs !== null
          ? `${stats.minResponseMs} / ${stats.maxResponseMs} ms`
          : '—',
      hint: 'Observed latency spread',
      icon: Activity,
      color: 'text-sky-500',
    },
    {
      label: 'Observed Uptime %',
      value: stats.observedUptimePct !== null ? `${stats.observedUptimePct}%` : 'N/A',
      hint: 'Determinate checks only',
      icon: CheckCircle2,
      color: 'text-emerald-500',
    },
    {
      label: 'Successful Checks',
      value: stats.successfulChecks,
      hint: 'Verified HTTP 2xx–3xx',
      icon: CheckCircle2,
      color: 'text-emerald-500',
    },
    {
      label: 'Confirmed Failed Checks',
      value: stats.failedChecks,
      hint: 'HTTP error, DNS fail, or timeout',
      icon: XCircle,
      color: 'text-rose-500',
    },
    {
      label: 'Unknown / Restricted Checks',
      value: `${stats.unknownChecks} (${stats.unknownProportionPct}%)`,
      hint: 'Proportion excluded from uptime %',
      icon: HelpCircle,
      color: 'text-amber-500',
    },
    {
      label: 'Fastest Website',
      value: stats.fastestWebsite ? stats.fastestWebsite.name : 'N/A',
      hint: stats.fastestWebsite ? formatMs(stats.fastestWebsite.avgMs) : 'No valid samples',
      icon: ArrowDownRight,
      color: 'text-emerald-500',
    },
    {
      label: 'Slowest Website',
      value: stats.slowestWebsite ? stats.slowestWebsite.name : 'N/A',
      hint: stats.slowestWebsite ? formatMs(stats.slowestWebsite.avgMs) : 'No valid samples',
      icon: ArrowUpRight,
      color: 'text-amber-500',
    },
    {
      label: 'Total Records in Window',
      value: stats.totalChecks,
      hint: 'Retained up to 7 days locally',
      icon: Database,
      color: 'text-slate-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Monitoring Analysis KPI Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {analysisCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <div className="mt-2 truncate text-xl font-semibold text-slate-900 dark:text-slate-100">
                {item.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {item.hint}
              </div>
            </div>
          );
        })}
      </div>

      {/* Methodology Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Uptime Calculation Methodology:
          </span>{' '}
          Observed uptime percentage is calculated exclusively from determinate checks (
          <code className="text-emerald-600 dark:text-emerald-400">Online / (Online + Offline)</code>
          ). Unknown / Restricted checks ({stats.unknownProportionPct}% in this window) and missing intervals are never counted as uptime or downtime.
        </p>
      </div>

      {/* Charts */}
      <ChartsSection
        stats={stats}
        trendSeries={trendSeries}
        timeRange={timeRange}
        onChangeTimeRange={onChangeTimeRange}
        theme={theme}
        showAllCharts
      />
    </div>
  );
}
