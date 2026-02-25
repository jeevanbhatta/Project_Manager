import { useState, useMemo } from 'react';
import {
  format,
  getWeekDays,
  toDateString,
  isToday,
  isSameDay,
  parseISO,
  addDays,
  startOfWeek,
  formatEstimate,
} from '../utils/dates';
import { useTasks } from '../hooks/useTasks';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  ListTodo,
  AlertCircle,
  TrendingUp,
  Flag,
  Timer,
  Hourglass,
} from 'lucide-react';
import AddTask from '../components/AddTask';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import EmptyState from '../components/EmptyState';

export default function Weekly() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [editingTask, setEditingTask] = useState(null);

  const baseDate = addDays(new Date(), weekOffset * 7);
  const weekDays = getWeekDays(baseDate);
  const weekStart = toDateString(weekDays[0]);
  const weekEnd = toDateString(weekDays[6]);

  const { tasks, loading, createTask, updateTask, deleteTask, toggleComplete } = useTasks({
    from: weekStart,
    to: weekEnd,
  });

  const tasksByDay = useMemo(() => {
    const map = {};
    weekDays.forEach(day => {
      const key = toDateString(day);
      map[key] = tasks.filter(t => t.due_date === key);
    });
    return map;
  }, [tasks, weekDays]);

  const selectedDateStr = toDateString(selectedDay);
  const selectedTasks = tasksByDay[selectedDateStr] || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <CalendarDays size={28} className="text-apple-blue" strokeWidth={1.8} />
            <h1 className="text-[32px] font-bold tracking-tight text-apple-text-primary">
              This Week
            </h1>
          </div>
          <p className="text-[15px] text-apple-text-secondary">
            {format(weekDays[0], 'MMM d')} – {format(weekDays[6], 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronLeft size={18} className="text-apple-text-secondary" />
          </button>
          <button
            onClick={() => { setWeekOffset(0); setSelectedDay(new Date()); }}
            className="px-3 py-1.5 rounded-apple text-[13px] font-medium text-apple-blue hover:bg-apple-blue/10 transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronRight size={18} className="text-apple-text-secondary" />
          </button>
        </div>
      </div>

      {/* Week Grid */}
      <div className="grid grid-cols-7 gap-2 animate-fade-in" style={{ animationDelay: '50ms' }}>
        {weekDays.map((day) => {
          const dateStr = toDateString(day);
          const dayTasks = tasksByDay[dateStr] || [];
          const isSelected = isSameDay(day, selectedDay);
          const today = isToday(day);
          const doneTasks = dayTasks.filter(t => t.status === 'done').length;

          return (
            <button
              key={dateStr}
              onClick={() => setSelectedDay(day)}
              className={`
                flex flex-col items-center p-3 rounded-apple-lg transition-all duration-200
                ${isSelected
                  ? 'bg-apple-blue text-white shadow-apple-md'
                  : today
                    ? 'bg-apple-blue/10 text-apple-blue hover:bg-apple-blue/15'
                    : 'bg-white hover:bg-apple-gray-6 text-apple-text-primary shadow-apple'
                }
              `}
            >
              <span className={`text-[11px] font-medium uppercase tracking-wider mb-1 ${
                isSelected ? 'text-white/70' : 'text-apple-text-tertiary'
              }`}>
                {format(day, 'EEE')}
              </span>
              <span className={`text-[20px] font-bold ${
                isSelected ? 'text-white' : ''
              }`}>
                {format(day, 'd')}
              </span>
              {dayTasks.length > 0 && (
                <div className="flex items-center gap-1 mt-2">
                  <span className={`text-[11px] font-medium ${
                    isSelected ? 'text-white/80' : 'text-apple-text-secondary'
                  }`}>
                    {doneTasks}/{dayTasks.length}
                  </span>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    doneTasks === dayTasks.length
                      ? 'bg-apple-green'
                      : isSelected ? 'bg-white/50' : 'bg-apple-orange'
                  }`} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Tasks */}
      <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-semibold text-apple-text-primary">
            {isToday(selectedDay)
              ? 'Today'
              : format(selectedDay, 'EEEE, MMM d')
            }
          </h2>
          <span className="text-[13px] text-apple-text-tertiary">
            {selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''}
          </span>
        </div>

        <AddTask onAdd={createTask} defaultDueDate={selectedDateStr} />

        <div className="mt-4 space-y-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 size={24} className="text-apple-text-tertiary animate-spin" />
            </div>
          ) : selectedTasks.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No tasks for this day"
              description="Add a task above or move existing tasks here"
            />
          ) : (
            selectedTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleComplete}
                onDelete={deleteTask}
                onEdit={setEditingTask}
              />
            ))
          )}
        </div>
      </div>

      {/* Weekly Stats */}
      {tasks.length > 0 && <WeeklyStats tasks={tasks} weekDays={weekDays} tasksByDay={tasksByDay} />}

      <TaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={updateTask}
      />
    </div>
  );
}

function WeeklyStats({ tasks, weekDays, tasksByDay }) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const todoTasks = tasks.filter(t => t.status === 'todo').length;
  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Time estimates
  const totalEstimate = tasks.reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const doneEstimate = tasks.filter(t => t.status === 'done').reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const remainingEstimate = totalEstimate - doneEstimate;

  const priorityCounts = tasks.reduce((acc, t) => {
    acc[t.priority] = (acc[t.priority] || 0) + 1;
    return acc;
  }, {});

  // Busiest day
  const busiestDay = weekDays.reduce((best, day) => {
    const key = toDateString(day);
    const count = (tasksByDay[key] || []).length;
    return count > best.count ? { day, count } : best;
  }, { day: weekDays[0], count: 0 });

  return (
    <div className="animate-fade-in" style={{ animationDelay: '150ms' }}>
      <div className="border-t border-apple-gray-5 pt-8 mt-4">
        <h2 className="text-[17px] font-semibold text-apple-text-primary mb-4">
          Week at a Glance
        </h2>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <MiniStat icon={ListTodo} label="Total" value={totalTasks} color="text-apple-blue" bg="bg-apple-blue/10" />
          <MiniStat icon={CheckCircle2} label="Completed" value={doneTasks} color="text-apple-green" bg="bg-apple-green/10" />
          <MiniStat icon={TrendingUp} label="Completion" value={`${completionRate}%`} color="text-apple-indigo" bg="bg-apple-indigo/10" />
          <MiniStat icon={CalendarDays} label="Busiest Day" value={busiestDay.count > 0 ? format(busiestDay.day, 'EEE') : '—'} color="text-apple-orange" bg="bg-apple-orange/10" />
        </div>

        {/* Time estimate cards */}
        {totalEstimate > 0 && (
          <div className="card p-5 mb-6">
            <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
              Time Estimates
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[10px] bg-apple-blue/10 flex items-center justify-center">
                  <Timer size={16} className="text-apple-blue" />
                </div>
                <div>
                  <div className="text-[16px] font-bold text-apple-text-primary">{formatEstimate(totalEstimate)}</div>
                  <div className="text-[11px] text-apple-text-tertiary">Total Estimated</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[10px] bg-apple-green/10 flex items-center justify-center">
                  <CheckCircle2 size={16} className="text-apple-green" />
                </div>
                <div>
                  <div className="text-[16px] font-bold text-apple-text-primary">{formatEstimate(doneEstimate)}</div>
                  <div className="text-[11px] text-apple-text-tertiary">Completed</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[10px] bg-apple-orange/10 flex items-center justify-center">
                  <Hourglass size={16} className="text-apple-orange" />
                </div>
                <div>
                  <div className="text-[16px] font-bold text-apple-text-primary">{formatEstimate(remainingEstimate)}</div>
                  <div className="text-[11px] text-apple-text-tertiary">Remaining</div>
                </div>
              </div>
            </div>
            {/* Time progress bar */}
            <div className="mt-3">
              <div className="h-2 bg-apple-gray-5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-apple-blue to-apple-green rounded-full transition-all duration-500"
                  style={{ width: `${totalEstimate > 0 ? Math.round((doneEstimate / totalEstimate) * 100) : 0}%` }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-apple-text-tertiary">0h</span>
                <span className="text-[10px] text-apple-text-tertiary">{formatEstimate(totalEstimate)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Progress + breakdown row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Completion progress */}
          <div className="card p-5">
            <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
              Progress
            </h3>
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#F2F2F7" strokeWidth="10" />
                  <circle
                    cx="50" cy="50" r="40" fill="none"
                    stroke="#34C759" strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${completionRate * 2.51} ${251 - completionRate * 2.51}`}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[14px] font-bold text-apple-text-primary">{completionRate}%</span>
                </div>
              </div>
              <div className="space-y-1.5 flex-1">
                <StatusBar label="To Do" count={todoTasks} total={totalTasks} color="bg-apple-gray-3" />
                <StatusBar label="In Progress" count={inProgressTasks} total={totalTasks} color="bg-apple-blue" />
                <StatusBar label="Done" count={doneTasks} total={totalTasks} color="bg-apple-green" />
              </div>
            </div>
          </div>

          {/* Priority breakdown */}
          <div className="card p-5">
            <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
              By Priority
            </h3>
            <div className="space-y-2">
              {[
                { key: 'urgent', label: 'Urgent', color: 'bg-apple-red', dot: 'bg-apple-red' },
                { key: 'high', label: 'High', color: 'bg-apple-orange', dot: 'bg-apple-orange' },
                { key: 'medium', label: 'Medium', color: 'bg-apple-blue', dot: 'bg-apple-blue' },
                { key: 'low', label: 'Low', color: 'bg-apple-gray-2', dot: 'bg-apple-gray-2' },
              ].map(p => {
                const count = priorityCounts[p.key] || 0;
                if (count === 0) return null;
                const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
                return (
                  <div key={p.key}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${p.dot}`} />
                        <span className="text-[12px] font-medium text-apple-text-primary">{p.label}</span>
                      </div>
                      <span className="text-[11px] text-apple-text-tertiary">{count}</span>
                    </div>
                    <div className="h-1.5 bg-apple-gray-5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${p.color} transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Daily distribution bar */}
        <div className="card p-5 mt-4">
          <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
            Daily Distribution
          </h3>
          <div className="flex items-end gap-2 h-24">
            {weekDays.map(day => {
              const key = toDateString(day);
              const dayTasks = tasksByDay[key] || [];
              const maxCount = Math.max(...weekDays.map(d => (tasksByDay[toDateString(d)] || []).length), 1);
              const height = dayTasks.length > 0 ? Math.max((dayTasks.length / maxCount) * 100, 8) : 4;
              const doneCount = dayTasks.filter(t => t.status === 'done').length;
              const allDone = dayTasks.length > 0 && doneCount === dayTasks.length;
              return (
                <div key={key} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-medium text-apple-text-tertiary">{dayTasks.length || ''}</span>
                  <div
                    className={`w-full rounded-t-md transition-all duration-500 ${
                      allDone ? 'bg-apple-green' : dayTasks.length > 0 ? 'bg-apple-blue' : 'bg-apple-gray-5'
                    }`}
                    style={{ height: `${height}%`, minHeight: '3px' }}
                  />
                  <span className="text-[10px] font-medium text-apple-text-tertiary">
                    {format(day, 'EEE')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="card p-3.5">
      <div className={`w-7 h-7 rounded-[8px] ${bg} flex items-center justify-center mb-2`}>
        <Icon size={14} className={color} strokeWidth={2} />
      </div>
      <div className="text-[18px] font-bold tracking-tight text-apple-text-primary">{value}</div>
      <div className="text-[11px] font-medium text-apple-text-tertiary mt-0.5">{label}</div>
    </div>
  );
}

function StatusBar({ label, count, total, color }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-apple-text-tertiary w-16 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-apple-gray-5 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] font-medium text-apple-text-secondary w-5 text-right">{count}</span>
    </div>
  );
}
