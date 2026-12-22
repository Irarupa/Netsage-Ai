import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { NetworkCase } from '../types';
import { X, Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface ImportCsvModalProps {
  onClose: () => void;
  onImport: (cases: Omit<NetworkCase, 'id' | 'created_at'>[]) => Promise<void>;
  isImporting: boolean;
}

export const ImportCsvModal: React.FC<ImportCsvModalProps> = ({
  onClose,
  onImport,
  isImporting
}) => {
  const [parsedCases, setParsedCases] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File) => {
    setError(null);
    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data || results.data.length === 0) {
          setError('The uploaded CSV file is empty or formatted incorrectly.');
          return;
        }

        const validList: any[] = [];
        for (const raw of results.data as any[]) {
          const symptom = raw.symptom || raw.Symptom || raw.SYMPTOM;
          const category = raw.category || raw.Category || 'Routing';
          const expectedFault = raw.expected_fault || raw.Expected_Fault || raw.fault || 'Unspecified fault';
          const showOutput = raw.show_output || raw.Show_Output || raw.show_commands || 'show running-config';
          const topologyNote = raw.topology_note || raw.Topology_Note || '';
          const osiLayer = Number(raw.osi_layer || raw.OSI_Layer || 3);
          const severity = raw.severity || raw.Severity || 'Medium';
          const conceptTag = raw.concept_tag || raw.Concept_Tag || 'imported-case';

          if (symptom && showOutput) {
            validList.push({
              symptom,
              category,
              expected_fault: expectedFault,
              show_output: showOutput,
              topology_note: topologyNote,
              osi_layer: osiLayer,
              severity,
              concept_tag: conceptTag
            });
          }
        }

        if (validList.length === 0) {
          setError('No valid cases found. Make sure your CSV has headers: symptom, category, expected_fault, show_output.');
          return;
        }

        setParsedCases(validList);
      },
      error: (err) => {
        setError(`CSV parse error: ${err.message}`);
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleExecuteImport = async () => {
    if (parsedCases.length === 0) return;
    try {
      setError(null);
      await onImport(parsedCases);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Import failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden my-auto text-slate-900">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Upload className="h-4 w-4 text-slate-700" />
            <span>Bulk CSV Import</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-8 text-center cursor-pointer bg-slate-50 hover:bg-slate-100/70 transition-colors space-y-3"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files && e.target.files.length > 0 && handleFileChange(e.target.files[0])}
              accept=".csv,text/csv"
              className="hidden"
            />
            <div className="h-10 w-10 mx-auto rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">
                {fileName ? fileName : 'Click to select or drag and drop cases.csv here'}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                CSV format with columns: <code className="text-slate-700 font-mono">symptom, category, expected_fault, show_output, severity, osi_layer</code>
              </p>
            </div>
          </div>

          {/* Preview Parsed Cases */}
          {parsedCases.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Successfully parsed {parsedCases.length} cases from CSV
                </span>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-48">
                <table className="w-full text-[11px] text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold sticky top-0">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">Category</th>
                      <th className="p-2">Severity</th>
                      <th className="p-2">Symptom</th>
                      <th className="p-2">Ground Truth Fault</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {parsedCases.map((c, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="p-2 font-mono text-slate-500">{i + 1}</td>
                        <td className="p-2 font-semibold text-slate-900">{c.category}</td>
                        <td className="p-2">{c.severity}</td>
                        <td className="p-2 max-w-xs truncate">{c.symptom}</td>
                        <td className="p-2 max-w-xs truncate">{c.expected_fault}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={handleExecuteImport}
              disabled={parsedCases.length === 0 || isImporting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isImporting ? 'Ingesting Cases...' : `Ingest ${parsedCases.length} Cases`}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
