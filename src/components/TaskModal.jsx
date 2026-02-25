import { useState, useEffect } from 'react';
import { X, Calendar, Flag, Tag, Timer } from 'lucide-react';
import { minutesToHours, hoursToMinutes, formatEstimate } from '../utils/dates';
import { useCategories } from '../hooks/useTasks';

const priorities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const statuses = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

export default function TaskModal({ task, onClose, onSave }) {
  const categories = useCategories();
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    due_date: '',
    category: '',
    estimateHours: '',
  });

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        status: task.status || 'todo',
        due_date: task.due_date || '',
        category: task.category || '',
        estimateHours: minutesToHours(task.time_estimate),
      });
    }
  }, [task]);

  if (!task) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(task.id, {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      category: form.category.trim(),
      due_date: form.due_date || null,
      time_estimate: hoursToMinutes(form.estimateHours),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg card p-0 animate-scale-in shadow-apple-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-0">
          <h2 className="text-[17px] font-semibold text-apple-text-primary">Edit Task</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-apple-gray-6 transition-colors"
          >
            <X size={18} className="text-apple-text-tertiary" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
              Title
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
                Due Date
              </label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input"
                placeholder="e.g. Work, Personal"
                list="modal-categories"
              />
              <datalist id="modal-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap -mt-1">
              <span className="text-[11px] text-apple-text-tertiary">Existing:</span>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, category: c })}
                  className={`
                    px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150
                    ${form.category === c
                      ? 'bg-apple-blue text-white'
                      : 'bg-apple-gray-6 text-apple-text-secondary hover:bg-apple-gray-5'
                    }
                  `}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input"
              >
                {priorities.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input"
              >
                {statuses.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-apple-text-secondary mb-1.5 uppercase tracking-wider">
                Estimate (hrs)
              </label>
              <input
                type="number"
                value={form.estimateHours}
                onChange={(e) => setForm({ ...form, estimateHours: e.target.value })}
                className="input"
                placeholder="e.g. 1.5"
                min="0"
                step="0.25"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.title.trim()}
              className="btn-primary disabled:opacity-40"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
