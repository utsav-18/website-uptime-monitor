import {
  DEFAULT_SETTINGS,
  DEFAULT_WEBSITES,
  SEVEN_DAYS_MS,
  STATUS,
} from '../constants/defaultWebsites';

const STORAGE_KEYS = {
  WEBSITES: 'wupm_websites_v1',
  REAL_RECORDS: 'wupm_real_records_v1',
  DEMO_RECORDS: 'wupm_demo_records_v1',
  SETTINGS: 'wupm_settings_v1',
  TIMESTAMPS: 'wupm_timestamps_v1',
};

const VALID_STATUSES = new Set([STATUS.ONLINE, STATUS.OFFLINE, STATUS.UNKNOWN]);

function safeGetItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error?.name === 'QuotaExceededError' ? 'Storage quota exceeded' : 'Storage unavailable',
    };
  }
}

function safeParseJSON(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function pruneOldRecords(records, now = Date.now()) {
  if (!Array.isArray(records)) return [];
  const cutoff = now - SEVEN_DAYS_MS;
  return records.filter((rec) => {
    if (!rec || typeof rec !== 'object') return false;
    if (typeof rec.id !== 'string' || typeof rec.websiteId !== 'string') return false;
    if (!VALID_STATUSES.has(rec.status)) return false;
    if (typeof rec.timestamp !== 'number' || !Number.isFinite(rec.timestamp)) return false;
    return rec.timestamp >= cutoff;
  });
}

export function loadWebsites() {
  const parsed = safeParseJSON(safeGetItem(STORAGE_KEYS.WEBSITES), null);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return DEFAULT_WEBSITES.map((site) => ({ ...site }));
  }

  const valid = parsed.filter(
    (site) =>
      site &&
      typeof site === 'object' &&
      typeof site.id === 'string' &&
      typeof site.name === 'string' &&
      typeof site.url === 'string'
  );

  return valid.length > 0 ? valid : DEFAULT_WEBSITES.map((site) => ({ ...site }));
}

export function saveWebsites(websites) {
  return safeSetItem(STORAGE_KEYS.WEBSITES, JSON.stringify(websites));
}

export function loadRecords(isDemo = false) {
  const key = isDemo ? STORAGE_KEYS.DEMO_RECORDS : STORAGE_KEYS.REAL_RECORDS;
  const parsed = safeParseJSON(safeGetItem(key), []);
  const pruned = pruneOldRecords(parsed);
  if (Array.isArray(parsed) && pruned.length !== parsed.length) {
    safeSetItem(key, JSON.stringify(pruned));
  }
  return pruned;
}

export function saveRecords(records, isDemo = false) {
  const key = isDemo ? STORAGE_KEYS.DEMO_RECORDS : STORAGE_KEYS.REAL_RECORDS;
  const pruned = pruneOldRecords(records);
  const result = safeSetItem(key, JSON.stringify(pruned));
  if (!result.ok && pruned.length > 500) {
    // Gracefully trim oldest records if browser storage quota is reached
    const trimmed = pruned.slice(-500);
    return safeSetItem(key, JSON.stringify(trimmed));
  }
  return result;
}

export function clearRecords(isDemo = false) {
  const key = isDemo ? STORAGE_KEYS.DEMO_RECORDS : STORAGE_KEYS.REAL_RECORDS;
  return safeSetItem(key, JSON.stringify([]));
}

export function loadSettings() {
  const parsed = safeParseJSON(safeGetItem(STORAGE_KEYS.SETTINGS), null);
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const validIntervals = new Set([1, 5, 15, 30]);
  return {
    intervalMinutes: validIntervals.has(Number(parsed.intervalMinutes))
      ? Number(parsed.intervalMinutes)
      : DEFAULT_SETTINGS.intervalMinutes,
    autoMonitor:
      typeof parsed.autoMonitor === 'boolean' ? parsed.autoMonitor : DEFAULT_SETTINGS.autoMonitor,
    theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : DEFAULT_SETTINGS.theme,
    demoMode: typeof parsed.demoMode === 'boolean' ? parsed.demoMode : DEFAULT_SETTINGS.demoMode,
  };
}

export function saveSettings(settings) {
  return safeSetItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadTimestamps() {
  const parsed = safeParseJSON(safeGetItem(STORAGE_KEYS.TIMESTAMPS), null);
  if (!parsed || typeof parsed !== 'object') {
    return { realLastCheck: null, demoLastCheck: null };
  }
  return {
    realLastCheck: typeof parsed.realLastCheck === 'number' ? parsed.realLastCheck : null,
    demoLastCheck: typeof parsed.demoLastCheck === 'number' ? parsed.demoLastCheck : null,
  };
}

export function saveTimestamps(timestamps) {
  return safeSetItem(STORAGE_KEYS.TIMESTAMPS, JSON.stringify(timestamps));
}

export function resetAllStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to clear browser storage' };
  }
}

export function exportRecordsToCSV(records, websites, isDemo = false) {
  const websiteMap = new Map(websites.map((w) => [w.id, w]));
  const headers = [
    'Record ID',
    'Timestamp (ISO)',
    'Website Name',
    'URL',
    'Status',
    'HTTP Status Code',
    'Browser-Observed Latency (ms)',
    'Data Source',
    'Check Note',
  ];

  const escapeCSV = (value) => {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = [...records]
    .sort((a, b) => b.timestamp - a.timestamp)
    .map((rec) => {
      const site = websiteMap.get(rec.websiteId);
      return [
        rec.id,
        new Date(rec.timestamp).toISOString(),
        rec.websiteName || site?.name || 'Unknown',
        rec.websiteUrl || site?.url || '',
        rec.status,
        rec.httpStatus ?? '',
        rec.responseTimeMs ?? '',
        rec.isSimulated || isDemo ? 'Simulated (Demo Mode)' : 'Live Browser Observation',
        rec.note || '',
      ]
        .map(escapeCSV)
        .join(',');
    });

  const csvContent = [headers.map(escapeCSV).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  link.href = url;
  link.download = `uptime-monitor-${isDemo ? 'demo' : 'live'}-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
