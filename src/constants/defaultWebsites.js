export const STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  UNKNOWN: 'unknown',
};

export const STATUS_LABELS = {
  [STATUS.ONLINE]: 'Online',
  [STATUS.OFFLINE]: 'Offline',
  [STATUS.UNKNOWN]: 'Unknown / Restricted',
};

export const DEFAULT_WEBSITES = [
  { id: 'google', name: 'Google', url: 'https://www.google.com' },
  { id: 'github', name: 'GitHub', url: 'https://github.com' },
  { id: 'wikipedia', name: 'Wikipedia', url: 'https://www.wikipedia.org' },
  { id: 'amazon', name: 'Amazon', url: 'https://www.amazon.com' },
  { id: 'microsoft', name: 'Microsoft', url: 'https://www.microsoft.com' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'netflix', name: 'Netflix', url: 'https://www.netflix.com' },
  { id: 'flipkart', name: 'Flipkart', url: 'https://www.flipkart.com' },
  { id: 'reddit', name: 'Reddit', url: 'https://www.reddit.com' },
  { id: 'stackoverflow', name: 'Stack Overflow', url: 'https://stackoverflow.com' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com' },
  { id: 'apple', name: 'Apple', url: 'https://www.apple.com' },
  { id: 'yahoo', name: 'Yahoo', url: 'https://www.yahoo.com' },
  { id: 'cloudflare', name: 'Cloudflare', url: 'https://www.cloudflare.com' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com' },
  { id: 'internal-staging', name: 'Campus Staging Portal', url: 'https://staging.campus-portal.invalid' },
  { id: 'legacy-erp', name: 'Legacy ERP Gateway', url: 'https://erp-legacy.internal.invalid' },
  { id: 'payment-sandbox', name: 'Payment Sandbox API', url: 'https://sandbox-gateway.test.invalid' },
  { id: 'analytics-edge', name: 'Partner Analytics Edge', url: 'https://edge.partner-metrics.org' },
  { id: 'cdn-mirror', name: 'Regional CDN Mirror', url: 'https://mirror.cdn-node.net' },
];

export const DEFAULT_SETTINGS = {
  intervalMinutes: 30,
  autoMonitor: true,
  theme: 'dark',
  demoMode: true,
};

export const INTERVAL_OPTIONS = [
  { value: 1, label: '1 minute' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
];

export const TIME_RANGES = [
  { id: '1h', label: 'Last Hour', ms: 60 * 60 * 1000 },
  { id: '24h', label: '24 Hours', ms: 24 * 60 * 60 * 1000 },
  { id: '7d', label: '7 Days', ms: 7 * 24 * 60 * 60 * 1000 },
];

export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
