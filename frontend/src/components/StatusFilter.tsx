import type { FilterStatus } from '../types';

interface StatusFilterProps {
  current: FilterStatus;
  onChange: (status: FilterStatus) => void;
}

const FILTERS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

/**
 * Tab-strip to filter the issue list by status.
 * "All" maps to omitting the query parameter on the API call.
 */
export function StatusFilter({ current, onChange }: StatusFilterProps) {
  return (
    <div className="status-filter" role="tablist" aria-label="Filter issues by status">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          role="tab"
          aria-selected={current === value}
          className={`status-filter__tab${current === value ? ' status-filter__tab--active' : ''}`}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
