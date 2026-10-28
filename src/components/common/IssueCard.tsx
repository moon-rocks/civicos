import React from 'react';
import { IssueType } from '../../types';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  ALL_CIVIC_ISSUES,
  CIVIC_CATEGORIES,
  getIssueTypeMeta,
} from '../../constants/civicCategories';

export interface IssueCardProps {
  id: IssueType;
  title: string;
  description?: string;
  isSelected?: boolean;
  onClick?: () => void;
  variant?: 'grid' | 'compact' | 'list';
}

// Preserved export for backward compatibility + access to all civic issues
export const WATER_ISSUES = CIVIC_CATEGORIES[0].issues;
export { ALL_CIVIC_ISSUES, CIVIC_CATEGORIES };

export const IssueCard: React.FC<IssueCardProps> = ({
  id,
  title,
  description,
  isSelected = false,
  onClick,
  variant = 'grid',
}) => {
  const issueMeta = getIssueTypeMeta(id);
  const Icon = issueMeta.icon;

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isSelected}
        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          isSelected
            ? 'ring-2 ring-[#0070d2]/20 border-[#0070d2] bg-[#f5faff] shadow-2xs'
            : `${issueMeta.bgClass} ${issueMeta.borderClass}`
        }`}
      >
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${issueMeta.iconBg} shrink-0`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{title}</p>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`group relative w-full flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0070d2] ${
        isSelected
          ? 'border-[#0070d2] ring-2 ring-[#0070d2]/15 bg-[#f5faff] shadow-xs'
          : `${issueMeta.bgClass} ${issueMeta.borderClass} shadow-2xs`
      }`}
    >
      {/* Compact Icon Container */}
      <div
        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03] ${issueMeta.iconBg}`}
      >
        <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5" strokeWidth={2.1} />
      </div>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 flex flex-col justify-between">
        {/* Top Row: Issue Title + Badge + Radio Indicator */}
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
            {title}
          </h4>

          <div className="flex items-center gap-2 shrink-0">
            {issueMeta.badge && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${issueMeta.badgeClass}`}
              >
                {issueMeta.badge}
              </span>
            )}

            {/* Radio Selection Indicator */}
            <span
              aria-hidden="true"
              className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                isSelected
                  ? 'bg-[#0070d2] border-2 border-[#0070d2] shadow-2xs'
                  : 'bg-white border-2 border-slate-300 group-hover:border-slate-400'
              }`}
            >
              {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
            </span>
          </div>
        </div>

        {/* Bottom Row: Concise Description + Subtle Arrow */}
        <div className="flex items-end justify-between gap-2 mt-1">
          {description ? (
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              {description}
            </p>
          ) : (
            <span />
          )}

          <span className="shrink-0 pb-0.5">
            {isSelected ? (
              <ArrowRight className="w-4 h-4 text-[#0070d2] transition-transform duration-150 group-hover:translate-x-0.5" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-transform duration-150 group-hover:translate-x-0.5" />
            )}
          </span>
        </div>
      </div>
    </button>
  );
};
