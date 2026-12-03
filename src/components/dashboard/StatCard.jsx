import React from 'react';
import { ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';

/**
 * Reusable Metric Stat Card for CareKart Dashboards
 * Supports regular and compact modes for sleek bottom summary placement.
 */
export const StatCard = ({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon: Icon,
  colorScheme = 'emerald',
  tooltip,
  compact = false
}) => {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      accentBorder: 'border-l-4 border-l-emerald-500',
      badge: 'bg-emerald-100/80 text-emerald-800'
    },
    teal: {
      bg: 'bg-teal-50',
      text: 'text-teal-700',
      accentBorder: 'border-l-4 border-l-teal-500',
      badge: 'bg-teal-100/80 text-teal-800'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      accentBorder: 'border-l-4 border-l-amber-500',
      badge: 'bg-amber-100/80 text-amber-800'
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      accentBorder: 'border-l-4 border-l-blue-500',
      badge: 'bg-blue-100/80 text-blue-800'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      accentBorder: 'border-l-4 border-l-purple-500',
      badge: 'bg-purple-100/80 text-purple-800'
    }
  };

  const scheme = colorMap[colorScheme] || colorMap.emerald;

  if (compact) {
    return (
      <div
        className={`bg-white rounded-2xl p-3.5 border border-slate-200/80 ${scheme.accentBorder} shadow-xs hover:shadow-sm transition-all duration-200 flex items-center justify-between gap-3`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${scheme.bg} ${scheme.text}`}>
            {Icon && <Icon className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 truncate">
                {title}
              </span>
              {tooltip && (
                <span title={tooltip} className="cursor-help text-slate-400 hover:text-slate-600 shrink-0">
                  <HelpCircle className="w-3 h-3" />
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-black text-slate-900 tracking-tight">{value}</span>
              <span className="text-[11px] text-slate-400 font-medium truncate hidden sm:inline">
                {subtitle}
              </span>
            </div>
          </div>
        </div>

        {change && (
          <span
            className={`shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
            }`}
          >
            {change}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {title}
            </span>
            {tooltip && (
              <span title={tooltip} className="cursor-help text-slate-400 hover:text-slate-600">
                <HelpCircle className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {value}
          </div>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${scheme.bg} ${scheme.text}`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">
          {subtitle}
        </span>
        {change && (
          <span
            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-bold ${
              isPositive ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
