import React, { useState } from 'react';
import { NetworkCase, NetworkCategory, SeverityLevel, UserAccount } from '../types';
import { 
  Plus, 
  Upload, 
  Download, 
  Search, 
  Layers, 
  Cpu, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Bookmark,
  User,
  UserCheck
} from 'lucide-react';

interface CaseListProps {
  cases: NetworkCase[];
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSeverity: string;
  setSelectedSeverity: (sev: string) => void;
  selectedOsi: string;
  setSelectedOsi: (osi: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectCase: (caseItem: NetworkCase) => void;
  onOpenCreateModal: () => void;
  onOpenImportModal: () => void;
  onOpenPktAnalyzer?: () => void;
  onExportCsv: () => void;
  currentUser?: UserAccount | null;
  onToggleSaveCase?: (caseId: string) => void;
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: 'ALL', label: 'All Categories' },
  { id: 'VLAN', label: 'VLAN' },
  { id: 'Gateway', label: 'Gateway' },
  { id: 'DHCP', label: 'DHCP' },
  { id: 'DNS', label: 'DNS' },
  { id: 'Routing', label: 'Routing' },
  { id: 'ACL', label: 'ACL' },
  { id: 'NAT', label: 'NAT' },
  { id: 'Wireless', label: 'Wireless' }
];

