'use client';

import { TAXONOMY, FILTER_COLUMNS } from '@/lib/types';

type Props = {
  filters: Record<string, string[]>;
  onToggle: (column: string, value: string) => void;
};

export default function FilterBar({ filters, onToggle }: Props) {
  return (
    <nav className="border-b border-white/[0.07] px-6 pb-7 pt-2">
      <div className="grid grid-cols-4 gap-10">
        {FILTER_COLUMNS.map(({ key, label }) => (
          <div key={key}>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-white/30">
              {label}
            </p>
            <ul className="space-y-1.5">
              {TAXONOMY[key as keyof typeof TAXONOMY].map((item) => {
                const active = (filters[key] ?? []).includes(item);
                return (
                  <li key={item}>
                    <button
                      onClick={() => onToggle(key, item)}
                      className={`text-left text-[15px] font-medium leading-tight transition-colors ${
                        active
                          ? 'text-white'
                          : 'text-white/50 hover:text-white/80'
                      }`}
                    >
                      {item}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
