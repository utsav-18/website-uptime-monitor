import { STATUS, TIME_RANGES } from '../constants/defaultWebsites';
import { formatShortTime } from './formatters';

export function filterRecordsByRange(records, rangeId, now = Date.now()) {
  const range = TIME_RANGES.find((r) => r.id === rangeId) || TIME_RANGES[1];
  const cutoff = now - range.ms;
  return records.filter((rec) => rec.timestamp >= cutoff);
}

export function computeSummaryStats(websites, allRecords, filteredRecords) {
  // Latest record per configured website (from all retained records)
  const latestMap = new Map();
  for (const rec of allRecords) {
    const existing = latestMap.get(rec.websiteId);
    if (!existing || rec.timestamp > existing.timestamp) {
      latestMap.set(rec.websiteId, rec);
    }
  }

  let onlineWebsites = 0;
  let offlineWebsites = 0;
  let unknownWebsites = 0;
  let uncheckedWebsites = 0;

  for (const site of websites) {
    const latest = latestMap.get(site.id);
    if (!latest) {
      uncheckedWebsites += 1;
    } else if (latest.status === STATUS.ONLINE) {
      onlineWebsites += 1;
    } else if (latest.status === STATUS.OFFLINE) {
      offlineWebsites += 1;
    } else {
      unknownWebsites += 1;
    }
  }

  // Analysis on filteredRecords
  let successfulChecks = 0;
  let failedChecks = 0;
  let unknownChecks = 0;
  const validLatencies = [];

  for (const rec of filteredRecords) {
    if (rec.status === STATUS.ONLINE) successfulChecks += 1;
    else if (rec.status === STATUS.OFFLINE) failedChecks += 1;
    else unknownChecks += 1;

    if (typeof rec.responseTimeMs === 'number' && Number.isFinite(rec.responseTimeMs)) {
      validLatencies.push(rec.responseTimeMs);
    }
  }

  const totalChecks = filteredRecords.length;
  const determinateChecks = successfulChecks + failedChecks;

  // Strictly calculate uptime from determinate observations only
  const observedUptimePct =
    determinateChecks > 0
      ? Number(((successfulChecks / determinateChecks) * 100).toFixed(1))
      : null;

  const unknownProportionPct =
    totalChecks > 0 ? Number(((unknownChecks / totalChecks) * 100).toFixed(1)) : 0;

  const avgResponseMs =
    validLatencies.length > 0
      ? Math.round(validLatencies.reduce((sum, v) => sum + v, 0) / validLatencies.length)
      : null;

  const minResponseMs = validLatencies.length > 0 ? Math.min(...validLatencies) : null;
  const maxResponseMs = validLatencies.length > 0 ? Math.max(...validLatencies) : null;

  // Per-website metrics within filteredRecords (and overall uptime for table)
  const perSiteFiltered = new Map();
  const perSiteAll = new Map();

  for (const site of websites) {
    perSiteFiltered.set(site.id, {
      site,
      latencies: [],
      online: 0,
      offline: 0,
      unknown: 0,
    });
    perSiteAll.set(site.id, { online: 0, offline: 0, unknown: 0 });
  }

  for (const rec of filteredRecords) {
    const bucket = perSiteFiltered.get(rec.websiteId);
    if (!bucket) continue;
    if (rec.status === STATUS.ONLINE) bucket.online += 1;
    else if (rec.status === STATUS.OFFLINE) bucket.offline += 1;
    else bucket.unknown += 1;

    if (typeof rec.responseTimeMs === 'number' && Number.isFinite(rec.responseTimeMs)) {
      bucket.latencies.push(rec.responseTimeMs);
    }
  }

  for (const rec of allRecords) {
    const bucket = perSiteAll.get(rec.websiteId);
    if (!bucket) continue;
    if (rec.status === STATUS.ONLINE) bucket.online += 1;
    else if (rec.status === STATUS.OFFLINE) bucket.offline += 1;
    else bucket.unknown += 1;
  }

  const avgResponseByWebsite = [];
  const uptimeByWebsite = [];

  for (const [, entry] of perSiteFiltered) {
    const { site, latencies, online, offline, unknown } = entry;
    const latest = latestMap.get(site.id);

    if (latencies.length > 0) {
      const avgMs = Math.round(latencies.reduce((s, v) => s + v, 0) / latencies.length);
      avgResponseByWebsite.push({
        id: site.id,
        name: site.name,
        avgMs,
        minMs: Math.min(...latencies),
        maxMs: Math.max(...latencies),
        samples: latencies.length,
        status: latest?.status || STATUS.UNKNOWN,
      });
    }

    const det = online + offline;
    if (det > 0 || unknown > 0) {
      uptimeByWebsite.push({
        id: site.id,
        name: site.name,
        uptimePct: det > 0 ? Number(((online / det) * 100).toFixed(1)) : null,
        online,
        offline,
        unknown,
      });
    }
  }

  avgResponseByWebsite.sort((a, b) => a.avgMs - b.avgMs);
  const fastestWebsite = avgResponseByWebsite.length > 0 ? avgResponseByWebsite[0] : null;
  const slowestWebsite =
    avgResponseByWebsite.length > 0 ? avgResponseByWebsite[avgResponseByWebsite.length - 1] : null;

  const statusDistribution = [
    { name: 'Online', value: onlineWebsites, color: '#10b981' },
    { name: 'Offline', value: offlineWebsites, color: '#ef4444' },
    {
      name: 'Unknown / Restricted',
      value: unknownWebsites + uncheckedWebsites,
      color: '#f59e0b',
    },
  ].filter((item) => item.value > 0);

  return {
    latestMap,
    perSiteAll,
    totalWebsites: websites.length,
    onlineWebsites,
    offlineWebsites,
    unknownWebsites,
    uncheckedWebsites,
    totalChecks,
    successfulChecks,
    failedChecks,
    unknownChecks,
    determinateChecks,
    observedUptimePct,
    unknownProportionPct,
    avgResponseMs,
    minResponseMs,
    maxResponseMs,
    fastestWebsite,
    slowestWebsite,
    avgResponseByWebsite,
    uptimeByWebsite: uptimeByWebsite.filter((u) => u.uptimePct !== null),
    statusDistribution,
  };
}

