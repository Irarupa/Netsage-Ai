import React, { useState, useEffect } from 'react';
import { 
  FolderDown, 
  Download, 
  FileText, 
  FileCode2, 
  ShieldCheck, 
  CheckCircle2, 
  Cpu, 
  Code
} from 'lucide-react';

export const DeliverablesHub: React.FC = () => {
  const [ruleExport, setRuleExport] = useState<any>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);

  useEffect(() => {
    fetch('/api/rule-checker/standalone-export')
      .then(res => res.json())
      .then(data => setRuleExport(data))
      .catch(err => console.error(err));
  }, []);

  const handleDownloadCases = () => {
    window.location.href = '/api/cases/export/csv';
  };

  const handleDownloadResponsibleAi = () => {
    window.location.href = '/api/responsible-ai-log/export/csv';
  };

  const handleDownloadPrompt = () => {
    fetch('/api/prompt-template')
      .then(res => res.json())
      .then(data => {
        const blob = new Blob([data.template], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'diagnose_prompt.md';
        a.click();
      });
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FolderDown className="h-5 w-5 text-slate-700" />
            <span>Deliverables & Evaluation Hub</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Official exports and deliverables mapped directly to the CCNA Troubleshooting AI specification.
          </p>
        </div>

        <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5" />
          All Deliverables Ready for Export
        </span>
      </div>

      {/* 4 Deliverable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Deliverable 1: cases.csv */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">1. cases.csv</h3>
                  <span className="text-[11px] text-slate-500">30+ CCNA Cases Dataset</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                36 Seed Cases
              </span>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Standard RFC 4180 CSV containing all 36 network troubleshooting cases spanning 8 categories (VLAN, Gateway, DHCP, DNS, Routing, ACL, NAT, Wireless), 3 severities, and OSI layer classifications.
            </p>
          </div>

          <button
            onClick={handleDownloadCases}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download cases.csv</span>
          </button>
        </div>

        {/* Deliverable 2: diagnose_prompt.md */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200">
                  <FileCode2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">2. diagnose_prompt.md</h3>
                  <span className="text-[11px] text-slate-500">Few-Shot Prompt Engineering</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
                Markdown
              </span>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              System prompt engineering template with few-shot CCNA examples, exact evidence grounding directives, and structured JSON output schema rules.
            </p>
          </div>

          <button
            onClick={handleDownloadPrompt}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download diagnose_prompt.md</span>
          </button>
        </div>

        {/* Deliverable 3: responsible_ai_log.csv */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">3. responsible_ai_log.csv</h3>
                  <span className="text-[11px] text-slate-500">Human Review Audit Trail</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                Audit Trail
              </span>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Responsible AI audit log recording human reviewer overrides (Edited and Rejected verdicts), detailing AI misunderstanding mechanisms and verified ground truth fixes.
            </p>
          </div>

          <button
            onClick={handleDownloadResponsibleAi}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download responsible_ai_log.csv</span>
          </button>
        </div>

        {/* Deliverable 4: rule_checker_standalone.json */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">4. rule_checker.py / JSON Spec</h3>
                  <span className="text-[11px] text-slate-500">Deterministic Rule Engine</span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                Deterministic
              </span>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Standalone rule engine specifications: Duplicate IP detection, CIDR prefix verification, Default Gateway matching, Administrative shutdown detection, and Missing VLAN checks.
            </p>
          </div>

          <button
            onClick={() => setShowCodeModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <Code className="h-3.5 w-3.5" />
            <span>Inspect Rule Checker Engine</span>
          </button>
        </div>

      </div>

      {/* Code Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Deterministic Rule Engine Specification
              </h3>
              <button
                onClick={() => setShowCodeModal(false)}
                className="text-xs text-slate-500 hover:text-slate-900 font-semibold"
              >
                Close
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-xs font-mono text-slate-200 overflow-y-auto max-h-[60vh]">
              {JSON.stringify(ruleExport, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
