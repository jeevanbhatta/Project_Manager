import { useState, useMemo } from 'react';
import { format, toDateString, formatEstimate } from '../utils/dates';
import { useTasks } from '../hooks/useTasks';
import { Sun, Sunrise, CheckCircle2, Loader2, Timer } from 'lucide-react';
import AddTask from '../components/AddTask';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import EmptyState from '../components/EmptyState';

export default function Today() {
  const today = toDateString(new Date());
  const { tasks, loading, createTask, updateTask, deleteTask, toggleComplete } = useTasks({
    from: today,
    to: today,
  });
  const [editingTask, setEditingTask] = useState(null);

  const { todo, inProgress, done } = useMemo(() => {
    return {
      todo: tasks.filter(t => t.status === 'todo'),
      inProgress: tasks.filter(t => t.status === 'in_progress'),
      done: tasks.filter(t => t.status === 'done'),
    };
  }, [tasks]);

  const completionPercent = tasks.length > 0
    ? Math.round((done.length / tasks.length) * 100)
    : 0;

  const totalEstimate = tasks.reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const doneEstimate = done.reduce((sum, t) => sum + (t.time_estimate || 0), 0);
  const remainingEstimate = totalEstimate - doneEstimate;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3 mb-1">
          <Sun size={28} className="text-apple-orange" strokeWidth={1.8} />
          <h1 className="text-[32px] font-bold tracking-tight text-apple-text-primary">Today</h1>
        </div>
        <p className="text-[15px] text-apple-text-secondary">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div className="card p-5 animate-fade-in" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13px] font-medium text-apple-text-secondary">
              {`Today's`} Progress
            </span>
            <span className="text-[13px] font-semibold text-apple-text-primary">
              {done.length}/{tasks.length} completed
            </span>
          </div>
          <div className="h-2 bg-apple-gray-5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-apple-blue to-apple-green rounded-full transition-all duration-500 ease-out"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          {totalEstimate > 0 && (
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-apple-gray-5">
              <div className="flex items-center gap-1.5">
                <Timer size={13} className="text-apple-blue" />
                <span className="text-[12px] text-apple-text-secondary">
                  <span className="font-medium text-apple-text-primary">{formatEstimate(totalEstimate)}</span> estimated
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-apple-green" />
                <span className="text-[12px] text-apple-text-secondary">
                  <span className="font-medium text-apple-text-primary">{formatEstimate(doneEstimate) || '0m'}</span> done
                </span>
              </div>
              {remainingEstimate > 0 && (
                <div className="flex items-center gap-1.5">
                  <Timer size={13} className="text-apple-orange" />
                  <span className="text-[12px] text-apple-text-secondary">
                    <span className="font-medium text-apple-text-primary">{formatEstimate(remainingEstimate)}</span> left
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add Task */}
      <AddTask onAdd={createTask} defaultDueDate={today} />

      {/* Tasks */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 size={24} className="text-apple-text-tertiary animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={Sunrise}
          title="Nothing scheduled for today"
          description="Add tasks with today's date to see them here"
        />
      ) : (
        <div className="space-y-6">
          {/* To Do */}
          {todo.length > 0 && (
            <TaskSection title="To Do" count={todo.length}>
              {todo.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleComplete}
                  onDelete={deleteTask}
                  onEdit={setEditingTask}
                />
              ))}
            </TaskSection>
          )}

          {/* In Progress */}
          {inProgress.length > 0 && (
            <TaskSection title="In Progress" count={inProgress.length}>
              {inProgress.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleComplete}
                  onDelete={deleteTask}
                  onEdit={setEditingTask}
                />
              ))}
            </TaskSection>
          )}

          {/* Done */}
          {done.length > 0 && (
            <TaskSection title="Completed" count={done.length}>
              {done.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleComplete}
                  onDelete={deleteTask}
                  onEdit={setEditingTask}
                />
              ))}
            </TaskSection>
          )}
        </div>
      )}

      <TaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={updateTask}
      />
    </div>
  );
}

function TaskSection({ title, count, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-[13px] font-semibold text-apple-text-secondary uppercase tracking-wider">
          {title}
        </h2>
        <span className="text-[11px] font-medium text-apple-text-tertiary bg-apple-gray-6 px-2 py-0.5 rounded-full">
          {count}
        </span>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
