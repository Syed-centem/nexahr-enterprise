import React, { useState } from 'react';
import { Building2, ChevronDown, ChevronRight, MapPin } from 'lucide-react';
import { OrgChartNodeDto } from '../../types/hrms';
import { getInitials } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface OrgChartTreeProps {
  nodes: OrgChartNodeDto[];
  onSelectEmployeeId?: (employeeId: number) => void;
}

const DEPTH_RING = [
  'from-indigo-600 to-violet-600',
  'from-emerald-600 to-teal-600',
  'from-slate-600 to-slate-700',
];

const TreeNode: React.FC<{ node: OrgChartNodeDto; depth: number; onSelect?: (id: number) => void }> = ({
  node,
  depth,
  onSelect,
}) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = Boolean(node.directReports && node.directReports.length > 0);

  return (
    <div className="relative">
      <div
        onClick={() => onSelect?.(node.employeeId)}
        className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card transition-all hover:border-indigo-400 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/90"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {hasChildren && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((v) => !v);
                }}
                className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800"
              >
                {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            )}
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-sm ${
                DEPTH_RING[Math.min(depth, DEPTH_RING.length - 1)]
              }`}
            >
              {getInitials(node.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                  {node.fullName}
                </span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {node.employeeCode}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{node.designationName}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Building2 className="h-3 w-3 text-slate-400" /> {node.departmentName}
            </span>
            <span className="hidden items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 md:inline-flex dark:bg-slate-800 dark:text-slate-300">
              <MapPin className="h-3 w-3 text-slate-400" /> {node.locationName}
            </span>
            {hasChildren && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {node.directReports.length} report{node.directReports.length > 1 ? 's' : ''}
              </span>
            )}
            <StatusBadge status={node.status} />
          </div>
        </div>
      </div>

      {hasChildren && expanded && (
        <div className="ml-6 mt-2.5 space-y-2.5 border-l-2 border-indigo-200/80 pl-5 dark:border-indigo-900/70">
          {node.directReports.map((child) => (
            <TreeNode key={child.employeeId} node={child} depth={depth + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export const OrgChartTree: React.FC<OrgChartTreeProps> = ({ nodes, onSelectEmployeeId }) => {
  if (nodes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
        No reporting hierarchy records available.
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {nodes.map((root) => (
        <TreeNode key={root.employeeId} node={root} depth={0} onSelect={onSelectEmployeeId} />
      ))}
    </div>
  );
};
