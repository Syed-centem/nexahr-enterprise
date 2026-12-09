import React from 'react';
import { Building2, ChevronDown, MapPin } from 'lucide-react';
import { OrgChartNodeDto } from '../../types/hrms';
import { getInitials } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface OrgChartTreeProps {
  nodes: OrgChartNodeDto[];
  onSelectEmployeeId?: (employeeId: number) => void;
}

const TreeNode: React.FC<{ node: OrgChartNodeDto; depth: number; onSelect?: (id: number) => void }> = ({
  node,
  depth,
  onSelect,
}) => {
  return (
    <div className="relative">
      <div
        onClick={() => onSelect?.(node.employeeId)}
        className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                depth === 0 ? 'bg-indigo-600' : depth === 1 ? 'bg-emerald-600' : 'bg-slate-600'
              }`}
            >
              {getInitials(node.fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                  {node.fullName}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {node.employeeCode}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{node.designationName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 text-[11px] text-slate-500 sm:inline-flex">
              <Building2 className="h-3 w-3" /> {node.departmentName}
            </span>
            <span className="hidden items-center gap-1 text-[11px] text-slate-500 md:inline-flex">
              <MapPin className="h-3 w-3" /> {node.locationName}
            </span>
            <StatusBadge status={node.status} />
          </div>
        </div>
      </div>

      {node.directReports && node.directReports.length > 0 && (
        <div className="ml-6 mt-2 space-y-2 border-l-2 border-indigo-200 pl-5 dark:border-indigo-900/70">
          <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-500">
            <ChevronDown className="h-3 w-3" />
            {node.directReports.length} Direct Report{node.directReports.length > 1 ? 's' : ''}
          </div>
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
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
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
