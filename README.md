# Website Uptime & Performance Monitor

**Live Demo:** https://website-uptime-kappa.vercel.app/

A lightweight, frontend-only SaaS-style monitoring dashboard built as a college microproject using **React**, **Vite**, **Tailwind CSS**, **Recharts**, **Lucide React**, and browser **localStorage**.

## Features

- **20 Preconfigured Endpoints**: Includes 15 major public websites (Google, GitHub, Wikipedia, Amazon, Microsoft, YouTube, Netflix, Flipkart, Reddit, Stack Overflow, LinkedIn, Apple, Yahoo, Cloudflare, Bing), 3 simulated failing endpoints (`Campus Staging Portal`, `Legacy ERP Gateway`, `Payment Sandbox API`), and 2 CORS-restricted endpoints (`Partner Analytics Edge`, `Regional CDN Mirror`).
- **Live Browser Monitoring**: Concurrent reachability checks with bounded concurrency (`5` at a time), `8s` request timeouts via `AbortController`, and browser-observed response time measurements.
- **Honest CORS Handling**: Never treats CORS restrictions as website downtime and never fabricates HTTP status codes. Opaque cross-origin responses are classified as **Unknown / Restricted**, while determinate HTTP errors, timeouts, or unreachable hosts are marked **Offline**.
- **Automatic Scheduled Checks**: Configurable interval (`1`, `5`, `15`, or `30` minutes; defaults to `30` minutes) with countdown timer and live progress bar.
- **Interactive Analytics (Recharts)**:
  - Average response time comparison bar chart
  - Browser-observed latency trend line chart
  - Website status distribution donut chart
  - Website-wise observed uptime percentage chart (calculated strictly from determinate checks)
  - Time window filters (`Last Hour`, `24 Hours`, `7 Days`) and fastest/slowest website highlights
- **Searchable & Sortable Monitoring Table**: Search, status filtering, sorting, favicons, individual check triggers, and add/remove website controls.
- **Temporary Browser Storage (`localStorage`)**: Persists configurations, settings, and up to **7 days** of monitoring history (auto-pruned), with CSV export, history clearing, and full app reset.
- **7-Day Simulated Telemetry Dataset**: Generates realistic 7-day monitoring records stored locally in browser `localStorage`, with the ability to regenerate simulated data or test custom URLs live.
- **Dark & Light Themes**: Clean navy/charcoal dark SaaS aesthetic with light mode toggle.

## Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run ESLint
npm run lint

# 4. Build for production (Vercel-ready static bundle in dist/)
npm run build
```

## Technical Limitations

1. **Browser CORS Restrictions**: Standard browsers block JavaScript from reading cross-origin HTTP status codes unless the target server sends permissive CORS headers (`Access-Control-Allow-Origin`). Sites without CORS headers return an opaque response in `no-cors` mode and are reported honestly as **Unknown / Restricted**.
2. **Client-Side Latency vs. Server Latency**: Measured response times reflect browser-observed round-trip duration (including DNS, TLS, network transit, and browser scheduling), not isolated backend server processing time.
3. **Background Tab Throttling**: Automatic scheduled monitoring runs in the browser tab and requires the application to remain open. Modern browsers throttle `setInterval` timers when a tab is inactive.
4. **Local-Only Persistence**: Monitoring records are stored strictly in browser `localStorage` with a 7-day retention window and are scoped to the user's current browser profile.
