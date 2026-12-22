import React, { useState, useEffect, useCallback } from 'react';
import { 
  NetworkCase, 
  UserRole, 
  DashboardStats, 
  ResponsibleAiLogEntry, 
  ReviewVerdict,
  UserAccount
} from './types';
import { Navbar } from './components/Navbar';
import { CaseList } from './components/CaseList';
import { CaseDetail } from './components/CaseDetail';
import { ResponsibleAiLog } from './components/ResponsibleAiLog';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { NetworkMonitor } from './components/NetworkMonitor';
import { PromptEditor } from './components/PromptEditor';
import { DeliverablesHub } from './components/DeliverablesHub';
import { CreateCaseModal } from './components/CreateCaseModal';
import { ImportCsvModal } from './components/ImportCsvModal';
import { LoginPage } from './components/LoginPage';
import { UserWorkDashboard } from './components/UserWorkDashboard';
import { PktAnalyzer } from './components/PktAnalyzer';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cases' | 'pkt-analyzer' | 'responsible-ai' | 'dashboard' | 'monitor' | 'prompt' | 'deliverables' | 'my-work'>('cases');
  const [userRole, setUserRole] = useState<UserRole>('Reviewer');
  
  // User Authentication State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const stored = localStorage.getItem('netsage_current_user');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
    // Default logged-in engineer profile
    return {
      id: 'usr_priyamvada_01',
      email: 'irarupab@gmail.com',
      name: 'Irarupa',
      role: 'Reviewer',
      title: 'Principal Network Architect',
      department: 'Global Infrastructure & AI Ops',
      saved_cases: ['case_vlan_001', 'case_ospf_001', 'case_acl_001'],
      created_at: new Date().toISOString()
    };
  });

  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  // Data state
  const [cases, setCases] = useState<NetworkCase[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [responsibleAiLogs, setResponsibleAiLogs] = useState<ResponsibleAiLogEntry[]>([]);
  const [selectedCase, setSelectedCase] = useState<NetworkCase | null>(null);

  // Filters & Search
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedOsi, setSelectedOsi] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);

  // Loading flags
  const [isLoadingCases, setIsLoadingCases] = useState<boolean>(true);
  const [isCreatingCase, setIsCreatingCase] = useState<boolean>(false);
  const [isImportingCsv, setIsImportingCsv] = useState<boolean>(false);
  const [isRunningRules, setIsRunningRules] = useState<boolean>(false);
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Sync user changes to localStorage and userRole
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('netsage_current_user', JSON.stringify(currentUser));
      setUserRole(currentUser.role);
    } else {
      localStorage.removeItem('netsage_current_user');
    }
  }, [currentUser]);

  // Fetch all cases
  const fetchCases = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'ALL') params.append('category', selectedCategory);
      if (selectedSeverity !== 'ALL') params.append('severity', selectedSeverity);
      if (selectedOsi !== 'ALL') params.append('osi_layer', selectedOsi);
      if (searchQuery.trim().length > 0) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/cases?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCases(data);
      }
    } catch (err) {
      console.error('Failed to fetch cases:', err);
    } finally {
      setIsLoadingCases(false);
    }
  }, [selectedCategory, selectedSeverity, selectedOsi, searchQuery]);

  // Fetch dashboard stats
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  // Fetch Responsible AI log
  const fetchResponsibleAiLogs = async () => {
    try {
      const res = await fetch('/api/responsible-ai-log');
      if (res.ok) {
        const data = await res.json();
        setResponsibleAiLogs(data.entries || []);
      }
    } catch (err) {
      console.error('Failed to fetch responsible ai logs:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchCases();
    fetchStats();
    fetchResponsibleAiLogs();
  }, [fetchCases]);

  // Refresh single selected case details
  const refreshSelectedCase = async (caseId: string) => {
    try {
      const res = await fetch(`/api/cases/${caseId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedCase(data);
        // Also update in list
        setCases(prev => prev.map(c => c.id === caseId ? data : c));
      }
    } catch (err) {
      console.error('Error refreshing case:', err);
    }
  };

  // Toggle Bookmark / Save case to User profile
  const handleToggleSaveCase = async (caseId: string) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }

    try {
      const res = await fetch(`/api/auth/user/${currentUser.id}/toggle-save/${caseId}`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(prev => prev ? { ...prev, saved_cases: data.saved_cases } : null);
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  // 1. Run Rule Checker
  const handleRunRuleChecker = async (caseId: string) => {
    setIsRunningRules(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/run-rule-checker`, {
        method: 'POST'
      });
      if (res.ok) {
        await refreshSelectedCase(caseId);
        await fetchStats();
      }
    } catch (err) {
      console.error('Failed to run rule checker:', err);
    } finally {
      setIsRunningRules(false);
    }
  };

  // 2. Run AI Diagnosis (Gemini)
  const handleRunAIDiagnosis = async (caseId: string) => {
    setIsDiagnosing(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diagnosed_by_id: currentUser?.id,
          diagnosed_by_name: currentUser?.name
        })
      });
      if (res.ok) {
        await refreshSelectedCase(caseId);
        await fetchStats();
      }
    } catch (err) {
      console.error('Failed to run AI diagnosis:', err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // 3. Submit Human Review
  const handleSubmitReview = async (diagnosisId: string, payload: {
    reviewer_name: string;
    reviewer_id?: string;
    verdict: ReviewVerdict;
    corrected_root_cause?: string;
    correction_explanation?: string;
    case_id: string;
  }) => {
    setIsSubmittingReview(true);
    try {
      const res = await fetch(`/api/diagnoses/${diagnosisId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          reviewer_id: payload.reviewer_id || currentUser?.id,
          reviewer_name: payload.reviewer_name || currentUser?.name || 'Reviewer'
        })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit review');
      }
      await refreshSelectedCase(payload.case_id);
      await fetchStats();
      await fetchResponsibleAiLogs();
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // 4. Create New Case
  const handleCreateCase = async (caseData: Omit<NetworkCase, 'id' | 'created_at'>) => {
    setIsCreatingCase(true);
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...caseData,
          author_id: currentUser?.id,
          author_name: currentUser?.name,
          author_email: currentUser?.email
        })
      });
      if (res.ok) {
        const created = await res.json();
        await fetchCases();
        await fetchStats();
        setSelectedCase(created);
      }
    } finally {
      setIsCreatingCase(false);
    }
  };

  // 5. Bulk CSV Import
  const handleBulkImport = async (importedCases: Omit<NetworkCase, 'id' | 'created_at'>[]) => {
    setIsImportingCsv(true);
    try {
      const res = await fetch('/api/cases/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          cases: importedCases,
          author_id: currentUser?.id,
          author_name: currentUser?.name,
          author_email: currentUser?.email
        })
      });
      if (res.ok) {
        await fetchCases();
        await fetchStats();
      }
    } finally {
      setIsImportingCsv(false);
    }
  };

  // 6. Reset to Seed Data
  const handleResetSeed = async () => {
    if (!window.confirm('Reset database to the initial 36 seed cases and 6 Responsible AI logs?')) {
      return;
    }
    setIsResetting(true);
    try {
      const res = await fetch('/api/reset-seed', { method: 'POST' });
      if (res.ok) {
        await fetchCases();
        await fetchStats();
        await fetchResponsibleAiLogs();
        setSelectedCase(null);
      }
    } finally {
      setIsResetting(false);
    }
  };

  // 7. Simulate Live Incident
  const handleSimulateIncident = async (type: 'vlan_storm' | 'ospf_dead' | 'gateway_down'): Promise<NetworkCase | null> => {
    try {
      const res = await fetch('/api/network-monitor/simulate-incident', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        const data = await res.json();
        await fetchCases();
        await fetchStats();
        return data.case;
      }
    } catch (err) {
      console.error('Incident simulation failed:', err);
    }
    return null;
  };

  // Select case by ID (used by Responsible AI log)
  const handleSelectCaseById = async (caseId: string) => {
    try {
      const res = await fetch(`/api/cases/${caseId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedCase(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginSuccess = (user: UserAccount, token: string) => {
    setCurrentUser(user);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    if (activeTab === 'my-work') {
      setActiveTab('cases');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        setUserRole={setUserRole}
        responsibleAiCount={responsibleAiLogs.length}
        onResetSeed={handleResetSeed}
        isResetting={isResetting}
        currentUser={currentUser}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        {activeTab === 'cases' && (
          <CaseList
            cases={cases}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedSeverity={selectedSeverity}
            setSelectedSeverity={setSelectedSeverity}
            selectedOsi={selectedOsi}
            setSelectedOsi={setSelectedOsi}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectCase={(c) => setSelectedCase(c)}
            onOpenCreateModal={() => setShowCreateModal(true)}
            onOpenImportModal={() => setShowImportModal(true)}
            onOpenPktAnalyzer={() => setActiveTab('pkt-analyzer')}
            onExportCsv={() => window.location.href = '/api/cases/export/csv'}
            currentUser={currentUser}
            onToggleSaveCase={handleToggleSaveCase}
          />
        )}

        {activeTab === 'pkt-analyzer' && (
          <PktAnalyzer
            currentUser={currentUser}
            onSaveAsCaseSuccess={(newCase) => {
              fetchCases();
              fetchStats();
              if (currentUser) {
                // Auto bookmark for the user
                const currentSaved = currentUser.saved_cases || [];
                if (!currentSaved.includes(newCase.id)) {
                  setCurrentUser({
                    ...currentUser,
                    saved_cases: [...currentSaved, newCase.id]
                  });
                }
              }
            }}
            onNavigateToCase={(caseItem) => {
              setSelectedCase(caseItem);
            }}
          />
        )}

        {activeTab === 'responsible-ai' && (
          <ResponsibleAiLog
            entries={responsibleAiLogs}
            onExportCsv={() => window.location.href = '/api/responsible-ai-log/export/csv'}
            onSelectCaseById={handleSelectCaseById}
          />
        )}

        {activeTab === 'dashboard' && (
          <AnalyticsDashboard stats={stats} />
        )}

        {activeTab === 'monitor' && (
          <NetworkMonitor
            onSimulateIncident={handleSimulateIncident}
            onSelectCase={(c) => setSelectedCase(c)}
          />
        )}

        {activeTab === 'prompt' && (
          <PromptEditor />
        )}

        {activeTab === 'deliverables' && (
          <DeliverablesHub />
        )}

        {activeTab === 'my-work' && currentUser && (
          <UserWorkDashboard
            user={currentUser}
            onUpdateUser={(updated) => setCurrentUser(updated)}
            onSelectCase={(c) => {
              setSelectedCase(c);
            }}
            onLogout={handleLogout}
            allCases={cases}
            onToggleSaveCase={handleToggleSaveCase}
          />
        )}
      </main>

      {/* Case Details Modal */}
      {selectedCase && (
        <CaseDetail
          caseItem={selectedCase}
          onClose={() => setSelectedCase(null)}
          userRole={userRole}
          onRunRuleChecker={handleRunRuleChecker}
          onRunAIDiagnosis={handleRunAIDiagnosis}
          onSubmitReview={handleSubmitReview}
          isRunningRules={isRunningRules}
          isDiagnosing={isDiagnosing}
          isSubmittingReview={isSubmittingReview}
          currentUser={currentUser}
        />
      )}

      {/* New Case Creation Modal */}
      {showCreateModal && (
        <CreateCaseModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateCase}
          isCreating={isCreatingCase}
          currentUser={currentUser}
        />
      )}

      {/* Bulk CSV Import Modal */}
      {showImportModal && (
        <ImportCsvModal
          onClose={() => setShowImportModal(false)}
          onImport={handleBulkImport}
          isImporting={isImportingCsv}
        />
      )}

      {/* User Login & Authentication Modal */}
      {showLoginModal && (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onClose={() => setShowLoginModal(false)}
          isModal={true}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">NetSage Systems</span>
            <span className="text-slate-300">|</span>
            <span>Cisco CCNA Diagnostic & Packet Inspection Platform</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
              All Diagnostic Subsystems Operational
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default App;

