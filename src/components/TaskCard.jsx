import { useState } from 'react';
import {
  Check,
  Circle,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
  Flag,
  Pencil,
  Timer,
} from 'lucide-react';
import { formatDueDate, isDueDatePast, formatEstimate } from '../utils/dates';

const priorityConfig = {
  urgent: { color: 'text-apple-red', bg: 'bg-apple-red/10', label: 'Urgent', dot: 'bg-apple-red' },
  high: { color: 'text-apple-orange', bg: 'bg-apple-orange/10', label: 'High', dot: 'bg-apple-orange' },
  medium: { color: 'text-apple-blue', bg: 'bg-apple-blue/10', label: 'Medium', dot: 'bg-apple-blue' },
  low: { color: 'text-apple-gray-1', bg: 'bg-apple-gray-6', label: 'Low', dot: 'bg-apple-gray-2' },
};

const statusConfig = {
  todo: { label: 'To Do', color: 'text-apple-text-secondary' },
  in_progress: { label: 'In Progress', color: 'text-apple-blue' },
  done: { label: 'Done', color: 'text-apple-green' },
};

export default function TaskCard({ task, onToggle, onDelete, onEdit, compact = false }) {
  const [expanded, setExpanded] = useState(false);
  const isDone = task.status === 'done';
  const isOverdue = isDueDatePast(task.due_date) && !isDone;
  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <div
      className={`
        group relative card-hover px-4 py-3.5 animate-fade-in
        ${isDone ? 'opacity-60' : ''}
        ${isOverdue ? 'border-l-2 border-l-apple-red' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={`
            mt-0.5 flex-shrink-0 w-[22px] h-[22px] rounded-full border-2 
            flex items-center justify-center transition-all duration-200
            ${isDone
              ? 'bg-apple-green border-apple-green'
              : 'border-apple-gray-3 hover:border-apple-blue'
            }
          `}
        >
          {isDone && <Check size={12} className="text-white" strokeWidth={3} />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className={`text-[14px] font-medium leading-snug truncate ${
                isDone ? 'line-through text-apple-text-tertiary' : 'text-apple-text-primary'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {task.due_date && (
              <span
                className={`flex items-center gap-1 text-[11px] font-medium ${
                  isOverdue ? 'text-apple-red' : 'text-apple-text-tertiary'
                }`}
              >
                <Clock size={11} />
                {formatDueDate(task.due_date)}
              </span>
            )}
            <span className={`badge ${priority.bg} ${priority.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priority.dot} mr-1`} />
              {priority.label}
            </span>
            {task.time_estimate > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-apple-text-tertiary">
                <Timer size={11} />
                {formatEstimate(task.time_estimate)}
              </span>
            )}
            {task.category && (
              <span className="badge bg-apple-gray-6 text-apple-text-secondary">
                {task.category}
              </span>
            )}
            {task.status === 'in_progress' && (
              <span className="badge bg-apple-blue/10 text-apple-blue">
                In Progress
              </span>
            )}
          </div>

          {/* Description (expandable) */}
          {task.description && !compact && expanded && (
            <p className="mt-2 text-[13px] text-apple-text-secondary leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          {task.description && !compact && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-lg hover:bg-apple-gray-6 transition-colors"
            >
              {expanded ? (
                <ChevronUp size={14} className="text-apple-text-tertiary" />
              ) : (
                <ChevronDown size={14} className="text-apple-text-tertiary" />
              )}
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg hover:bg-apple-gray-6 transition-colors"
            >
              <Pencil size={14} className="text-apple-text-tertiary" />
            </button>
          )}
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-apple-red/10 transition-colors"
          >
            <Trash2 size={14} className="text-apple-text-tertiary hover:text-apple-red" />
          </button>
        </div>
      </div>
    </div>
  );
}
