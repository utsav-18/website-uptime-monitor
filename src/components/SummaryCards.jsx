import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Gauge,
  Globe,
  HelpCircle,
} from 'lucide-react';
import { formatMs } from '../utils/formatters';

export default function SummaryCards({ stats }) {
  const cards = [
    {
      label: 'Total Websites',
      value: stats.totalWebsites,
      sub: `${stats.uncheckedWebsites} unchecked`,
      icon: Globe,
      iconBg: 'bg-blue-500/10 text-blue-500',
    },
    {
      label: 'Online Websites',
      value: stats.onlineWebsites,
      sub: 'Verified HTTP 2xx–3xx',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500/10 text-emerald-500',
      valueClass: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Offline Websites',
      value: stats.offlineWebsites,
      sub: 'Verified failed / timeout',
      icon: AlertCircle,
      iconBg: 'bg-rose-500/10 text-rose-500',
      valueClass:
        stats.offlineWebsites > 0 ? 'text-rose-600 dark:text-rose-400' : undefined,
    },
    {
      label: 'Unknown / Restricted',
      value: stats.unknownWebsites,
      sub: 'CORS opaque / unverified',
      icon: HelpCircle,
      iconBg: 'bg-amber-500/10 text-amber-500',
      valueClass:
        stats.unknownWebsites > 0 ? 'text-amber-600 dark:text-amber-400' : undefined,
    },
    {
      label: 'Avg Response Time',
      value: formatMs(stats.avgResponseMs),
      sub: 'Browser-observed latency',
      icon: Gauge,
      iconBg: 'bg-sky-500/10 text-sky-500',
    },
    {
      label: 'Observed Uptime',
      value: stats.observedUptimePct !== null ? `${stats.observedUptimePct}%` : 'N/A',
      sub:
        stats.determinateChecks > 0
          ? `${stats.determinateChecks} determinate checks`
          : 'No determinate checks yet',
      icon: Activity,
      iconBg: 'bg-emerald-500/10 text-emerald-500',
      valueClass:
        stats.observedUptimePct !== null
          ? 'text-emerald-600 dark:text-emerald-400'
          : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs transition-colors hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div
              className={`mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 ${
                card.valueClass || ''
              }`}
            >
              {card.value}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {card.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
}
