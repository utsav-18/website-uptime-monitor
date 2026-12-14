import { useMemo, useState } from 'react';
import { Download, History, Search, Trash2 } from 'lucide-react';
import { STATUS, TIME_RANGES } from '../constants/defaultWebsites';
import { formatDateTime, formatMs } from '../utils/formatters';
import { filterRecordsByRange } from '../utils/analytics';
import StatusBadge from './StatusBadge';

const PAGE_SIZE = 30;

export default function HistoryView({
  records,
  websites,
  demoMode,
  onExportCSV,
  onRequestClearHistory,
}) {
  const [search, setSearch] = useState('');
  const [siteFilter, setSiteFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rangeFilter, setRangeFilter] = useState('7d');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredRecords = useMemo(() => {
    const inRange = filterRecordsByRange(records, rangeFilter);
    const q = search.trim().toLowerCase();

    return inRange
      .filter((rec) => {
        if (siteFilter !== 'all' && rec.websiteId !== siteFilter) return false;
        if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
        if (q) {
          const matchesName = (rec.websiteName || '').toLowerCase().includes(q);
          const matchesUrl = (rec.websiteUrl || '').toLowerCase().includes(q);
          const matchesNote = (rec.note || '').toLowerCase().includes(q);
          if (!matchesName && !matchesUrl && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [records, rangeFilter, siteFilter, statusFilter, search]);

  const displayed = filteredRecords.slice(0, visibleCount);

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
            <History className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {demoMode ? 'Simulated Monitoring Logs' : 'Live Monitoring Logs'} ({filteredRecords.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored temporarily in browser localStorage · Records older than 7 days are pruned automatically
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCSV}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onRequestClearHistory}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-3.5 shadow-xs">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Filter by website or observation note..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={siteFilter}
          onChange={(e) => {
            setSiteFilter(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          aria-label="Filter by website"
        >
          <option value="all">All Websites</option>
          {websites.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value={STATUS.ONLINE}>Online</option>
          <option value={STATUS.OFFLINE}>Offline</option>
          <option value={STATUS.UNKNOWN}>Unknown / Restricted</option>
        </select>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-0.5">
          {TIME_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRangeFilter(r.id);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                rangeFilter === r.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Log Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">HTTP</th>
                <th className="px-4 py-3">Latency</th>
                <th className="px-4 py-3">Observation Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {displayed.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No monitoring records found for the selected filters.
                  </td>
                </tr>
              ) : (
                displayed.map((rec) => (
                  <tr
                    key={rec.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                  >
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTime(rec.timestamp)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {rec.websiteName}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={rec.status} title={rec.note} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {rec.httpStatus ?? '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-700 dark:text-slate-200">
                      {formatMs(rec.responseTimeMs)}
                    </td>
                    <td className="max-w-xs truncate px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      {rec.note || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredRecords.length > visibleCount && (
          <div className="border-t border-slate-200 dark:border-slate-800/80 p-3 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Load More ({filteredRecords.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
