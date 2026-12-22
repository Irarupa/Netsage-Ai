import React, { useState, useEffect } from 'react';
import { 
  FileCode2, 
  Save, 
  RotateCcw, 
  Check, 
  AlertCircle
} from 'lucide-react';

export const PromptEditor: React.FC = () => {
  const [template, setTemplate] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrompt = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/prompt-template');
      if (res.ok) {
        const data = await res.json();
        setTemplate(data.template);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load prompt template');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompt();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/prompt-template', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Save failed');
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save prompt template');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCode2 className="h-5 w-5 text-slate-700" />
            <span>AI Prompt Engineering Template (`diagnose_prompt.md`)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            System prompt with few-shot Cisco CCNA troubleshooting examples, schema directives, and evidence extraction rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchPrompt}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </button>

          <button
            id="btn-save-prompt-template"
            onClick={handleSave}
            disabled={isSaving || isLoading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
          >
            {saveSuccess ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Prompt Saved!</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Prompt Template</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Editor & Instructions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Main Markdown Textarea */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Markdown System Prompt Template
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {template.length} characters &bull; UTF-8
            </span>
          </div>

          <textarea
            id="textarea-prompt-template"
            rows={22}
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-900 leading-relaxed focus:bg-white focus:outline-none focus:border-slate-400 transition-colors resize-y"
            placeholder="Loading prompt markdown..."
          />
        </div>

        {/* Sidebar: CCNA Guidelines */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Prompt Design Guidelines
          </h2>

          <div className="space-y-3 text-xs text-slate-600">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <span className="font-bold text-slate-900 block text-[11px]">1. Grounding in Evidence</span>
              <p className="text-[11px] leading-relaxed">
                Require the model to copy verbatim exact lines from the Cisco CLI show commands into the `evidence` field to prevent hallucinations.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <span className="font-bold text-slate-900 block text-[11px]">2. Schema Enforcement</span>
              <p className="text-[11px] leading-relaxed">
                Direct Gemini to respond in raw JSON conforming to: `root_cause`, `evidence`, `next_command`, `fix_steps`, `confidence`, `osi_layer`.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <span className="font-bold text-slate-900 block text-[11px]">3. Few-Shot In-Context CCNA</span>
              <p className="text-[11px] leading-relaxed">
                Includes few-shot examples for VLAN mismatch, DHCP exhaustion, and OSPF subnet mask mismatches.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
