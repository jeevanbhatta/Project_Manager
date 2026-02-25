import { useState } from 'react';
import { Plus, Calendar, Flag, Tag, ChevronDown, Timer } from 'lucide-react';
import { format, hoursToMinutes } from '../utils/dates';
import { useCategories } from '../hooks/useTasks';

const priorities = [
  { value: 'low', label: 'Low', color: 'text-apple-gray-1' },
  { value: 'medium', label: 'Medium', color: 'text-apple-blue' },
  { value: 'high', label: 'High', color: 'text-apple-orange' },
  { value: 'urgent', label: 'Urgent', color: 'text-apple-red' },
];

export default function AddTask({ onAdd, defaultDueDate }) {
  const categories = useCategories();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(defaultDueDate || '');
  const [category, setCategory] = useState('');
  const [estimate, setEstimate] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    await onAdd({
      title: title.trim(),
      description: description.trim(),
      priority,
      due_date: dueDate || null,
      category: category.trim(),
      time_estimate: hoursToMinutes(estimate),
    });

    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate(defaultDueDate || '');
    setCategory('');
    setEstimate('');
    setShowDetails(false);
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-apple-lg border-2 border-dashed
                   border-apple-gray-4 text-apple-text-tertiary hover:border-apple-blue hover:text-apple-blue
                   transition-all duration-200 group"
      >
        <Plus
          size={18}
          className="text-apple-text-tertiary group-hover:text-apple-blue transition-colors"
        />
        <span className="text-[14px] font-medium">Add a task…</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card p-4 animate-scale-in border border-apple-gray-5"
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        className="w-full text-[15px] font-medium text-apple-text-primary placeholder-apple-text-tertiary
                   bg-transparent outline-none pb-2"
        autoFocus
      />

      {showDetails && (
        <div className="space-y-3 mt-2 animate-fade-in">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description…"
            rows={2}
            className="input resize-none text-[13px]"
          />
          <div className="flex gap-2 flex-wrap">
            <div className="relative">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input text-[13px] w-[160px] pl-8"
              />
              <Calendar size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-apple-text-tertiary" />
            </div>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="input text-[13px] w-[130px]"
            >
              {priorities.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
              list="addtask-categories"
              className="input text-[13px] w-[140px]"
            />
            <datalist id="addtask-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <div className="relative">
              <input
                type="number"
                value={estimate}
                onChange={(e) => setEstimate(e.target.value)}
                placeholder="Est. hours"
                min="0"
                step="0.25"
                className="input text-[13px] w-[130px] pl-8"
              />
              <Timer size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-apple-text-tertiary" />
            </div>
          </div>
          {categories.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-apple-text-tertiary mr-0.5">Quick:</span>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`
                    px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-150
                    ${category === c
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
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-apple-gray-5">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center gap-1 text-[12px] font-medium text-apple-text-tertiary
                     hover:text-apple-text-secondary transition-colors"
        >
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${showDetails ? 'rotate-180' : ''}`}
          />
          {showDetails ? 'Less' : 'More details'}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="btn-secondary text-[13px] py-1.5 px-3"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="btn-primary text-[13px] py-1.5 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add Task
          </button>
        </div>
      </div>
    </form>
  );
}
