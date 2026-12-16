import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface ExpandableSectionProps {
  title: string;
  subtitle?: string;
  defaultExpanded?: boolean;
  countBadge?: string | number;
  badgeVariant?: string;
  actionButton?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ExpandableSection: React.FC<ExpandableSectionProps> = ({
  title,
  subtitle,
  defaultExpanded = false,
  countBadge,
  actionButton,
  children,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);

  return (
    <div className={`rounded-xl border border-gray-800 bg-gray-900/60 overflow-hidden transition-all ${className}`}>
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-800/40 select-none transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-1 rounded bg-gray-800 text-gray-400">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-indigo-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold text-gray-100 tracking-wide">{title}</h3>
              {countBadge !== undefined && (
                <span className="px-2 py-0.5 text-[11px] font-mono font-medium rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60">
                  {countBadge}
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          {actionButton}
          <span className="text-xs font-mono text-gray-400">
            {isExpanded ? 'Collapse' : 'Expand'}
          </span>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-5 pt-2 border-t border-gray-800/80">
          {children}
        </div>
      )}
    </div>
  );
};
