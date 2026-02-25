import { useState } from 'react';
import {
  Clock,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  ListTodo,
  Loader2,
  Timer,
} from 'lucide-react';
import { useTasks, useStats } from '../hooks/useTasks';
import { getGreeting, toDateString, formatEstimate } from '../utils/dates';
import AddTask from '../components/AddTask';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import EmptyState from '../components/EmptyState';

export default function Home() {
  const { tasks, loading, createTask, updateTask, deleteTask, toggleComplete } = useTasks();
  const { stats } = useStats();
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all'); // all, todo, in_progress, done

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const activeTasks = tasks.filter(t => t.status !== 'done');
  const today = toDateString(new Date());

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-[32px] font-bold tracking-tight text-apple-text-primary">
          {getGreeting()}
        </h1>
        <p className="text-[15px] text-apple-text-secondary mt-1">
          {activeTasks.length === 0
            ? "You're all caught up. Nice work!"
            : `You have ${activeTasks.length} active task${activeTasks.length !== 1 ? 's' : ''}`
          }
        </p>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-5 gap-3 animate-fade-in" style={{ animationDelay: '50ms' }}>
          <StatCard
            icon={ListTodo}
            label="Total"
            value={stats.total}
            color="text-apple-blue"
            bg="bg-apple-blue/10"
          />
          <StatCard
            icon={Clock}
            label="Today"
            value={stats.todayCount}
            color="text-apple-orange"
            bg="bg-apple-orange/10"
          />
          <StatCard
            icon={AlertCircle}
            label="Overdue"
            value={stats.overdue}
            color="text-apple-red"
            bg="bg-apple-red/10"
          />
          <StatCard
            icon={CheckCircle2}
            label="Done"
            value={stats.completed}
            color="text-apple-green"
            bg="bg-apple-green/10"
          />
          <StatCard
            icon={Timer}
            label="Remaining"
            value={formatEstimate(stats.remainingEstimate) || '0h'}
            color="text-apple-indigo"
            bg="bg-apple-indigo/10"
          />
        </div>
      )}

      {/* Add Task */}
      <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
        <AddTask onAdd={createTask} defaultDueDate={today} />
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 animate-fade-in" style={{ animationDelay: '120ms' }}>
        {[
          { key: 'all', label: 'All' },
          { key: 'todo', label: 'To Do' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'done', label: 'Done' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`
              px-3 py-1.5 rounded-full text-[13px] font-medium transition-all duration-150
              ${filter === f.key
                ? 'bg-apple-text-primary text-white'
                : 'text-apple-text-secondary hover:bg-apple-gray-6'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-2" style={{ animationDelay: '150ms' }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="text-apple-text-tertiary animate-spin" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            title={filter === 'all' ? 'No tasks yet' : `No ${filter.replace('_', ' ')} tasks`}
            description={filter === 'all' ? 'Add your first task above to get started' : 'Tasks will appear here when they match this filter'}
          />
        ) : (
          filteredTasks.map((task) => (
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

      {/* Edit Modal */}
      <TaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={updateTask}
      />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="card p-4">
      <div className={`w-8 h-8 rounded-[10px] ${bg} flex items-center justify-center mb-2.5`}>
        <Icon size={16} className={color} strokeWidth={2} />
      </div>
      <div className="text-[22px] font-bold tracking-tight text-apple-text-primary">{value}</div>
      <div className="text-[12px] font-medium text-apple-text-tertiary mt-0.5">{label}</div>
    </div>
  );
}
