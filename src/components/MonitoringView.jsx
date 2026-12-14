import { Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import WebsiteTable from './WebsiteTable';

export default function MonitoringView({
  websites,
  latestMap,
  perSiteAll,
  checkingSiteIds,
  isCheckingAll,
  onCheckAll,
  onCheckSingle,
  onOpenAddModal,
  onRequestRemove,
  now,
}) {
  return (
    <div className="space-y-4">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Configured Endpoints ({websites.length})
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Green = verified online · Red = verified failure or timeout · Amber = CORS restricted / unverified
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Website
          </button>
          <button
            type="button"
            onClick={onCheckAll}
            disabled={isCheckingAll || websites.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isCheckingAll ? 'animate-spin' : ''}`} />
            Run All Checks
          </button>
        </div>
      </div>

      {/* Monitoring Table */}
      <WebsiteTable
        websites={websites}
        latestMap={latestMap}
        perSiteAll={perSiteAll}
        checkingSiteIds={checkingSiteIds}
        onCheckSingle={onCheckSingle}
        onRequestRemove={onRequestRemove}
        now={now}
      />
    </div>
  );
}
