import { Calculator, FlaskConical, Globe2, LayoutGrid } from 'lucide-react';
import { SUBJECT_FILTERS, type SubjectFilter } from '../services/subjects';

interface SubjectSelectorProps {
  selected: SubjectFilter;
  onChange: (subject: SubjectFilter) => void;
  counts?: Partial<Record<SubjectFilter, number>>;
  compact?: boolean;
  ariaLabel?: string;
  testId?: string;
}

const SUBJECT_META: Record<
  SubjectFilter,
  {
    label: string;
    activeClass: string;
    icon: typeof LayoutGrid;
  }
> = {
  All: {
    label: 'All',
    activeClass: 'bg-[#6E4CF2] text-white border-[#6E4CF2] shadow-[0_6px_14px_rgba(110,76,242,0.22)]',
    icon: LayoutGrid,
  },
  Science: {
    label: 'Science',
    activeClass: 'bg-[#1E6B3A] text-white border-[#1E6B3A] shadow-[0_6px_14px_rgba(30,107,58,0.2)]',
    icon: FlaskConical,
  },
  Maths: {
    label: 'Maths',
    activeClass: 'bg-[#5835D8] text-white border-[#5835D8] shadow-[0_6px_14px_rgba(88,53,216,0.22)]',
    icon: Calculator,
  },
  'Social Science': {
    label: 'Social Science',
    activeClass: 'bg-[#0369A1] text-white border-[#0369A1] shadow-[0_6px_14px_rgba(3,105,161,0.2)]',
    icon: Globe2,
  },
};

export function SubjectSelector({
  selected,
  onChange,
  counts,
  compact = false,
  ariaLabel = 'Choose school subject',
  testId = 'subject-selector',
}: SubjectSelectorProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-testid={testId}
      className="flex flex-wrap items-center gap-2"
    >
      {SUBJECT_FILTERS.map((subject) => {
        const isSelected = selected === subject;
        const meta = SUBJECT_META[subject];
        const Icon = meta.icon;
        const count = counts?.[subject];

        return (
          <button
            key={subject}
            type="button"
            aria-pressed={isSelected}
            data-testid={`${testId}-${subject.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => onChange(subject)}
            className={`${
              compact ? 'min-h-[38px] px-3 py-1.5 text-xs' : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm'
            } rounded-2xl border font-bold inline-flex items-center gap-1.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4CF2] cursor-pointer whitespace-nowrap ${
              isSelected
                ? meta.activeClass
                : 'bg-[#FAF7F0] text-[#241E38] border-[#E4DDD0] hover:bg-[#EFEAFE] hover:border-[#D4C7FB]'
            }`}
          >
            <Icon className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
            <span>{meta.label}</span>
            {typeof count === 'number' && (
              <span
                className={`text-[11px] font-extrabold tabular-nums px-1.5 py-0.5 rounded-lg ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EFEAE0] text-[#5C5574]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
