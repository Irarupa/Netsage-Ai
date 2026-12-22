import React, { useState, useEffect, useRef } from 'react';
import { 
  PktDiagnosisResult, 
  PktDetectedFault, 
  PktDevice, 
  UserAccount, 
  NetworkCase 
} from '../types';
import { 
  UploadCloud, 
  FileCode, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Copy, 
  Check, 
  Download, 
  Sparkles, 
  ArrowRight, 
  RotateCcw, 
  Server, 
  Router, 
  Laptop, 
  ShieldAlert, 
  Terminal, 
  Sliders, 
  ChevronRight, 
  ChevronDown, 
  BookOpen, 
  ExternalLink,
  Cpu,
  FileCheck
} from 'lucide-react';

interface PktAnalyzerProps {
  currentUser?: UserAccount | null;
  onSaveAsCaseSuccess?: (savedCase: NetworkCase) => void;
  onNavigateToCase?: (caseItem: NetworkCase) => void;
}

interface SamplePktLab {
  id: string;
  name: string;
  category: string;
  severity: string;
  description: string;
  size: string;
  fileContent: string;
}

export const PktAnalyzer: React.FC<PktAnalyzerProps> = ({
  currentUser,
  onSaveAsCaseSuccess,
  onNavigateToCase
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [diagnosisResult, setDiagnosisResult] = useState<PktDiagnosisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Sample Labs State
  const [sampleLabs, setSampleLabs] = useState<SamplePktLab[]>([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState<boolean>(false);

  // UI Active tabs within results
  const [activeResultTab, setActiveResultTab] = useState<'faults' | 'topology' | 'remediation' | 'raw'>('faults');
  const [selectedDeviceIndex, setSelectedDeviceIndex] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [isSavingCase, setIsSavingCase] = useState<boolean>(false);
  const [savedCaseInfo, setSavedCaseInfo] = useState<{ caseId: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch pre-loaded sample Packet Tracer labs
  useEffect(() => {
    const fetchSamples = async () => {
      setIsLoadingSamples(true);
      try {
        const res = await fetch('/api/pkt/samples');
        if (res.ok) {
          const data = await res.json();
          setSampleLabs(data);
        }
      } catch (err) {
        console.error('Failed to load PKT sample labs:', err);
      } finally {
        setIsLoadingSamples(false);
      }
    };
    fetchSamples();
  }, []);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (uploadedFile: File) => {
    setFile(uploadedFile);
    setFileName(uploadedFile.name);
    setFileSize(uploadedFile.size);
    setErrorMsg(null);
    setDiagnosisResult(null);
    setSavedCaseInfo(null);

    // Read and analyze
    runFileAnalysis(uploadedFile);
  };

  const runFileAnalysis = (uploadedFile: File) => {
    setIsAnalyzing(true);
    setAnalysisProgress(15);

    const reader = new FileReader();

    // If file extension is text-like
    const isTextLike = /\.(txt|cfg|ios|xml|json|log)$/i.test(uploadedFile.name);

    if (isTextLike) {
      reader.onload = async (event) => {
        const content = event.target?.result as string;
        await sendAnalysisRequest(uploadedFile.name, content, uploadedFile.size, false);
      };
      reader.readAsText(uploadedFile);
    } else {
      // Binary .pkt or .pka file - read as ArrayBuffer / Base64
      reader.onload = async (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        await sendAnalysisRequest(uploadedFile.name, base64, uploadedFile.size, true);
      };
      reader.readAsArrayBuffer(uploadedFile);
    }
  };

  const sendAnalysisRequest = async (name: string, content: string, size: number, isBase64: boolean) => {
    try {
      setAnalysisProgress(40);
      const res = await fetch('/api/pkt/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: name,
          fileContent: content,
          fileSizeBytes: size,
          isBase64
        })
      });

      setAnalysisProgress(85);

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Diagnosis failed on Packet Tracer file');
      }

      const result: PktDiagnosisResult = await res.json();
      setAnalysisProgress(100);
      setTimeout(() => {
        setDiagnosisResult(result);
        setIsAnalyzing(false);
      }, 300);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error parsing and diagnosing Packet Tracer file');
      setIsAnalyzing(false);
    }
  };

  // Load sample lab directly
  const handleLoadSample = async (sample: SamplePktLab) => {
    setFileName(sample.name);
    setFileSize(14500);
    setErrorMsg(null);
    setDiagnosisResult(null);
    setSavedCaseInfo(null);
    setIsAnalyzing(true);
    setAnalysisProgress(30);

    await sendAnalysisRequest(sample.name, sample.fileContent, 14500, false);
  };

  // Copy CLI commands
  const handleCopyCommands = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyFullScript = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // Download Remediation Script
  const handleDownloadScript = () => {
    if (!diagnosisResult) return;
    const fullScript = diagnosisResult.device_remediations.map(r => 
      `! ==========================================\n! Cisco Remediation Script for Device: ${r.device_name}\n! Generated by NetSage AI Packet Tracer Diagnostic Engine\n! ==========================================\n${r.cli_commands_script}\n`
    ).join('\n\n');

    const blob = new Blob([fullScript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `remediation_${diagnosisResult.file_name.replace(/\.[^/.]+$/, '')}.cfg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Save to Workspace as Case
  const handleSaveToWorkspace = async () => {
    if (!diagnosisResult) return;
    setIsSavingCase(true);
    try {
      const res = await fetch('/api/pkt/save-as-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pktDiagnosis: diagnosisResult,
          author_id: currentUser?.id,
          author_name: currentUser?.name,
          author_email: currentUser?.email
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save case');
      }

      const data = await res.json();
      setSavedCaseInfo({ caseId: data.case_id });
      if (onSaveAsCaseSuccess && data.case) {
        onSaveAsCaseSuccess(data.case);
      }
    } catch (err: any) {
      alert(err.message || 'Error saving case');
    } finally {
      setIsSavingCase(false);
    }
  };

  const getDeviceIcon = (type: PktDevice['type']) => {
    switch (type) {
      case 'Router':
        return <Router className="h-4 w-4 text-blue-600" />;
      case 'Switch':
        return <Server className="h-4 w-4 text-emerald-600" />;
      case 'PC':
      case 'Server':
        return <Laptop className="h-4 w-4 text-purple-600" />;
      default:
        return <Cpu className="h-4 w-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <FileCode className="h-5 w-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Cisco Packet Tracer (.PKT) Diagnostic Studio
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Automated IOS Auditing
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl">
              Inspect and debug Cisco Packet Tracer topologies (<code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">.pkt</code>, <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">.pka</code>, <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">.cfg</code>, <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">.ios</code>). NetSage extracts topology nodes, scans device running configurations, identifies multi-layer faults, and generates ready-to-paste Cisco CLI remediation scripts.
            </p>
          </div>

          {diagnosisResult && (
            <button
              onClick={() => {
                setDiagnosisResult(null);
                setFile(null);
                setFileName('');
                setSavedCaseInfo(null);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Upload Another File</span>
            </button>
          )}
        </div>
      </div>

      {/* Upload Zone (Shown if no active diagnosis or user wants to re-upload) */}
      {!diagnosisResult && (
        <div className="space-y-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 scale-[1.005]'
                : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pkt,.pka,.pkz,.xml,.cfg,.ios,.txt,.json,.log"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="max-w-md mx-auto space-y-3">
              <div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100 shadow-xs">
                <UploadCloud className="h-7 w-7" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {fileName ? fileName : 'Upload or Drag & Drop your .pkt file here'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Supports Cisco Packet Tracer topologies (.pkt, .pka, .pkz) as well as extracted device configuration scripts (.cfg, .ios, .xml, .txt)
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                  .PKT
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                  .PKA
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                  .CFG
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                  .IOS
                </span>
              </div>
            </div>
          </div>

          {/* Analysis Loading State */}
          {isAnalyzing && (
            <div className="bg-white border border-blue-200 rounded-2xl p-6 shadow-xs space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-bold text-slate-800">
                    Analyzing topology & running configurations for "{fileName}"...
                  </span>
                </div>
                <span className="text-xs font-mono text-blue-600 font-bold">{analysisProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-500 font-mono">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  1. Decompressing & parsing nodes
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  2. Scanning IOS syntax & subnets
                </span>
                <span className="flex items-center gap-1">
                  <Terminal className="h-3 w-3 text-blue-500" />
                  3. Generating Cisco CLI remediation runbook
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Pre-built Sample Packet Tracer Labs */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Pre-configured Packet Tracer Practice Labs
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a common multi-device misconfiguration scenario below to inspect faults and test CLI remediation.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {sampleLabs.length} Ready Labs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {sampleLabs.map((sample) => (
                <div
                  key={sample.id}
                  onClick={() => handleLoadSample(sample)}
                  className="border border-slate-200 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/30 rounded-xl p-4 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors flex items-center gap-1.5">
                        <FileCode className="h-3.5 w-3.5 text-blue-600" />
                        {sample.name}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {sample.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {sample.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-200/60 text-[11px]">
                    <span className="text-slate-400 font-mono">{sample.size}</span>
                    <span className="text-blue-600 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Analyze Scenario</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DIAGNOSIS RESULTS VIEW */}
      {diagnosisResult && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Executive Summary & Health Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              
              {/* Health Score Gauge */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-100 pb-4 lg:pb-0 lg:pr-6 flex items-center gap-4">
                <div className={`h-20 w-20 rounded-2xl flex flex-col items-center justify-center font-bold text-white shadow-sm shrink-0 ${
                  diagnosisResult.health_score >= 80 
                    ? 'bg-emerald-600' 
                    : diagnosisResult.health_score >= 50 
                    ? 'bg-amber-500' 
                    : 'bg-rose-600'
                }`}>
                  <span className="text-2xl leading-none">{diagnosisResult.health_score}%</span>
                  <span className="text-[10px] tracking-wider uppercase font-semibold opacity-90 mt-1">Health</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">
                    {diagnosisResult.health_score >= 80 
                      ? 'Topology Stable' 
                      : diagnosisResult.health_score >= 50 
                      ? 'Degraded Performance' 
                      : 'Critical Faults Detected'}
                  </h3>
                  <div className="text-xs text-slate-500">
                    Found <strong className="text-slate-800">{diagnosisResult.detected_faults.length} actionable fault(s)</strong> across {diagnosisResult.topology.total_devices} network node(s).
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      {diagnosisResult.file_name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary Description & Action Buttons */}
              <div className="lg:col-span-8 flex flex-col justify-between h-full space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {diagnosisResult.summary}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {/* Save as case button */}
                  {savedCaseInfo ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Saved as Case: #{savedCaseInfo.caseId}</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleSaveToWorkspace}
                      disabled={isSavingCase}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                      <span>{isSavingCase ? 'Saving...' : 'Save as Case in My Workspace'}</span>
                    </button>
                  )}

                  <button
                    onClick={handleDownloadScript}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Repaired Config (.cfg)</span>
                  </button>

                  <button
                    onClick={() => {
                      const fullScript = diagnosisResult.device_remediations.map(r => r.cli_commands_script).join('\n\n');
                      handleCopyFullScript(fullScript);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-colors"
                  >
                    {copiedScript ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedScript ? 'Copied Full Script!' : 'Copy All CLI Commands'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs for Diagnosis Details */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <button
              onClick={() => setActiveResultTab('faults')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeResultTab === 'faults'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>Detected Faults & Errors ({diagnosisResult.detected_faults.length})</span>
            </button>

            <button
              onClick={() => setActiveResultTab('remediation')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeResultTab === 'remediation'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              <span>Cisco CLI Fix Commands & Config Diff</span>
            </button>

            <button
              onClick={() => setActiveResultTab('topology')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeResultTab === 'topology'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-blue-400" />
              <span>Topology & Device Nodes ({diagnosisResult.topology.devices.length})</span>
            </button>

            <button
              onClick={() => setActiveResultTab('raw')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                activeResultTab === 'raw'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileCode className="h-3.5 w-3.5 text-slate-400" />
              <span>Extracted Config Text</span>
            </button>
          </div>

          {/* TAB 1: DETECTED FAULTS & ROOT CAUSES */}
          {activeResultTab === 'faults' && (
            <div className="space-y-4">
              {diagnosisResult.detected_faults.map((fault, idx) => (
                <div
                  key={fault.id || idx}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        fault.severity === 'High' 
                          ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                          : 'bg-amber-100 text-amber-700 border border-amber-200'
                      }`}>
                        #{idx + 1}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {fault.title}
                        </h4>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          Target Device: <strong className="text-slate-800">{fault.device_name}</strong>
                          {fault.interface_name && <span>({fault.interface_name})</span>}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {fault.category}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        Layer {fault.osi_layer}
                      </span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        fault.severity === 'High' 
                          ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {fault.severity} Severity
                      </span>
                    </div>
                  </div>

                  {/* Problem & Impact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
                      <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                        Problem Description & Root Cause:
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {fault.problem_description}
                      </p>
                    </div>

                    <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100 space-y-1">
                      <div className="text-[11px] font-bold text-rose-800 uppercase tracking-wide">
                        Traffic Impact:
                      </div>
                      <p className="text-xs text-rose-700 leading-relaxed">
                        {fault.impact}
                      </p>
                    </div>
                  </div>

                  {/* Faulty Config Snippet */}
                  {fault.faulty_config_lines && fault.faulty_config_lines.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1">
                        <XCircle className="h-3.5 w-3.5 text-rose-500" />
                        <span>Identified Faulty Configuration Lines in .PKT:</span>
                      </span>
                      <div className="bg-slate-900 text-rose-300 font-mono text-xs p-3 rounded-xl border border-slate-800 overflow-x-auto">
                        {fault.faulty_config_lines.map((line, lIdx) => (
                          <div key={lIdx} className="leading-relaxed">
                            <span className="text-rose-500 mr-2">-</span>
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Fix Commands */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Recommended Cisco IOS CLI Fix Commands for {fault.device_name}:</span>
                      </span>
                      <button
                        onClick={() => handleCopyCommands(fault.recommended_fix_commands.join('\n'), idx)}
                        className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
                      >
                        {copiedIndex === idx ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedIndex === idx ? 'Copied CLI!' : 'Copy Fix Commands'}</span>
                      </button>
                    </div>
                    <div className="bg-slate-900 text-emerald-400 font-mono text-xs p-3 rounded-xl border border-slate-800 overflow-x-auto">
                      {fault.recommended_fix_commands.map((cmd, cIdx) => (
                        <div key={cIdx} className="leading-relaxed">
                          <span className="text-slate-600 mr-2">{cIdx + 1}.</span>
                          <span className="text-emerald-300">{cmd}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verification Command */}
                  {fault.verification_command && (
                    <div className="bg-blue-50/60 p-2.5 rounded-xl border border-blue-100 flex items-center justify-between text-xs text-blue-900">
                      <div className="flex items-center gap-2">
                        <Terminal className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span className="font-mono">Verification: {fault.verification_command}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: REMEDIATION CLI & CONFIG DIFF */}
          {activeResultTab === 'remediation' && (
            <div className="space-y-5">
              {/* Device Selector Tabs */}
              {diagnosisResult.device_remediations.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-xs font-bold text-slate-500 mr-1">Device:</span>
                  {diagnosisResult.device_remediations.map((devRem, dIdx) => (
                    <button
                      key={dIdx}
                      onClick={() => setSelectedDeviceIndex(dIdx)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        selectedDeviceIndex === dIdx
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Router className="h-3.5 w-3.5" />
                      <span>{devRem.device_name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Selected Device Remediations */}
              {diagnosisResult.device_remediations[selectedDeviceIndex] && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span>Remediation CLI Runbook for</span>
                        <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-mono text-xs border border-blue-200">
                          {diagnosisResult.device_remediations[selectedDeviceIndex].device_name}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Execute these commands in Cisco Packet Tracer CLI (<code className="font-mono text-slate-700">CLI Tab &gt; configure terminal</code>) to resolve all faults.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        const script = diagnosisResult.device_remediations[selectedDeviceIndex].cli_commands_script;
                        handleCopyCommands(script, 999);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors shrink-0 shadow-xs"
                    >
                      {copiedIndex === 999 ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedIndex === 999 ? 'Copied Commands!' : 'Copy Device CLI Script'}</span>
                    </button>
                  </div>

                  {/* Side-by-side Config Diff */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Original Misconfigured */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-t-xl border border-rose-200">
                        <span className="flex items-center gap-1.5">
                          <XCircle className="h-3.5 w-3.5 text-rose-600" />
                          <span>Original Configuration (With Errors)</span>
                        </span>
                      </div>
                      <pre className="bg-slate-950 text-rose-300 font-mono text-xs p-4 rounded-b-xl border border-slate-800 overflow-x-auto min-h-[140px] leading-relaxed">
                        {diagnosisResult.device_remediations[selectedDeviceIndex].original_config_snippet}
                      </pre>
                    </div>

                    {/* Corrected Clean */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-t-xl border border-emerald-200">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Remediated Configuration (Corrected)</span>
                        </span>
                      </div>
                      <pre className="bg-slate-950 text-emerald-300 font-mono text-xs p-4 rounded-b-xl border border-slate-800 overflow-x-auto min-h-[140px] leading-relaxed">
                        {diagnosisResult.device_remediations[selectedDeviceIndex].corrected_config_snippet}
                      </pre>
                    </div>
                  </div>

                  {/* Executable CLI Block */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Terminal className="h-4 w-4 text-slate-700" />
                      <span>Ready-to-Paste Cisco IOS Terminal Commands:</span>
                    </span>
                    <pre className="bg-slate-900 text-slate-100 font-mono text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto leading-relaxed">
                      {diagnosisResult.device_remediations[selectedDeviceIndex].cli_commands_script}
                    </pre>
                  </div>
                </div>
              )}

              {/* End-to-End Remediation Roadmap */}
              {diagnosisResult.remediation_steps && diagnosisResult.remediation_steps.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-blue-600" />
                    <span>Step-by-Step Restoration Roadmap</span>
                  </h3>
                  <div className="space-y-2">
                    {diagnosisResult.remediation_steps.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="h-5 w-5 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                          {sIdx + 1}
                        </span>
                        <span className="leading-relaxed mt-0.5">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TOPOLOGY & EXTRACTED NODES */}
          {activeResultTab === 'topology' && (
            <div className="space-y-5">
              {/* Overview Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <span className="text-xs text-slate-500 font-medium">Discovered Nodes</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {diagnosisResult.topology.devices.length} Devices
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Routers, Switches & End Hosts
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <span className="text-xs text-slate-500 font-medium">Active VLANs</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {diagnosisResult.topology.vlans.length} Broadcast Domains
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap gap-1">
                    {diagnosisResult.topology.vlans.map(v => (
                      <span key={v.id} className="text-[10px] px-1.5 py-0.2 bg-slate-100 rounded text-slate-600 font-mono">
                        VLAN {v.id}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <span className="text-xs text-slate-500 font-medium">Routing Protocols</span>
                  <div className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {diagnosisResult.topology.routing_protocols.join(', ') || 'Static / Connected'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Detected dynamic & static protocols
                  </div>
                </div>
              </div>

              {/* Devices Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {diagnosisResult.topology.devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-slate-100 rounded-xl">
                          {getDeviceIcon(dev.type)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{dev.name}</h4>
                          <span className="text-[11px] text-slate-500">{dev.model || dev.type}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {dev.type}
                      </span>
                    </div>

                    {/* Interfaces Table */}
                    {dev.interfaces && dev.interfaces.length > 0 ? (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Interface Bindings:
                        </span>
                        <div className="space-y-1">
                          {dev.interfaces.map((iface, iIdx) => (
                            <div
                              key={iIdx}
                              className="text-xs font-mono bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center justify-between"
                            >
                              <span className="font-semibold text-slate-700">{iface.name}</span>
                              <div className="flex items-center gap-2">
                                {iface.ip_address && (
                                  <span className="text-blue-600">{iface.ip_address}</span>
                                )}
                                {iface.vlan && (
                                  <span className="text-purple-600">VLAN {iface.vlan}</span>
                                )}
                                <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                                  iface.status === 'up' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                }`}>
                                  {iface.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No direct interface blocks parsed from file snippet.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: RAW EXTRACTED CONFIG */}
          {activeResultTab === 'raw' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Extracted Packet Tracer Text / XML</h3>
                  <p className="text-xs text-slate-500">Uncompressed configuration and XML elements parsed from {diagnosisResult.file_name}.</p>
                </div>
                <button
                  onClick={() => handleCopyCommands(diagnosisResult.raw_extracted_text, 888)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  {copiedIndex === 888 ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedIndex === 888 ? 'Copied' : 'Copy Raw Text'}</span>
                </button>
              </div>
              <pre className="bg-slate-950 text-slate-300 font-mono text-xs p-4 rounded-xl border border-slate-800 overflow-x-auto max-h-[500px] leading-relaxed">
                {diagnosisResult.raw_extracted_text}
              </pre>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
