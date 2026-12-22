import React, { useState } from 'react';
import { NetworkCase, NetworkCategory, SeverityLevel } from '../types';
import { X, Plus, AlertCircle } from 'lucide-react';

interface CreateCaseModalProps {
  onClose: () => void;
  onCreate: (caseData: Omit<NetworkCase, 'id' | 'created_at'>) => Promise<void>;
  isCreating: boolean;
  currentUser?: { id: string; name: string; email: string } | null;
}

export const CreateCaseModal: React.FC<CreateCaseModalProps> = ({
  onClose,
  onCreate,
  isCreating,
  currentUser
}) => {
  const [symptom, setSymptom] = useState('');
  const [topologyNote, setTopologyNote] = useState('');
  const [showOutput, setShowOutput] = useState('');
  const [expectedFault, setExpectedFault] = useState('');
  const [osiLayer, setOsiLayer] = useState<number>(3);
  const [category, setCategory] = useState<NetworkCategory>('Routing');
  const [severity, setSeverity] = useState<SeverityLevel>('Medium');
  const [conceptTag, setConceptTag] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptom.trim() || !showOutput.trim() || !expectedFault.trim()) {
      setError('Please fill in all required fields: Symptom, Show Output, and Expected Fault.');
      return;
    }

    try {
      setError(null);
      await onCreate({
        symptom: symptom.trim(),
        topology_note: topologyNote.trim(),
        show_output: showOutput.trim(),
        expected_fault: expectedFault.trim(),
        osi_layer: Number(osiLayer) || 3,
        category,
        severity,
        concept_tag: conceptTag.trim() || `${category.toLowerCase()}-troubleshooting`,
        author_id: currentUser?.id,
        author_name: currentUser?.name,
        author_email: currentUser?.email
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create case');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden my-auto text-slate-900">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Plus className="h-4 w-4 text-slate-700" />
            <span>Create New Cisco Troubleshooting Case</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NetworkCategory)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
              >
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

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Severity *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                OSI Layer *
              </label>
              <select
                value={osiLayer}
                onChange={(e) => setOsiLayer(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
              >
                <option value={1}>Layer 1 (Physical)</option>
                <option value={2}>Layer 2 (Data Link)</option>
                <option value={3}>Layer 3 (Network)</option>
                <option value={4}>Layer 4 (Transport)</option>
                <option value={7}>Layer 7 (Application)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Reported Symptom *
            </label>
            <input
              type="text"
              required
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              placeholder="e.g. Sales PC unable to reach ERP server at 10.20.1.50 after VLAN migration"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Topology Note / Context
            </label>
            <input
              type="text"
              value={topologyNote}
              onChange={(e) => setTopologyNote(e.target.value)}
              placeholder="e.g. Host (VLAN 10) -> SW-Access (Gi0/1) -> SW-Core (Gi0/24) -> Router"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Cisco CLI Show Command Output *
            </label>
            <textarea
              required
              rows={5}
              value={showOutput}
              onChange={(e) => setShowOutput(e.target.value)}
              placeholder="Paste Cisco 'show ip route', 'show interfaces', 'show running-config', etc..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Expected Ground Truth Fault *
            </label>
            <input
              type="text"
              required
              value={expectedFault}
              onChange={(e) => setExpectedFault(e.target.value)}
              placeholder="e.g. Switchport access vlan 20 configured instead of VLAN 10 on port Gi0/1"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Concept Tag
            </label>
            <input
              type="text"
              value={conceptTag}
              onChange={(e) => setConceptTag(e.target.value)}
              placeholder="e.g. vlan-access-mismatch"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-400"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isCreating ? 'Creating Case...' : 'Create Case'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
