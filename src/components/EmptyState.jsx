import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="w-14 h-14 rounded-full bg-apple-gray-6 flex items-center justify-center mb-4">
        <Icon size={24} className="text-apple-text-tertiary" />
      </div>
      <h3 className="text-[15px] font-semibold text-apple-text-primary mb-1">{title}</h3>
      {description && (
        <p className="text-[13px] text-apple-text-tertiary max-w-xs text-center">{description}</p>
      )}
    </div>
  );
}
