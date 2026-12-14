import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BarChart3, Clock, Snail, TrendingUp } from 'lucide-react';
import { STATUS, TIME_RANGES } from '../constants/defaultWebsites';
import { formatMs } from '../utils/formatters';

function EmptyChart({ message }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 px-4 text-center">
      <BarChart3 className="h-8 w-8 text-slate-400 dark:text-slate-600" />
      <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {message}
      </p>
    </div>
  );
}

function CustomTooltip({ active, payload, label, unit = 'ms' }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] px-3 py-2 text-xs shadow-lg">
      {label && (
        <div className="mb-1 font-semibold text-slate-900 dark:text-slate-100">
          {label}
        </div>
      )}
      {payload.map((entry, idx) => (
        <div
          key={`${entry.name}-${idx}`}
          className="flex items-center justify-between gap-4 py-0.5 text-slate-600 dark:text-slate-300"
        >
          <span className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.payload?.color || '#3b82f6' }}
            />
            {entry.name}:
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {entry.value}
            {unit ? ` ${unit}` : ''}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ChartsSection({
  stats,
  trendSeries,
  timeRange,
  onChangeTimeRange,
  theme,
  showAllCharts = true,
}) {
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const axisTextColor = isDark ? '#94a3b8' : '#64748b';

  const getBarColor = (status) => {
    if (status === STATUS.ONLINE) return '#10b981';
    if (status === STATUS.OFFLINE) return '#ef4444';
    return '#3b82f6';
  };

  return (
    <div className="space-y-4">
      {/* Time Range Filter + Fastest/Slowest Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Observation Window:
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-0.5">
            {TIME_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                onClick={() => onChangeTimeRange(range.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  timeRange === range.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fastest & Slowest Chips */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5">
            <Award className="h-3.5 w-3.5 text-emerald-500" />
            <span className="text-slate-500 dark:text-slate-400">Fastest:</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {stats.fastestWebsite
                ? `${stats.fastestWebsite.name} (${formatMs(stats.fastestWebsite.avgMs)})`
                : 'N/A'}
            </span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-1.5">
            <Snail className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-slate-500 dark:text-slate-400">Slowest:</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {stats.slowestWebsite
                ? `${stats.slowestWebsite.name} (${formatMs(stats.slowestWebsite.avgMs)})`
                : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Top Row: Line Trend + Status Donut */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Line Chart: Response Time Trend */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                Browser-Observed Response Time Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average client-side round-trip latency across checks (ms)
              </p>
            </div>
          </div>

          {trendSeries.length === 0 ? (
            <EmptyChart message="No valid latency observations in the selected time range yet. Click 'Check All Websites' or enable Demo Mode." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendSeries} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisTextColor, fontSize: 11 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTextColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="ms"
                  />
                  <Tooltip content={<CustomTooltip unit="ms" />} />
                  <Line
                    type="monotone"
                    dataKey="avgMs"
                    name="Avg Latency"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="minMs"
                    name="Min Latency"
                    stroke="#10b981"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Donut Chart: Website Status Distribution */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Website Status Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current latest status across {stats.totalWebsites} websites
            </p>
          </div>

          {stats.statusDistribution.length === 0 ? (
            <EmptyChart message="No websites configured." />
          ) : (
            <div className="flex h-64 flex-col items-center justify-between">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {stats.statusDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip unit="sites" />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pb-1 text-xs">
                {stats.statusDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-600 dark:text-slate-300">
                      {item.name} ({item.value})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Avg Response Time Bar Chart + Website-wise Uptime % Chart */}
      <div className={`grid grid-cols-1 gap-4 ${showAllCharts ? 'lg:grid-cols-2' : ''}`}>
        {/* Bar Chart: Average Website Response Times */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Average Response Time by Website
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sorted fastest to slowest (browser-observed latency)
            </p>
          </div>

          {stats.avgResponseByWebsite.length === 0 ? (
            <EmptyChart message="No response time measurements recorded in this window." />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.avgResponseByWebsite}
                  margin={{ top: 8, right: 12, left: -8, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: axisTextColor, fontSize: 10 }}
                    axisLine={{ stroke: gridColor }}
                    tickLine={false}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={52}
                  />
                  <YAxis
                    tick={{ fill: axisTextColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="ms"
                  />
                  <Tooltip content={<CustomTooltip unit="ms" />} />
                  <Bar dataKey="avgMs" name="Avg Latency" radius={[4, 4, 0, 0]} maxBarSize={32}>
                    {stats.avgResponseByWebsite.map((entry) => (
                      <Cell key={entry.id} fill={getBarColor(entry.status)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Website-wise Uptime Percentage */}
        {showAllCharts && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#111827] p-4 shadow-xs">
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Website-wise Observed Uptime (%)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Computed from determinate checks only (excludes CORS-restricted unknowns)
              </p>
            </div>

            {stats.uptimeByWebsite.length === 0 ? (
              <EmptyChart message="No determinate uptime observations in this window. CORS-restricted checks do not count as uptime or downtime." />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.uptimeByWebsite}
                    margin={{ top: 8, right: 12, left: -8, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: axisTextColor, fontSize: 10 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={52}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: axisTextColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip content={<CustomTooltip unit="%" />} />
                    <Bar dataKey="uptimePct" name="Observed Uptime" radius={[4, 4, 0, 0]} maxBarSize={32}>
                      {stats.uptimeByWebsite.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.uptimePct >= 95 ? '#10b981' : entry.uptimePct >= 80 ? '#f59e0b' : '#ef4444'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
