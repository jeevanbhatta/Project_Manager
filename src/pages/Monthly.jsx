import { useState, useMemo } from 'react';
import {
  format,
  getMonthDays,
  toDateString,
  isToday,
  isSameDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  eachDayOfInterval,
  parseISO,
  addDays,
  formatEstimate,
} from '../utils/dates';
import { useTasks } from '../hooks/useTasks';
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  AlertCircle,
  Clock,
  Timer,
  Hourglass,
} from 'lucide-react';
import AddTask from '../components/AddTask';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import EmptyState from '../components/EmptyState';

export default function Monthly() {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [editingTask, setEditingTask] = useState(null);

  const currentMonth = new Date();
  currentMonth.setMonth(currentMonth.getMonth() + monthOffset);

  const calendarDays = getMonthDays(currentMonth);
  const monthStart = toDateString(startOfMonth(currentMonth));
  const monthEnd = toDateString(endOfMonth(currentMonth));
  const currentMonthNum = currentMonth.getMonth();

  const { tasks, loading, createTask, updateTask, deleteTask, toggleComplete } = useTasks({
    from: toDateString(calendarDays[0]),
    to: toDateString(calendarDays[calendarDays.length - 1]),
  });

  const tasksByDay = useMemo(() => {
    const map = {};
    calendarDays.forEach(day => {
      const key = toDateString(day);
      map[key] = tasks.filter(t => t.due_date === key);
    });
    return map;
  }, [tasks, calendarDays]);

  const selectedDateStr = toDateString(selectedDay);
  const selectedTasks = tasksByDay[selectedDateStr] || [];

  const weekDayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <CalendarRange size={28} className="text-apple-purple" strokeWidth={1.8} />
            <h1 className="text-[32px] font-bold tracking-tight text-apple-text-primary">
              {format(currentMonth, 'MMMM yyyy')}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMonthOffset(m => m - 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronLeft size={18} className="text-apple-text-secondary" />
          </button>
          <button
            onClick={() => { setMonthOffset(0); setSelectedDay(new Date()); }}
            className="px-3 py-1.5 rounded-apple text-[13px] font-medium text-apple-blue hover:bg-apple-blue/10 transition-colors"
          >
            Today
          </button>
          <button
            onClick={() => setMonthOffset(m => m + 1)}
            className="p-2 rounded-apple hover:bg-apple-gray-6 transition-colors"
          >
            <ChevronRight size={18} className="text-apple-text-secondary" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="animate-fade-in" style={{ animationDelay: '50ms' }}>
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDayHeaders.map(day => (
            <div key={day} className="text-center text-[11px] font-semibold text-apple-text-tertiary uppercase tracking-wider py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day) => {
            const dateStr = toDateString(day);
            const dayTasks = tasksByDay[dateStr] || [];
            const isSelected = isSameDay(day, selectedDay);
            const today = isToday(day);
            const isCurrentMonth = day.getMonth() === currentMonthNum;
            const hasTasks = dayTasks.length > 0;
            const allDone = hasTasks && dayTasks.every(t => t.status === 'done');

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDay(day)}
                className={`
                  relative flex flex-col items-center py-2 rounded-apple transition-all duration-150
                  min-h-[56px]
                  ${isSelected
                    ? 'bg-apple-blue text-white shadow-apple-md'
                    : today
                      ? 'bg-apple-blue/10'
                      : isCurrentMonth
                        ? 'hover:bg-apple-gray-6'
                        : 'opacity-30'
                  }
                `}
              >
                <span className={`text-[14px] font-medium ${
                  isSelected ? 'text-white' : today ? 'text-apple-blue font-semibold' : ''
                }`}>
                  {format(day, 'd')}
                </span>
                {hasTasks && (
                  <div className="flex gap-0.5 mt-1">
                    {dayTasks.slice(0, 3).map((_, i) => (
                      <div
                        key={i}
                        className={`w-1 h-1 rounded-full ${
                          isSelected
                            ? 'bg-white/70'
                            : allDone
                              ? 'bg-apple-green'
                              : 'bg-apple-blue'
                        }`}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span className={`text-[8px] ml-0.5 font-medium ${
                        isSelected ? 'text-white/60' : 'text-apple-text-tertiary'
                      }`}>
                        +{dayTasks.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail */}
      <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[17px] font-semibold text-apple-text-primary">
            {isToday(selectedDay)
              ? 'Today'
              : format(selectedDay, 'EEEE, MMMM d')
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
              icon={CalendarRange}
              title="No tasks for this date"
              description="Click 'Add a task' to schedule something"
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

      {/* Monthly Stats */}
      {tasks.length > 0 && (
        <MonthlyStats
          tasks={tasks}
          calendarDays={calendarDays}
          tasksByDay={tasksByDay}
          currentMonth={currentMonth}
          currentMonthNum={currentMonthNum}
        />
      )}

      <TaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={updateTask}
      />
    </div>
  );
}

function MonthlyStats({ tasks, calendarDays, tasksByDay, currentMonth, currentMonthNum }) {
  // Only tasks in the current month (not spillover from other months)
  const monthTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    const d = parseISO(t.due_date);
    return d.getMonth() === currentMonthNum && d.getFullYear() === currentMonth.getFullYear();
  });

  const totalTasks = monthTasks.length;
  const doneTasks = monthTasks.filter(t => t.status === 'done').length;
  const inProgressTasks = monthTasks.filter(t => t.status === 'in_progress').length;
  const todoTasks = monthTasks.filter(t => t.status === 'todo').length;
  const overdueTasks = monthTasks.filter(t => {
    if (t.status === 'done' || !t.due_date) return false;
    const d = parseISO(t.due_date);
    return d < new Date() && !isToday(d);
  }).length;
  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Time estimates
  const totalEstimate = monthTasks.reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const doneEstimate = monthTasks.filter(t => t.status === 'done').reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const remainingEstimate = totalEstimate - doneEstimate;

  const priorityCounts = monthTasks.reduce((acc, t) => {
    acc[t.priority] = (acc[t.priority] || 0) + 1;
    return acc;
  }, {});

  const categoryCounts = monthTasks.reduce((acc, t) => {
    if (t.category) acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {});
  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Weekly breakdown within the month
  const mStart = startOfMonth(currentMonth);
  const mEnd = endOfMonth(currentMonth);
  const weeksData = [];
  let weekStart = mStart;
  let weekNum = 1;
  while (weekStart <= mEnd) {
    const weekEnd = addDays(weekStart, 6) > mEnd ? mEnd : addDays(weekStart, 6);
    const weekTasks = monthTasks.filter(t => {
      if (!t.due_date) return false;
      return t.due_date >= toDateString(weekStart) && t.due_date <= toDateString(weekEnd);
    });
    weeksData.push({
      label: `W${weekNum}`,
      range: `${format(weekStart, 'MMM d')}–${format(weekEnd, 'd')}`,
      total: weekTasks.length,
      done: weekTasks.filter(t => t.status === 'done').length,
    });
    weekStart = addDays(weekEnd, 1);
    weekNum++;
  }

  return (
    <div className="animate-fade-in" style={{ animationDelay: '150ms' }}>
      <div className="border-t border-apple-gray-5 pt-8 mt-4">
        <h2 className="text-[17px] font-semibold text-apple-text-primary mb-4">
          {format(currentMonth, 'MMMM')} Overview
        </h2>

        {/* Stat cards */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          <MiniStat icon={ListTodo} label="Total" value={totalTasks} color="text-apple-blue" bg="bg-apple-blue/10" />
          <MiniStat icon={CheckCircle2} label="Completed" value={doneTasks} color="text-apple-green" bg="bg-apple-green/10" />
          <MiniStat icon={Clock} label="In Progress" value={inProgressTasks} color="text-apple-orange" bg="bg-apple-orange/10" />
          <MiniStat icon={AlertCircle} label="Overdue" value={overdueTasks} color="text-apple-red" bg="bg-apple-red/10" />
          <MiniStat icon={TrendingUp} label="Completion" value={`${completionRate}%`} color="text-apple-indigo" bg="bg-apple-indigo/10" />
        </div>

        {/* Time estimate card */}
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

        {/* Progress + breakdown */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Completion ring + status */}
          <div className="card p-5">
            <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
              Progress
            </h3>
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 flex-shrink-0">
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
                  <span className="text-[16px] font-bold text-apple-text-primary">{completionRate}%</span>
                </div>
              </div>
              <div className="space-y-2 flex-1">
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
            <div className="space-y-2.5">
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
                      <span className="text-[11px] text-apple-text-tertiary">{count} ({pct}%)</span>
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

        {/* Weekly breakdown within month */}
        <div className="card p-5 mb-4">
          <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
            Week-by-Week
          </h3>
          <div className="flex items-end gap-3 h-28">
            {weeksData.map(week => {
              const maxTotal = Math.max(...weeksData.map(w => w.total), 1);
              const height = week.total > 0 ? Math.max((week.total / maxTotal) * 100, 8) : 4;
              const allDone = week.total > 0 && week.done === week.total;
              return (
                <div key={week.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-medium text-apple-text-tertiary">
                    {week.total > 0 ? `${week.done}/${week.total}` : ''}
                  </span>
                  <div
                    className={`w-full rounded-t-md transition-all duration-500 ${
                      allDone ? 'bg-apple-green' : week.total > 0 ? 'bg-apple-blue' : 'bg-apple-gray-5'
                    }`}
                    style={{ height: `${height}%`, minHeight: '3px' }}
                  />
                  <div className="text-center">
                    <span className="text-[11px] font-semibold text-apple-text-primary block">{week.label}</span>
                    <span className="text-[9px] text-apple-text-tertiary">{week.range}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Categories row */}
        {topCategories.length > 0 && (
          <div className="card p-5">
            <h3 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider mb-3">
              Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {topCategories.map(([cat, count]) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-apple-gray-6 text-[12px] font-medium text-apple-text-primary"
                >
                  {cat}
                  <span className="text-[11px] text-apple-text-tertiary">{count}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="card p-3">
      <div className={`w-7 h-7 rounded-[8px] ${bg} flex items-center justify-center mb-2`}>
        <Icon size={14} className={color} strokeWidth={2} />
      </div>
      <div className="text-[17px] font-bold tracking-tight text-apple-text-primary">{value}</div>
      <div className="text-[10px] font-medium text-apple-text-tertiary mt-0.5">{label}</div>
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
