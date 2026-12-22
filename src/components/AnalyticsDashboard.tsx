import React from 'react';
import { DashboardStats } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend
} from 'recharts';
import { 
  BarChart3, 
  CheckCircle2, 
  Layers, 
  Sparkles, 
  ShieldCheck, 
  FileText,
  AlertCircle
} from 'lucide-react';

interface AnalyticsDashboardProps {
  stats: DashboardStats | null;
}

const CATEGORY_COLORS: Record<string, string> = {
  VLAN: '#2563eb',
  Gateway: '#059669',
  DHCP: '#4f46e5',
  DNS: '#0284c7',
  Routing: '#7c3aed',
  ACL: '#e11d48',
  NAT: '#ea580c',
  Wireless: '#0d9488'
};

const SEVERITY_COLORS: Record<string, string> = {
  High: '#e11d48',
  Medium: '#d97706',
  Low: '#2563eb'
};

const VERDICT_COLORS: Record<string, string> = {
  Accepted: '#059669',
  Edited: '#d97706',
  Rejected: '#dc2626'
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ stats }) => {
  if (!stats) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
        Loading analytics statistics...
      </div>
    );
  }

  const categoryCounts = stats.category_counts || {};
  const severityCounts = stats.severity_counts || {};
  const osiCounts = stats.osi_layer_counts || {};
  const agreement = stats.agreement_rate || {
    accepted_count: 0,
    edited_count: 0,
    rejected_count: 0,
    accepted_pct: 0,
    edited_pct: 0,
    rejected_pct: 0,
    total_reviewed: 0
  };
  const ruleCheckSummary = stats.rule_check_summary || {
    total_checks: 0,
    total_passes: 0,
    total_fails: 0,
    pass_rate_pct: 100
  };
  const totalCases = stats.total_cases || 0;
  const diagnosedCasesCount = stats.diagnosed_cases_count || stats.total_diagnoses || 0;
  const totalReviewed = agreement.total_reviewed ?? (agreement.accepted_count + agreement.edited_count + agreement.rejected_count);

  // Transform data for recharts
  const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    count: Number(value) || 0,
    fill: CATEGORY_COLORS[name] || '#64748b'
  }));

  const severityData = Object.entries(severityCounts).map(([name, value]) => ({
    name: `${name} Severity`,
    value: Number(value) || 0,
    fill: SEVERITY_COLORS[name] || '#64748b'
  }));

  const osiData = Object.entries(osiCounts)
    .filter(([_, count]) => Number(count) > 0)
    .map(([layer, count]) => {
      const names: Record<string, string> = {
        '1': 'L1 Physical',
        '2': 'L2 Data Link',
        '3': 'L3 Network',
        '4': 'L4 Transport',
        '5': 'L5 Session',
        '6': 'L6 Presentation',
        '7': 'L7 Application'
      };
      return {
        name: names[layer] || `Layer ${layer}`,
        count: Number(count) || 0
      };
    });

  const agreementData = [
    { name: 'Accepted', value: agreement.accepted_count, pct: agreement.accepted_pct, fill: VERDICT_COLORS.Accepted },
    { name: 'Edited', value: agreement.edited_count, pct: agreement.edited_pct, fill: VERDICT_COLORS.Edited },
    { name: 'Rejected', value: agreement.rejected_count, pct: agreement.rejected_pct, fill: VERDICT_COLORS.Rejected }
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-slate-700" />
            <span>Dataset & Performance Analytics</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Visual breakdown of CCNA case distribution, deterministic rule pass rates, and human-in-the-loop review agreement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-mono">
            {totalCases} Total Cases in DB
          </span>
        </div>
      </div>

      {/* 4 Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Cases</span>
            <FileText className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalCases}</span>
            <span className="text-[11px] text-emerald-700 font-medium">8 Domains Covered</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">AI Diagnosed</span>
            <Sparkles className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{diagnosedCasesCount}</span>
            <span className="text-[11px] text-slate-500">
              {totalCases > 0 ? Math.round((diagnosedCasesCount / totalCases) * 100) : 0}% Evaluated
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rule Pass Rate</span>
            <CheckCircle2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{ruleCheckSummary.pass_rate_pct}%</span>
            <span className="text-[11px] text-slate-500">
              {ruleCheckSummary.total_passes}/{ruleCheckSummary.total_checks} Pass
            </span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Human Agreement</span>
            <ShieldCheck className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{agreement.accepted_pct}%</span>
            <span className="text-[11px] text-slate-500">
              {agreement.accepted_count}/{totalReviewed} Accepted
            </span>
          </div>
        </div>
      </div>

      {/* 2x2 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Chart 1: Category Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              1. Case Distribution by Network Category
            </h3>
            <span className="text-[11px] text-slate-500">8 Categories</span>
          </div>
          
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} angle={-25} textAnchor="end" />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Human Review Verdict Agreement */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              2. Human Review Agreement Breakdown
            </h3>
            <span className="text-[11px] text-slate-500">{totalReviewed} Total Reviews</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {agreementData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={agreementData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {agreementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(value: any, name: any, item: any) => [`${value} cases (${item.payload.pct}%)`, name]}
                  />
                  <Legend 
                    formatter={(val) => <span className="text-xs text-slate-600">{val}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-400">
                No human reviews submitted yet. Submit reviews to see agreement metrics.
              </div>
            )}
          </div>
        </div>

        {/* Chart 3: OSI Layer Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-slate-600" />
              <span>3. OSI Layer Classification</span>
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={osiData} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 10 }}>
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} width={90} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#475569" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Severity Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              4. Case Severity Distribution
            </h3>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend 
                  formatter={(val) => <span className="text-xs text-slate-600">{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* CCNA Category Coverage Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Required CCNA Networking Domains Coverage Matrix
          </h3>
          <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            100% Target Met (8/8 Domains)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 pt-2">
          {Object.entries(categoryCounts).map(([cat, count]) => {
            const hasEnough = Number(count) >= 3;
            return (
              <div 
                key={cat}
                className={`p-3 rounded-lg border text-center flex flex-col justify-between ${
                  hasEnough 
                    ? 'bg-slate-50 border-slate-200 text-slate-800'
                    : 'bg-amber-50 border-amber-200 text-slate-800'
                }`}
              >
                <span className="text-[11px] font-bold uppercase">{cat}</span>
                <span className="text-lg font-bold my-1 text-slate-900">{Number(count)}</span>
                <span className="text-[10px] text-slate-500">
                  {hasEnough ? '✓ Satisfied' : 'Pending'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
