import React, { useState } from 'react';
import { ResponsibleAiLogEntry } from '../types';
import { 
  ShieldCheck, 
  Download, 
  Sparkles, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';

interface ResponsibleAiLogProps {
  entries: ResponsibleAiLogEntry[];
  onExportCsv: () => void;
  onSelectCaseById: (caseId: string) => void;
}

export const ResponsibleAiLog: React.FC<ResponsibleAiLogProps> = ({
  entries,
  onExportCsv,
  onSelectCaseById
}) => {
  const [filterVerdict, setFilterVerdict] = useState<string>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredEntries = entries.filter(e => {
    if (filterVerdict !== 'ALL' && e.verdict !== filterVerdict) return false;
    if (filterCategory !== 'ALL' && e.case_category !== filterCategory) return false;
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      return (
        e.case_id.toLowerCase().includes(q) ||
        e.ai_root_cause.toLowerCase().includes(q) ||
        e.corrected_root_cause.toLowerCase().includes(q) ||
        e.correction_explanation.toLowerCase().includes(q) ||
        e.reviewer_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const meetsRequirement = entries.length >= 5;

  return (
    <div className="space-y-5">
      {/* Top Banner & Control Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-slate-700" />
                <span>Responsible AI Audit Log</span>
              </h1>
              
              {/* Requirement Badge */}
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border flex items-center gap-1.5 ${
                meetsRequirement
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {meetsRequirement ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                <span>{entries.length} Logged Overrides (Target: &ge; 5 cases)</span>
              </span>
            </div>
            
            <p className="text-xs text-slate-500 mt-1 max-w-3xl">
              Captures every instance where a human network engineer edited or rejected an AI-generated diagnosis, documenting AI misunderstandings and expert CCNA ground truth corrections.
            </p>
          </div>

          <button
            id="btn-export-responsible-ai-csv"
            onClick={onExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors shrink-0 self-start lg:self-auto"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export responsible_ai_log.csv</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
          <div className="sm:col-span-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search AI root cause, human corrections, explanations, reviewer..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterVerdict}
              onChange={(e) => setFilterVerdict(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-none focus:border-slate-400"
            >
              <option value="ALL">All Verdicts (Edited & Rejected)</option>
              <option value="Edited">Edited Only</option>
              <option value="Rejected">Rejected Only</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-none focus:border-slate-400"
            >
              <option value="ALL">All Categories</option>
              <option value="VLAN">VLAN</option>
              <option value="Gateway">Gateway</option>
              <option value="DHCP">DHCP</option>
              <option value="DNS">DNS</option>
              <option value="Routing">Routing</option>
              <option value="ACL">ACL</option>
              <option value="NAT">NAT</option>
              <option value="Wireless">Wireless</option>
            </select>
          </div>
        </div>
      </div>

      {/* Log Entries Comparison List */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
          <p className="text-sm font-medium text-slate-700">No audit log entries match your active filters.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredEntries.map((log) => (
            <div
              key={log.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3.5"
            >
              {/* Entry Header */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => onSelectCaseById(log.case_id)}
                    className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors"
                  >
                    Case: {log.case_id}
                  </button>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-50 text-slate-700 font-medium border border-slate-200">
                    {log.case_category}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold border ${
                    log.verdict === 'Edited'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    Verdict: {log.verdict}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <UserCheck className="h-3.5 w-3.5 text-slate-600" />
                  <span>Reviewer: <strong className="text-slate-800">{log.reviewer_name}</strong></span>
                  <span>&bull;</span>
                  <span>{new Date(log.reviewed_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Case Symptom Summary */}
              <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200">
                <strong className="text-slate-900">Case Symptom:</strong> {log.case_symptom}
              </div>

              {/* Side-by-Side Comparison: AI vs Human Correction */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Left: Original AI Verdict */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3 text-slate-500" />
                      Original AI Diagnosis
                    </span>
                    <div className="flex items-center gap-1 text-[10px]">
                      <span className="px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200 font-mono">
                        OSI L{log.ai_osi_layer}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                        {log.ai_confidence} Conf.
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      AI Root Cause Claim:
                    </h4>
                    <p className="text-xs text-slate-900 font-medium mt-0.5">
                      {log.ai_root_cause}
                    </p>
                  </div>

                  {log.ai_evidence && (
                    <div className="pt-2 border-t border-slate-200">
                      <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        AI Quoted Evidence:
                      </h4>
                      <p className="text-[11px] text-slate-600 font-mono italic mt-0.5 line-clamp-2">
                        &ldquo;{log.ai_evidence}&rdquo;
                      </p>
                    </div>
                  )}
                </div>

                {/* Right: Human CCNA Expert Correction */}
                <div className="bg-emerald-50/40 border border-emerald-200 rounded-lg p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                      Human Expert Correction
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                      Verified Fix
                    </span>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider">
                      Corrected Root Cause:
                    </h4>
                    <p className="text-xs text-emerald-900 font-semibold mt-0.5">
                      {log.corrected_root_cause}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-emerald-200/60">
                    <h4 className="text-[11px] font-semibold text-emerald-900 uppercase tracking-wider">
                      Correction Reason & Defect Analysis:
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed mt-0.5">
                      {log.correction_explanation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
