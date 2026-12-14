import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ExternalLink,
  Loader2,
  Play,
  Search,
  Trash2,
} from 'lucide-react';
import { STATUS } from '../constants/defaultWebsites';
import { formatDateTime, formatMs, formatRelativeTime } from '../utils/formatters';
import StatusBadge from './StatusBadge';
import WebsiteFavicon from './WebsiteFavicon';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: STATUS.ONLINE, label: 'Online' },
  { id: STATUS.OFFLINE, label: 'Offline' },
  { id: STATUS.UNKNOWN, label: 'Unknown / Restricted' },
];

export default function WebsiteTable({
  websites,
  latestMap,
  perSiteAll,
  checkingSiteIds,
  onCheckSingle,
  onRequestRemove,
  now,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortDir, setSortDir] = useState('asc');

  const rows = useMemo(() => {
    return websites.map((site) => {
      const latest = latestMap.get(site.id) || null;
      const counts = perSiteAll.get(site.id) || { online: 0, offline: 0, unknown: 0 };
      const det = counts.online + counts.offline;
      const uptimePct = det > 0 ? Number(((counts.online / det) * 100).toFixed(1)) : null;

      return {
        ...site,
        latest,
        status: latest?.status || 'unchecked',
        httpStatus: latest?.httpStatus ?? null,
        responseTimeMs: latest?.responseTimeMs ?? null,
        lastChecked: latest?.timestamp ?? null,
        note: latest?.note || 'Not checked yet',
        uptimePct,
      };
    });
  }, [websites, latestMap, perSiteAll]);

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (
        query &&
        !row.name.toLowerCase().includes(query) &&
        !row.url.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return filtered.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortBy === 'status') return a.status.localeCompare(b.status) * dir;
      if (sortBy === 'httpStatus') {
        const av = a.httpStatus ?? -1;
        const bv = b.httpStatus ?? -1;
        return (av - bv) * dir;
      }
      if (sortBy === 'responseTimeMs') {
        const av = a.responseTimeMs ?? Number.MAX_SAFE_INTEGER;
        const bv = b.responseTimeMs ?? Number.MAX_SAFE_INTEGER;
        return (av - bv) * dir;
      }
      if (sortBy === 'uptimePct') {
        const av = a.uptimePct ?? -1;
        const bv = b.uptimePct ?? -1;
        return (av - bv) * dir;
      }
      if (sortBy === 'lastChecked') {
        const av = a.lastChecked ?? 0;
        const bv = b.lastChecked ?? 0;
        return (av - bv) * dir;
      }
      return 0;
    });
  }, [rows, search, statusFilter, sortBy, sortDir]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'name' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (column) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-500" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-500" />
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 p-4">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by website name or URL..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setStatusFilter(filter.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === filter.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('name')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Website {renderSortIcon('name')}
                </button>
              </th>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('status')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Status {renderSortIcon('status')}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('httpStatus')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  HTTP {renderSortIcon('httpStatus')}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('responseTimeMs')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Latency {renderSortIcon('responseTimeMs')}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('uptimePct')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Uptime {renderSortIcon('uptimePct')}
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('lastChecked')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Last Checked {renderSortIcon('lastChecked')}
                </button>
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  {websites.length === 0
                    ? 'No websites configured. Add a website to begin monitoring.'
                    : 'No websites match your current search or filter criteria.'}
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((row) => {
                const isChecking = checkingSiteIds.has(row.id);
                return (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      <div className="flex items-center gap-2.5">
                        <WebsiteFavicon url={row.url} name={row.name} />
                        <span className="truncate">{row.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-blue-500 transition-colors"
                      >
                        <span className="max-w-[200px] truncate">{row.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} title={row.note} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {row.httpStatus !== null ? row.httpStatus : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                      {formatMs(row.responseTimeMs)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 dark:text-slate-200">
                      {row.uptimePct !== null ? `${row.uptimePct}%` : '—'}
                    </td>
                    <td
                      className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400"
                      title={row.lastChecked ? formatDateTime(row.lastChecked) : 'Never checked'}
                    >
                      {row.lastChecked ? formatRelativeTime(row.lastChecked, now) : 'Never'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onCheckSingle(row)}
                          disabled={isChecking}
                          title={`Check ${row.name} now`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50 transition-colors"
                        >
                          {isChecking ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Play className="h-3 w-3" />
                          )}
                          Check
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestRemove(row)}
                          title={`Remove ${row.name}`}
                          className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1.5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                          aria-label={`Remove ${row.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
