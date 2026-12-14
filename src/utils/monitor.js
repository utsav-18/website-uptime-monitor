import { STATUS } from '../constants/defaultWebsites';

function createRecordId(websiteId) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `rec_${websiteId}_${Date.now()}_${rand}`;
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  try {
    const response = await fetch(url, {
      ...options,
      cache: 'no-store',
      signal: controller.signal,
    });
    const elapsed = Math.max(1, Math.round(performance.now() - start));
    return { ok: true, response, elapsed };
  } catch (error) {
    const elapsed = Math.max(1, Math.round(performance.now() - start));
    return { ok: false, error, elapsed };
  } finally {
    window.clearTimeout(timerId);
  }
}

/**
 * Checks a single website from the browser.
 * Respects CORS restrictions:
 * - Never treats CORS blocks or opaque responses as website downtime.
 * - Never fabricates HTTP status codes.
 * - Classifies opaque / unverified responses as 'unknown' ("Unknown / Restricted").
 */
export async function checkSingleWebsite(website, timeoutMs = 8000) {
  const timestamp = Date.now();

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      id: createRecordId(website.id),
      websiteId: website.id,
      websiteName: website.name,
      websiteUrl: website.url,
      status: STATUS.OFFLINE,
      httpStatus: null,
      responseTimeMs: null,
      timestamp,
      isSimulated: false,
      note: 'Browser network interface is offline',
    };
  }

  // Attempt 1: CORS-enabled request to obtain verified HTTP status if permitted
  const corsAttempt = await fetchWithTimeout(
    website.url,
    { method: 'GET', mode: 'cors', redirect: 'follow' },
    timeoutMs
  );

  if (corsAttempt.ok) {
    const { response, elapsed } = corsAttempt;
    if (response.type !== 'opaque' && response.status > 0) {
      const isOnline = response.status >= 200 && response.status < 400;
      return {
        id: createRecordId(website.id),
        websiteId: website.id,
        websiteName: website.name,
        websiteUrl: website.url,
        status: isOnline ? STATUS.ONLINE : STATUS.OFFLINE,
        httpStatus: response.status,
        responseTimeMs: elapsed,
        timestamp,
        isSimulated: false,
        note: isOnline
          ? `Verified HTTP ${response.status} via CORS`
          : `Verified HTTP error ${response.status}`,
      };
    }

    // Opaque response must be treated as unverified
    return {
      id: createRecordId(website.id),
      websiteId: website.id,
      websiteName: website.name,
      websiteUrl: website.url,
      status: STATUS.UNKNOWN,
      httpStatus: null,
      responseTimeMs: elapsed,
      timestamp,
      isSimulated: false,
      note: 'Opaque response — availability & status unverified',
    };
  }

  if (corsAttempt.error?.name === 'AbortError') {
    return {
      id: createRecordId(website.id),
      websiteId: website.id,
      websiteName: website.name,
      websiteUrl: website.url,
      status: STATUS.OFFLINE,
      httpStatus: null,
      responseTimeMs: null,
      timestamp,
      isSimulated: false,
      note: `Request timed out after ${Math.round(timeoutMs / 1000)}s`,
    };
  }

  // Attempt 2: Distinguish CORS-restricted reachable hosts (opaque response)
  // from unreachable / DNS-failing hosts (network error)
  const noCorsAttempt = await fetchWithTimeout(
    website.url,
    { method: 'GET', mode: 'no-cors', redirect: 'follow' },
    timeoutMs
  );

  if (noCorsAttempt.ok) {
    return {
      id: createRecordId(website.id),
      websiteId: website.id,
      websiteName: website.name,
      websiteUrl: website.url,
      status: STATUS.UNKNOWN,
      httpStatus: null,
      responseTimeMs: noCorsAttempt.elapsed,
      timestamp,
      isSimulated: false,
      note: 'CORS restricted (opaque response — HTTP status unavailable)',
    };
  }

  if (noCorsAttempt.error?.name === 'AbortError') {
    return {
      id: createRecordId(website.id),
      websiteId: website.id,
      websiteName: website.name,
      websiteUrl: website.url,
      status: STATUS.OFFLINE,
      httpStatus: null,
      responseTimeMs: null,
      timestamp,
      isSimulated: false,
      note: `Request timed out after ${Math.round(timeoutMs / 1000)}s`,
    };
  }

  return {
    id: createRecordId(website.id),
    websiteId: website.id,
    websiteName: website.name,
    websiteUrl: website.url,
    status: STATUS.OFFLINE,
    httpStatus: null,
    responseTimeMs: null,
    timestamp,
    isSimulated: false,
    note: 'Network failure or host unreachable from browser',
  };
}

/**
 * Generates a simulated single-check record when Demo Mode is active.
 */
export async function simulateWebsiteCheck(website) {
  // Brief realistic delay so progress indicator & loading states visibly respond
  const delay = 140 + Math.round(Math.random() * 240);
  await new Promise((resolve) => window.setTimeout(resolve, delay));

  const roll = Math.random();
  let status = STATUS.ONLINE;
  let httpStatus = 200;
  let responseTimeMs = Math.round(55 + Math.random() * 210);
  let note = 'Simulated HTTP 200 OK check (Demo Mode)';

  if (roll > 0.94) {
    status = STATUS.OFFLINE;
    httpStatus = Math.random() > 0.5 ? 503 : null;
    responseTimeMs = httpStatus ? Math.round(350 + Math.random() * 450) : null;
    note = httpStatus
      ? 'Simulated HTTP 503 Service Unavailable (Demo Mode)'
      : 'Simulated request timeout (Demo Mode)';
  } else if (roll > 0.85) {
    status = STATUS.UNKNOWN;
    httpStatus = null;
    note = 'Simulated CORS restriction / opaque response (Demo Mode)';
  }

  return {
    id: `demo_${website.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    websiteId: website.id,
    websiteName: website.name,
    websiteUrl: website.url,
    status,
    httpStatus,
    responseTimeMs,
    timestamp: Date.now(),
    isSimulated: true,
    note,
  };
}

/**
 * Runs website checks concurrently with a bounded worker pool.
 */
export async function checkWebsitesConcurrently(
  websites,
  { concurrency = 5, timeoutMs = 8000, isDemo = false, onProgress } = {}
) {
  if (!websites || websites.length === 0) return [];

  const results = new Array(websites.length);
  let nextIndex = 0;
  let completed = 0;

  async function worker() {
    while (nextIndex < websites.length) {
      const currentIdx = nextIndex;
      nextIndex += 1;
      const site = websites[currentIdx];

      const record = isDemo
        ? await simulateWebsiteCheck(site)
        : await checkSingleWebsite(site, timeoutMs);

      results[currentIdx] = record;
      completed += 1;
      if (typeof onProgress === 'function') {
        onProgress({
          completed,
          total: websites.length,
          website: site,
          record,
        });
      }
    }
  }

  const workerCount = Math.min(concurrency, websites.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}