export const CaseList: React.FC<CaseListProps> = ({
  cases,
  selectedCategory,
  setSelectedCategory,
  selectedSeverity,
  setSelectedSeverity,
  selectedOsi,
  setSelectedOsi,
  searchQuery,
  setSearchQuery,
  onSelectCase,
  onOpenCreateModal,
  onOpenImportModal,
  onOpenPktAnalyzer,
  onExportCsv,
  currentUser,
  onToggleSaveCase
}) => {
  const [scopeFilter, setScopeFilter] = useState<'all' | 'my-authored' | 'bookmarked'>('all');

  const getSeverityStyle = (sev: SeverityLevel) => {
    switch (sev) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getCategoryColor = (cat: NetworkCategory) => {
    switch (cat) {
      case 'VLAN': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Gateway': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'DHCP': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'DNS': return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Routing': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'ACL': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'NAT': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Wireless': return 'bg-teal-50 text-teal-700 border-teal-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // Filter based on scope
  const filteredByScope = cases.filter(c => {
    if (scopeFilter === 'my-authored') {
      if (!currentUser) return true;
      return c.author_id === currentUser.id || c.author_email === currentUser.email;
    }
    if (scopeFilter === 'bookmarked') {
      if (!currentUser || !currentUser.saved_cases) return false;
      return currentUser.saved_cases.includes(c.id);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header & Controls Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Network Troubleshooting Cases
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                {filteredByScope.length} of {cases.length} Cases
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Select a case to inspect CLI outputs, execute rule checks, run AI diagnosis, and apply reviewer decisions.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {onOpenPktAnalyzer && (
              <button
                id="btn-open-pkt-analyzer"
                onClick={onOpenPktAnalyzer}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors shadow-xs"
              >
                <Upload className="h-3.5 w-3.5 text-blue-600" />
                <span>Upload & Diagnose .PKT</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-600 text-white font-bold">
                  AI
                </span>
              </button>
            )}

            <button
              id="btn-new-case"
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Case</span>
            </button>

            <button
              id="btn-import-csv"
              onClick={onOpenImportModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              <span>Bulk Import</span>
            </button>

            <button
              id="btn-export-csv"
              onClick={onExportCsv}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Scope Tabs (All / My Authored / Bookmarks) */}
        {currentUser && (
          <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">View Scope:</span>
            <button
              onClick={() => setScopeFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                scopeFilter === 'all'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Cases ({cases.length})
            </button>
            <button
              onClick={() => setScopeFilter('my-authored')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                scopeFilter === 'my-authored'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <User className="h-3 w-3" />
              <span>My Authored Cases ({cases.filter(c => c.author_id === currentUser.id || c.author_email === currentUser.email).length})</span>
            </button>
            <button
              onClick={() => setScopeFilter('bookmarked')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                scopeFilter === 'bookmarked'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Bookmark className="h-3 w-3 text-amber-500" />
              <span>Bookmarked ({currentUser.saved_cases ? currentUser.saved_cases.length : 0})</span>
            </button>
          </div>
        )}

        {/* Search & Filter Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
          {/* Search Box */}
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="input-case-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symptom, topology, or tag..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:border-slate-400 transition-colors"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <select
              id="select-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:border-slate-400"
            >
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Severity Dropdown */}
          <div className="md:col-span-2">
            <select
              id="select-severity-filter"
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:border-slate-400"
            >
              <option value="ALL">All Severities</option>
              <option value="High">High Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="Low">Low Severity</option>
            </select>
          </div>

          {/* OSI Layer Dropdown */}
          <div className="md:col-span-2">
            <select
              id="select-osi-filter"
              value={selectedOsi}
              onChange={(e) => setSelectedOsi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-hidden focus:border-slate-400"
            >
              <option value="ALL">All OSI Layers</option>
              <option value="1">Layer 1 (Physical)</option>
              <option value="2">Layer 2 (Data Link)</option>
              <option value="3">Layer 3 (Network)</option>
              <option value="4">Layer 4 (Transport)</option>
              <option value="7">Layer 7 (Application)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
          <Filter className="h-3 w-3 text-slate-400 shrink-0 mr-1" />
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cases Grid */}
      {filteredByScope.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 space-y-3">
          <p className="text-sm font-medium text-slate-700">No cases match your active filters or scope.</p>
          <button
            onClick={() => {
              setSelectedCategory('ALL');
              setSelectedSeverity('ALL');
              setSelectedOsi('ALL');
              setSearchQuery('');
              setScopeFilter('all');
            }}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-medium transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredByScope.map((c) => {
            const hasRuleChecks = c.rule_checks && c.rule_checks.length > 0;
            const failedRules = c.rule_checks ? c.rule_checks.filter(r => r.status === 'Fail').length : 0;
            const hasDiagnosis = c.diagnoses && c.diagnoses.length > 0;
            const reviewVerdict = c.latest_review_verdict;
            const isBookmarked = currentUser?.saved_cases?.includes(c.id);

            return (
              <div
                key={c.id}
                id={`case-card-${c.id}`}
                onClick={() => onSelectCase(c)}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 flex flex-col justify-between shadow-xs hover:shadow-sm transition-all cursor-pointer group relative"
              >
                <div>
                  {/* Card Header Chips */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {c.id}
                      </span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${getCategoryColor(c.category)}`}>
                        {c.category}
                      </span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${getSeverityStyle(c.severity)}`}>
                        {c.severity}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Bookmark button */}
                      {currentUser && onToggleSaveCase && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleSaveCase(c.id);
                          }}
                          title={isBookmarked ? 'Remove bookmark' : 'Bookmark case'}
                          className={`p-1 rounded-md transition-colors ${
                            isBookmarked
                              ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                              : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                        </button>
                      )}

                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1">
                        <Layers className="h-2.5 w-2.5" />
                        L{c.osi_layer}
                      </span>
                    </div>
                  </div>

                  {/* Symptom */}
                  <h3 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-relaxed mb-2 group-hover:text-blue-600 transition-colors">
                    {c.symptom}
                  </h3>

                  {/* Topology snippet */}
                  <p className="text-[11px] font-mono text-slate-500 line-clamp-1 bg-slate-50 p-1.5 rounded border border-slate-100 mb-2">
                    {c.topology_note || 'Cisco Topology'}
                  </p>

                  {/* Author indicator if available */}
                  {c.author_name && (
                    <div className="text-[10px] text-slate-400 mb-2 flex items-center gap-1">
                      <User className="h-2.5 w-2.5" />
                      <span>Author: <span className="text-slate-600 font-medium">{c.author_name}</span></span>
                    </div>
                  )}
                </div>

                {/* Card Footer Status Indicators */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5">
                    {/* Rule Engine indicator */}
                    <span 
                      title={hasRuleChecks ? `${failedRules} failed rules detected` : 'Rule checker not run yet'}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 ${
                        hasRuleChecks
                          ? failedRules > 0 
                            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Cpu className="h-2.5 w-2.5" />
                      {hasRuleChecks ? `${c.rule_checks?.length} Rules` : 'No Rules'}
                    </span>

                    {/* AI Diagnosis indicator */}
                    <span 
                      title={hasDiagnosis ? 'AI Diagnosis generated' : 'AI not diagnosed yet'}
                      className={`px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 ${
                        hasDiagnosis
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 font-medium'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {hasDiagnosis ? 'AI Diagnosed' : 'Pending AI'}
                    </span>
                  </div>

                  {/* Review Status Badge */}
                  <div className="flex items-center gap-1">
                    {reviewVerdict ? (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border flex items-center gap-1 ${
                        reviewVerdict === 'Accepted'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : reviewVerdict === 'Edited'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        <ShieldCheck className="h-3 w-3" />
                        {reviewVerdict}
                      </span>
                    ) : (
                      <span className="text-slate-400 group-hover:text-blue-600 flex items-center gap-1 font-medium text-[11px] transition-colors">
                        <span>Inspect</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

