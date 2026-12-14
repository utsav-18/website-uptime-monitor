import { useState } from 'react';
import { Globe } from 'lucide-react';
import { getFaviconUrl } from '../utils/formatters';

export default function WebsiteFavicon({ url, name }) {
  const [failed, setFailed] = useState(false);

  if (failed || !url) {
    return (
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400">
        <Globe className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <img
        src={getFaviconUrl(url)}
        alt={`${name} icon`}
        className="h-4 w-4 object-contain"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
