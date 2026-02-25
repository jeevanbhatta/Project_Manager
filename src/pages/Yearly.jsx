import { useState, useMemo } from 'react';
import { useStats } from '../hooks/useTasks';
import { formatEstimate } from '../utils/dates';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Target,
  Zap,
  Award,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Timer,
  Hourglass,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PRIORITY_COLORS = {
  urgent: '#FF3B30',
  high: '#FF9500',
  medium: '#007AFF',
  low: '#8E8E93',
};

export default function Yearly() {
  const [year, setYear] = useState(new Date().getFullYear());
  const { stats, loading } = useStats(year);

  const chartData = useMemo(() => {
    if (!stats?.monthlyData) return [];
    return stats.monthlyData.map((m, i) => ({
      name: MONTHS[i],
      created: m.created,
      completed: m.completed,
    }));
  }, [stats]);

  const priorityData = useMemo(() => {
    if (!stats?.priorityDist) return [];
    return stats.priorityDist.map(p => ({
      name: p.priority.charAt(0).toUpperCase() + p.priority.slice(1),
      value: p.count,
      color: PRIORITY_COLORS[p.priority] || '#8E8E93',
    }));
  }, [stats]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-apple-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Find best month
  const bestMonth = chartData.reduce(
    (best, m, i) => (m.completed > best.count ? { month: MONTHS[i], count: m.completed } : best),
    { month: '-', count: 0 }
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <BarChart3 size={28} className="text-apple-indigo" strokeWidth={1.8} />
            <h1 className="text-[32px] font-bold tracking-tight text-apple-text-primary">
              {year} in Review
            </h1>
          </div>
          <p className="text-[15px] text-apple-text-secondary">
            Your productivity overview for the year
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setYear(y => y - 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronLeft size={18} className="text-apple-text-secondary" />
          </button>
          <span className="px-3 text-[15px] font-semibold text-apple-text-primary min-w-[60px] text-center">
            {year}
          </span>
          <button
            onClick={() => setYear(y => y + 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronRight size={18} className="text-apple-text-secondary" />
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-3 animate-fade-in" style={{ animationDelay: '50ms' }}>
        <MetricCard
          icon={Target}
          label="Total Tasks"
          value={stats.total}
          color="text-apple-blue"
          bg="bg-apple-blue/10"
        />
        <MetricCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          color="text-apple-green"
          bg="bg-apple-green/10"
          subtitle={`${stats.completionRate}% rate`}
        />
        <MetricCard
          icon={Zap}
          label="Best Month"
          value={bestMonth.month}
          color="text-apple-orange"
          bg="bg-apple-orange/10"
          subtitle={`${bestMonth.count} completed`}
        />
        <MetricCard
          icon={AlertTriangle}
          label="Overdue"
          value={stats.overdue}
          color="text-apple-red"
          bg="bg-apple-red/10"
        />
      </div>

      {/* Completion Rate Ring */}
      <div className="grid grid-cols-3 gap-4 animate-fade-in" style={{ animationDelay: '80ms' }}>
        <div className="col-span-2 card p-6">
          <h3 className="text-[15px] font-semibold text-apple-text-primary mb-6">
            Monthly Activity
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#007AFF" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#007AFF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34C759" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#34C759" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#86868B' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#86868B' }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(12px)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="created"
                stroke="#007AFF"
                strokeWidth={2}
                fill="url(#colorCreated)"
                name="Created"
              />
              <Area
                type="monotone"
                dataKey="completed"
                stroke="#34C759"
                strokeWidth={2}
                fill="url(#colorCompleted)"
                name="Completed"
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-apple-blue" />
              <span className="text-[12px] text-apple-text-secondary">Created</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-apple-green" />
              <span className="text-[12px] text-apple-text-secondary">Completed</span>
            </div>
          </div>
        </div>

        {/* Completion Ring */}
        <div className="card p-6 flex flex-col items-center justify-center">
          <h3 className="text-[15px] font-semibold text-apple-text-primary mb-4">
            Completion Rate
          </h3>
          <div className="relative w-32 h-32">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#F2F2F7"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#34C759"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${stats.completionRate * 2.64} ${264 - stats.completionRate * 2.64}`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[28px] font-bold text-apple-text-primary">
                {stats.completionRate}%
              </span>
            </div>
          </div>
          <div className="text-center mt-4">
            <p className="text-[12px] text-apple-text-tertiary">
              {stats.completed} of {stats.total} tasks
            </p>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-4 animate-fade-in" style={{ animationDelay: '120ms' }}>
        {/* Priority Distribution */}
        <div className="card p-6">
          <h3 className="text-[15px] font-semibold text-apple-text-primary mb-4">
            Priority Breakdown
          </h3>
          {priorityData.length > 0 ? (
            <div className="space-y-3">
              {priorityData.map(item => {
                const total = priorityData.reduce((sum, p) => sum + p.value, 0);
                const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[13px] font-medium text-apple-text-primary">{item.name}</span>
                      </div>
                      <span className="text-[12px] text-apple-text-secondary">{item.value} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 bg-apple-gray-5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[13px] text-apple-text-tertiary text-center py-8">No data yet</p>
          )}
        </div>

        {/* Categories */}
        <div className="card p-6">
          <h3 className="text-[15px] font-semibold text-apple-text-primary mb-4">
            Categories
          </h3>
          {stats.categoryDist && stats.categoryDist.length > 0 ? (
            <div className="space-y-3">
              {stats.categoryDist.slice(0, 8).map(cat => {
                const total = stats.categoryDist.reduce((sum, c) => sum + c.count, 0);
                const pct = total > 0 ? Math.round((cat.count / total) * 100) : 0;
                return (
                  <div key={cat.category}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[13px] font-medium text-apple-text-primary">{cat.category}</span>
                      <span className="text-[12px] text-apple-text-secondary">{cat.count}</span>
                    </div>
                    <div className="h-1.5 bg-apple-gray-5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-apple-indigo transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[13px] text-apple-text-tertiary text-center py-8">
              Add categories to your tasks to see them here
            </p>
          )}
        </div>
      </div>

      {/* Time Estimates Overview */}
      {stats.totalEstimate > 0 && (
        <div className="card p-6 animate-fade-in" style={{ animationDelay: '140ms' }}>
          <h3 className="text-[15px] font-semibold text-apple-text-primary mb-4">
            Time Investment
          </h3>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-apple bg-apple-blue/10 flex items-center justify-center">
                <Timer size={20} className="text-apple-blue" />
              </div>
              <div>
                <div className="text-[20px] font-bold text-apple-text-primary">{formatEstimate(stats.totalEstimate)}</div>
                <div className="text-[12px] text-apple-text-tertiary">Total Estimated</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-apple bg-apple-green/10 flex items-center justify-center">
                <CheckCircle2 size={20} className="text-apple-green" />
              </div>
              <div>
                <div className="text-[20px] font-bold text-apple-text-primary">{formatEstimate(stats.completedEstimate)}</div>
                <div className="text-[12px] text-apple-text-tertiary">Completed</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-apple bg-apple-orange/10 flex items-center justify-center">
                <Hourglass size={20} className="text-apple-orange" />
              </div>
              <div>
                <div className="text-[20px] font-bold text-apple-text-primary">{formatEstimate(stats.remainingEstimate)}</div>
                <div className="text-[12px] text-apple-text-tertiary">Remaining</div>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] text-apple-text-secondary">Time Progress</span>
              <span className="text-[12px] font-medium text-apple-text-primary">
                {stats.totalEstimate > 0 ? Math.round((stats.completedEstimate / stats.totalEstimate) * 100) : 0}%
              </span>
            </div>
            <div className="h-2.5 bg-apple-gray-5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-apple-blue to-apple-green rounded-full transition-all duration-700"
                style={{ width: `${stats.totalEstimate > 0 ? Math.round((stats.completedEstimate / stats.totalEstimate) * 100) : 0}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Status overview */}
      <div className="card p-6 animate-fade-in" style={{ animationDelay: '150ms' }}>
        <h3 className="text-[15px] font-semibold text-apple-text-primary mb-4">
          Status Overview
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <StatusBlock label="To Do" count={stats.todo} color="bg-apple-gray-3" total={stats.total} />
          <StatusBlock label="In Progress" count={stats.inProgress} color="bg-apple-blue" total={stats.total} />
          <StatusBlock label="Completed" count={stats.completed} color="bg-apple-green" total={stats.total} />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, bg, subtitle }) {
  return (
    <div className="card p-4">
      <div className={`w-8 h-8 rounded-[10px] ${bg} flex items-center justify-center mb-2.5`}>
        <Icon size={16} className={color} strokeWidth={2} />
      </div>
      <div className="text-[22px] font-bold tracking-tight text-apple-text-primary">{value}</div>
      <div className="text-[12px] font-medium text-apple-text-tertiary mt-0.5">{label}</div>
      {subtitle && (
        <div className="text-[11px] text-apple-text-tertiary mt-0.5">{subtitle}</div>
      )}
    </div>
  );
}

function StatusBlock({ label, count, color, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="text-center">
      <div className="text-[24px] font-bold text-apple-text-primary">{count}</div>
      <div className="text-[12px] text-apple-text-tertiary mb-2">{label}</div>
      <div className="h-1.5 bg-apple-gray-5 rounded-full overflow-hidden mx-4">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-[11px] text-apple-text-tertiary mt-1">{pct}%</div>
    </div>
  );
}
