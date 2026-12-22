import React, { useState } from 'react';
import { NetworkCase, UserRole, AIDiagnosis, RuleCheckResult, ReviewVerdict } from '../types';
import { 
  X, 
  Terminal, 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ShieldCheck, 
  RotateCw, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Send,
  Layers,
  Clock,
  Tag,
  AlertTriangle
} from 'lucide-react';

interface CaseDetailProps {
  caseItem: NetworkCase;
  onClose: () => void;
  userRole: UserRole;
  onRunRuleChecker: (caseId: string) => Promise<void>;
  onRunAIDiagnosis: (caseId: string) => Promise<void>;
  onSubmitReview: (diagnosisId: string, payload: {
    reviewer_name: string;
    reviewer_id?: string;
    verdict: ReviewVerdict;
    corrected_root_cause?: string;
    correction_explanation?: string;
    case_id: string;
  }) => Promise<void>;
  isRunningRules: boolean;
  isDiagnosing: boolean;
  isSubmittingReview: boolean;
  currentUser?: { id: string; name: string; email: string } | null;
}

export const CaseDetail: React.FC<CaseDetailProps> = ({
  caseItem,
  onClose,
  userRole,
  onRunRuleChecker,
  onRunAIDiagnosis,
  onSubmitReview,
  isRunningRules,
  isDiagnosing,
  isSubmittingReview,
  currentUser
}) => {
  const [copiedShowOutput, setCopiedShowOutput] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);

  // Review form state
  const [reviewerName, setReviewerName] = useState(
    currentUser?.name || (userRole === 'Reviewer' ? 'Senior CCIE Reviewer' : 'Junior Network Engineer')
  );
  const [verdict, setVerdict] = useState<ReviewVerdict | null>(null);
  const [correctedRootCause, setCorrectedRootCause] = useState('');
  const [correctionExplanation, setCorrectionExplanation] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  const latestDiagnosis: AIDiagnosis | undefined = caseItem.diagnoses && caseItem.diagnoses.length > 0 
    ? caseItem.diagnoses[0] 
    : undefined;

  const latestReview = latestDiagnosis?.latest_review || (caseItem.diagnoses?.flatMap(d => d.reviews || []).sort((a, b) => new Date(b.reviewed_at).getTime() - new Date(a.reviewed_at).getTime())[0]);

  const handleCopyShowOutput = () => {
    navigator.clipboard.writeText(caseItem.show_output);
    setCopiedShowOutput(true);
    setTimeout(() => setCopiedShowOutput(false), 2000);
  };

  const handleSubmitReviewForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!latestDiagnosis) return;
    if (!verdict) {
      setReviewError('Please select a review verdict: Accepted, Edited, or Rejected.');
      return;
    }

    if ((verdict === 'Edited' || verdict === 'Rejected') && (!correctedRootCause.trim() || !correctionExplanation.trim())) {
      setReviewError('When selecting Edited or Rejected, both Corrected Root Cause and Correction Explanation are mandatory.');
      return;
    }

    setReviewError(null);
    try {
      await onSubmitReview(latestDiagnosis.id, {
        reviewer_name: reviewerName.trim() || 'Senior Reviewer',
        reviewer_id: currentUser?.id,
        verdict: verdict,
        corrected_root_cause: (verdict === 'Edited' || verdict === 'Rejected') ? correctedRootCause.trim() : undefined,
        correction_explanation: (verdict === 'Edited' || verdict === 'Rejected') ? correctionExplanation.trim() : undefined,
        case_id: caseItem.id
      });
      setVerdict(null);
      setCorrectedRootCause('');
      setCorrectionExplanation('');
    } catch (err: any) {
      setReviewError(err.message || 'Failed to submit review');
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'High':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getOsiBadge = (layer: number | string) => {
    const l = Number(layer);
    const names: Record<number, string> = {
      1: 'L1 Physical',
      2: 'L2 Data Link',
      3: 'L3 Network',
      4: 'L4 Transport',
      5: 'L5 Session',
      6: 'L6 Presentation',
      7: 'L7 Application'
    };
    return names[l] || `Layer ${l}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-xl overflow-hidden my-auto text-slate-900">
        
        {/* Modal Top Bar */}
        <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold border border-slate-200">
              {caseItem.id}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium border border-blue-200">
              {caseItem.category}
            </span>
            <span className={`text-xs px-2.5 py-0.5 rounded font-medium border ${getSeverityBadge(caseItem.severity)}`}>
              {caseItem.severity} Severity
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium border border-slate-200 flex items-center gap-1">
              <Layers className="h-3 w-3 text-slate-500" />
              {getOsiBadge(caseItem.osi_layer)}
            </span>
            {latestReview && (
              <span className={`text-xs px-2.5 py-0.5 rounded font-semibold border flex items-center gap-1 ${
                latestReview.verdict === 'Accepted'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : latestReview.verdict === 'Edited'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                <ShieldCheck className="h-3 w-3" />
                Verdict: {latestReview.verdict}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50/50">
          
          {/* 1. Case Context & Symptoms */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 text-blue-600" />
                Reported Symptom
              </h3>
              <p className="text-slate-900 text-sm leading-relaxed font-medium">
                {caseItem.symptom}
              </p>

              {caseItem.topology_note && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <h4 className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Network Topology
                  </h4>
                  <p className="text-slate-700 text-xs font-mono bg-slate-50 p-2 rounded border border-slate-200">
                    {caseItem.topology_note}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-600" />
                  Ground Truth Fault
                </h3>
                <p className="text-slate-700 text-xs leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
                  {caseItem.expected_fault}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span className="font-mono">Tag: {caseItem.concept_tag}</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(caseItem.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Raw Cisco CLI Show Output Terminal */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden text-slate-100 shadow-xs">
            <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                <Terminal className="h-3.5 w-3.5 text-slate-400" />
                <span>Cisco CLI Show Command Output</span>
              </div>
              <button
                onClick={handleCopyShowOutput}
                className="flex items-center gap-1 text-xs text-slate-300 hover:text-white px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                {copiedShowOutput ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-52 leading-relaxed whitespace-pre-wrap select-text">
              {caseItem.show_output}
            </pre>
          </div>

          {/* 3. Deterministic Rule-Based Checker */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-slate-700" />
                  <span>Step 1: Deterministic Rule Checker</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-mono">
                    Deterministic Checks
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Validates duplicate IPs, subnet masks, gateway matches, down interfaces, missing VLANs, and route tables.
                </p>
              </div>

              <button
                id="btn-run-rule-checker"
                onClick={() => onRunRuleChecker(caseItem.id)}
                disabled={isRunningRules}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors disabled:opacity-50"
              >
                <RotateCw className={`h-3.5 w-3.5 ${isRunningRules ? 'animate-spin' : ''}`} />
                <span>{caseItem.rule_checks && caseItem.rule_checks.length > 0 ? 'Re-Run Rules' : 'Run Rule Checker'}</span>
              </button>
            </div>

            {/* Rule Check Results List */}
            {caseItem.rule_checks && caseItem.rule_checks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {caseItem.rule_checks.map((rc: RuleCheckResult) => (
                  <div 
                    key={rc.id || rc.check_name}
                    className={`p-3 rounded-lg border text-xs flex flex-col justify-between ${
                      rc.status === 'Pass' 
                        ? 'bg-emerald-50/50 border-emerald-200 text-slate-800' 
                        : 'bg-rose-50/50 border-rose-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold uppercase font-mono text-[11px]">
                        {rc.check_name.replace(/_/g, ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                        rc.status === 'Pass' 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {rc.status === 'Pass' ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                        {rc.status}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      {rc.explanation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-5 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400">
                Rule engine has not yet been executed on this case. Click &quot;Run Rule Checker&quot; above.
              </div>
            )}
          </div>

          {/* 4. AI Diagnosis */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-slate-700" />
                  <span>Step 2: Automated Diagnostic Engine</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                    Deep Neural Analyzer
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Analyzes show commands, extracts configuration evidence, predicts OSI layer, and formulates remediation runbooks.
                </p>
              </div>

              <button
                id="btn-run-ai-diagnosis"
                onClick={() => onRunAIDiagnosis(caseItem.id)}
                disabled={isDiagnosing}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
              >
                <Cpu className={`h-3.5 w-3.5 ${isDiagnosing ? 'animate-spin' : ''}`} />
                <span>{latestDiagnosis ? 'Re-Diagnose Case' : 'Run Diagnostics'}</span>
              </button>
            </div>

            {/* AI Diagnosis Result Display */}
            {latestDiagnosis ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-[280px]">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Identified Root Cause
                    </span>
                    <p className="text-slate-900 text-sm font-semibold mt-0.5">
                      {latestDiagnosis.root_cause}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-1 rounded bg-white text-slate-700 border border-slate-200 font-medium">
                      OSI: {getOsiBadge(latestDiagnosis.osi_layer)}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded font-semibold border ${
                      latestDiagnosis.confidence === 'High'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : latestDiagnosis.confidence === 'Medium'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {latestDiagnosis.confidence} Confidence
                    </span>
                  </div>
                </div>

                {/* Quoted Evidence */}
                <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                  <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Terminal className="h-3 w-3 text-slate-400" />
                    Quoted Evidence from Show Output
                  </h4>
                  <p className="text-xs text-slate-800 font-mono italic leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-200">
                    &ldquo;{latestDiagnosis.evidence}&rdquo;
                  </p>
                </div>

                {/* Next command & Fix steps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Recommended Next Command
                    </h4>
                    <code className="text-xs text-slate-900 font-mono block bg-slate-50 px-2 py-1.5 rounded border border-slate-200">
                      {latestDiagnosis.next_command}
                    </code>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Remediation Steps
                    </h4>
                    <ul className="text-xs text-slate-700 space-y-1 font-mono list-decimal list-inside">
                      {latestDiagnosis.fix_steps.map((step, idx) => (
                        <li key={idx} className="leading-snug">{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Raw JSON Accordion */}
                <div className="border-t border-slate-200 pt-2">
                  <button
                    onClick={() => setShowRawJson(!showRawJson)}
                    className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
                  >
                    {showRawJson ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    <span>{showRawJson ? 'Hide Raw Audit JSON' : 'Inspect Raw Audit JSON'}</span>
                  </button>
                  {showRawJson && (
                    <pre className="mt-2 p-3 bg-slate-900 text-[11px] font-mono text-slate-200 rounded-lg overflow-x-auto max-h-40 border border-slate-800">
                      {latestDiagnosis.raw_response}
                    </pre>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-5 border border-dashed border-slate-200 rounded-lg text-xs text-slate-400">
                No AI diagnosis run yet for this case. Click &quot;Run AI Diagnosis&quot; above.
              </div>
            )}
          </div>

          {/* 5. Human Review Workflow */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-700" />
                <span>Step 3: Human Review Workflow</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                  Review Gate
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Designate the AI diagnosis as Accepted, Edited, or Rejected. Edited/Rejected reviews are logged to the Responsible AI audit trail.
              </p>
            </div>

            {/* Existing Review Verdict */}
            {latestReview && (
              <div className={`p-4 rounded-xl border ${
                latestReview.verdict === 'Accepted'
                  ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                  : latestReview.verdict === 'Edited'
                  ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                  : 'bg-rose-50/70 border-rose-200 text-slate-900'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-600">Review Verdict:</span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-white border border-slate-200">
                      {latestReview.verdict}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    By: <strong className="text-slate-800">{latestReview.reviewer_name}</strong> on {new Date(latestReview.reviewed_at).toLocaleDateString()}
                  </span>
                </div>

                {latestReview.corrected_root_cause && (
                  <div className="mt-2 text-xs space-y-1 bg-white p-2.5 rounded border border-slate-200">
                    <p><strong className="text-slate-700">Corrected Root Cause:</strong> {latestReview.corrected_root_cause}</p>
                    <p><strong className="text-slate-700">Correction Explanation:</strong> {latestReview.correction_explanation}</p>
                  </div>
                )}
              </div>
            )}

            {/* Review Submission Form */}
            {latestDiagnosis ? (
              <form onSubmit={handleSubmitReviewForm} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Submit Review Decision
                  </span>
                  {userRole !== 'Reviewer' && (
                    <div className="flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Contributor mode: Switch to &apos;Reviewer&apos; in header to unlock review gates</span>
                    </div>
                  )}
                </div>

                {reviewError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Reviewer Name / Title
                    </label>
                    <input
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      disabled={userRole !== 'Reviewer'}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500"
                      placeholder="e.g. Lead Network Engineer"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Select Verdict Decision
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        id="verdict-accepted-btn"
                        onClick={() => setVerdict('Accepted')}
                        disabled={userRole !== 'Reviewer'}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                          verdict === 'Accepted'
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 disabled:opacity-50'
                        }`}
                      >
                        ✓ Accept
                      </button>

                      <button
                        type="button"
                        id="verdict-edited-btn"
                        onClick={() => setVerdict('Edited')}
                        disabled={userRole !== 'Reviewer'}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                          verdict === 'Edited'
                            ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 disabled:opacity-50'
                        }`}
                      >
                        ✎ Edit
                      </button>

                      <button
                        type="button"
                        id="verdict-rejected-btn"
                        onClick={() => setVerdict('Rejected')}
                        disabled={userRole !== 'Reviewer'}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                          verdict === 'Rejected'
                            ? 'bg-rose-700 text-white border-rose-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 disabled:opacity-50'
                        }`}
                      >
                        ✕ Reject
                      </button>
                    </div>
                  </div>
                </div>

                {/* Conditional Fields for Edited & Rejected */}
                {(verdict === 'Edited' || verdict === 'Rejected') && (
                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-800">
                      <strong>Responsible AI Log Requirement:</strong> Please provide the ground truth correction and explain what the AI diagnosis missed or misunderstood.
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Corrected Root Cause <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={correctedRootCause}
                        onChange={(e) => setCorrectedRootCause(e.target.value)}
                        required
                        placeholder="State the accurate root cause fault based on network analysis..."
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Correction Explanation <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={correctionExplanation}
                        onChange={(e) => setCorrectionExplanation(e.target.value)}
                        required
                        placeholder="Explain what the AI misunderstood or missed in the show output..."
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400 resize-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    id="btn-submit-review"
                    disabled={userRole !== 'Reviewer' || isSubmittingReview || !verdict}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
                  >
                    <Send className={`h-3.5 w-3.5 ${isSubmittingReview ? 'animate-spin' : ''}`} />
                    <span>Submit Review Decision</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-3 text-xs text-slate-400">
                Run Step 2 (AI Diagnosis) above before submitting a human review verdict.
              </div>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-white flex justify-between items-center text-xs text-slate-500">
          <span>NetSage AI &bull; Case Diagnosis & Human Review</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
