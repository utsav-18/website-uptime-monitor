import { STATUS } from '../constants/defaultWebsites';

const BASELINE_PROFILES = {
  google: { baseMs: 78, jitter: 35, uptimeBias: 0.99, restrictedBias: 0.05 },
  github: { baseMs: 145, jitter: 55, uptimeBias: 0.98, restrictedBias: 0.06 },
  wikipedia: { baseMs: 120, jitter: 45, uptimeBias: 0.99, restrictedBias: 0.04 },
  amazon: { baseMs: 210, jitter: 85, uptimeBias: 0.96, restrictedBias: 0.08 },
  microsoft: { baseMs: 165, jitter: 60, uptimeBias: 0.97, restrictedBias: 0.06 },
  youtube: { baseMs: 130, jitter: 50, uptimeBias: 0.98, restrictedBias: 0.07 },
  netflix: { baseMs: 195, jitter: 70, uptimeBias: 0.95, restrictedBias: 0.1 },
  flipkart: { baseMs: 260, jitter: 110, uptimeBias: 0.92, restrictedBias: 0.12 },
  reddit: { baseMs: 240, jitter: 95, uptimeBias: 0.93, restrictedBias: 0.1 },
  stackoverflow: { baseMs: 155, jitter: 50, uptimeBias: 0.97, restrictedBias: 0.05 },
  linkedin: { baseMs: 225, jitter: 90, uptimeBias: 0.94, restrictedBias: 0.12 },
  apple: { baseMs: 138, jitter: 45, uptimeBias: 0.98, restrictedBias: 0.06 },
  yahoo: { baseMs: 280, jitter: 120, uptimeBias: 0.91, restrictedBias: 0.1 },
  cloudflare: { baseMs: 52, jitter: 22, uptimeBias: 0.995, restrictedBias: 0.03 },
  bing: { baseMs: 112, jitter: 42, uptimeBias: 0.98, restrictedBias: 0.05 },
};

function pseudoRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Generates simulated 7-day monitoring records strictly for Demo Mode.
 * Real browser observations are stored separately and never mixed with these records.
 */
export function generateSimulatedRecords(websites, now = Date.now()) {
  const records = [];
  // Generate checkpoints across 7 days:
  // - Every 15 min for last 2 hours (8 points)
  // - Every 2 hours for 2h-24h (11 points)
  // - Every 6 hours for 1d-7d (24 points)
  const offsetsMs = [];
  for (let m = 5; m <= 120; m += 15) {
    offsetsMs.push(m * 60 * 1000);
  }
  for (let h = 3; h <= 24; h += 2) {
    offsetsMs.push(h * 60 * 60 * 1000);
  }
  for (let h = 30; h <= 7 * 24 - 2; h += 6) {
    offsetsMs.push(h * 60 * 60 * 1000);
  }

  offsetsMs.sort((a, b) => b - a);

  websites.forEach((site, siteIdx) => {
    const profile = BASELINE_PROFILES[site.id] || {
      baseMs: 180,
      jitter: 70,
      uptimeBias: 0.95,
      restrictedBias: 0.08,
    };

    offsetsMs.forEach((offset, stepIdx) => {
      const timestamp = now - offset + Math.round((siteIdx - 7) * 400);
      const r1 = pseudoRandom(siteIdx * 97 + stepIdx * 31 + 11);
      const r2 = pseudoRandom(siteIdx * 53 + stepIdx * 79 + 29);

      let status = STATUS.ONLINE;
      let httpStatus = 200;
      let responseTimeMs = Math.max(
        24,
        Math.round(profile.baseMs + (r2 - 0.35) * profile.jitter)
      );
      let note = 'Simulated HTTP 200 OK check (Demo Mode)';

      if (r1 > profile.uptimeBias) {
        status = STATUS.OFFLINE;
        httpStatus = r2 > 0.5 ? 503 : null;
        responseTimeMs = httpStatus ? Math.round(profile.baseMs * 2.8) : null;
        note = httpStatus
          ? 'Simulated HTTP 503 Service Unavailable (Demo Mode)'
          : 'Simulated request timeout (Demo Mode)';
      } else if (r1 > profile.uptimeBias - profile.restrictedBias) {
        status = STATUS.UNKNOWN;
        httpStatus = null;
        note = 'Simulated CORS restriction / opaque response (Demo Mode)';
      }

      records.push({
        id: `demo_${site.id}_${stepIdx}_${timestamp}`,
        websiteId: site.id,
        websiteName: site.name,
        websiteUrl: site.url,
        status,
        httpStatus,
        responseTimeMs,
        timestamp,
        isSimulated: true,
        note,
      });
    });
  });

  return records.sort((a, b) => a.timestamp - b.timestamp);
}
