import { STATUS } from '../constants/defaultWebsites';

export default function StatusBadge({ status, title }) {
  if (status === STATUS.ONLINE) {
    return (
      <span
        title={title || 'Verified reachable via CORS'}
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Online
      </span>
    );
  }

  if (status === STATUS.OFFLINE) {
    return (
      <span
        title={title || 'Verified unreachable or HTTP error'}
        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Offline
      </span>
    );
  }

  if (status === STATUS.UNKNOWN) {
    return (
      <span
        title={title || 'CORS restricted or opaque response — status unverified'}
        className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Unknown / Restricted
      </span>
    );
  }

  return (
    <span
      title={title || 'Not yet checked'}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/70 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Unchecked
    </span>
  );
}