/**
 * Buckets filtered records into chronological points for the Response Time Trend line chart.
 */
export function buildResponseTrendSeries(filteredRecords, rangeId) {
  const valid = filteredRecords
    .filter((r) => typeof r.responseTimeMs === 'number' && Number.isFinite(r.responseTimeMs))
    .sort((a, b) => a.timestamp - b.timestamp);

  if (valid.length === 0) return [];

  const bucketMs =
    rangeId === '1h'
      ? 5 * 60 * 1000
      : rangeId === '24h'
        ? 60 * 60 * 1000
        : 6 * 60 * 60 * 1000;

  const buckets = new Map();
  for (const rec of valid) {
    const bucketTs = Math.floor(rec.timestamp / bucketMs) * bucketMs;
    if (!buckets.has(bucketTs)) {
      buckets.set(bucketTs, {
        timestamp: bucketTs,
        latencies: [],
        online: 0,
        offline: 0,
        unknown: 0,
      });
    }
    const b = buckets.get(bucketTs);
    b.latencies.push(rec.responseTimeMs);
    if (rec.status === STATUS.ONLINE) b.online += 1;
    else if (rec.status === STATUS.OFFLINE) b.offline += 1;
    else b.unknown += 1;
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((b) => ({
      timestamp: b.timestamp,
      label: formatShortTime(b.timestamp, rangeId),
      avgMs: Math.round(b.latencies.reduce((s, v) => s + v, 0) / b.latencies.length),
      minMs: Math.min(...b.latencies),
      maxMs: Math.max(...b.latencies),
      checks: b.latencies.length,
    }));
}
