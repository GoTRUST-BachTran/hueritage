import { type ReactNode } from 'react';

interface CategoryPillProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
}

export default function CategoryPill({ icon, label, onClick, active }: CategoryPillProps) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
        active
          ? 'border-primary-500 bg-primary-50 text-primary-700'
          : 'border-gray-200 bg-white text-navy-700 hover:border-primary-400 hover:bg-primary-50 hover:text-primary-600'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
