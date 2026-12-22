import React, { useState, useEffect } from 'react';
import { UserAccount, UserWorkSummary, NetworkCase, Review, AIDiagnosis } from '../types';
import { 
  User, 
  Briefcase, 
  Building, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Clock, 
  Sparkles, 
  ExternalLink, 
  ShieldCheck, 
  RotateCcw, 
  Bookmark, 
  Edit3, 
  Save, 
  LogOut,
  Layers,
  ChevronRight,
  Filter
} from 'lucide-react';

interface UserWorkDashboardProps {
  user: UserAccount;
  onUpdateUser: (user: UserAccount) => void;
  onSelectCase: (c: NetworkCase) => void;
  onLogout: () => void;
  allCases: NetworkCase[];
  onToggleSaveCase?: (caseId: string) => void;
}

export const UserWorkDashboard: React.FC<UserWorkDashboardProps> = ({
  user,
  onUpdateUser,
  onSelectCase,
  onLogout,
  allCases,
  onToggleSaveCase
}) => {
  const [summary, setSummary] = useState<UserWorkSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeSubTab, setActiveSubTab] = useState<'cases' | 'reviews' | 'diagnoses' | 'saved' | 'profile'>('cases');
  
  // Profile editing state
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [editName, setEditName] = useState<string>(user.name);
  const [editTitle, setEditTitle] = useState<string>(user.title || '');
  const [editDepartment, setEditDepartment] = useState<string>(user.department || '');
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState<boolean>(false);

  const fetchWorkSummary = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/auth/user/${user.id}/my-work`);
      if (res.ok) {
        const data = await res.json();
        setSummary(data);
      }
    } catch (err) {
      console.error('Failed to fetch user work summary:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkSummary();
  }, [user.id]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await fetch(`/api/auth/user/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          title: editTitle,
          department: editDepartment
        })
      });

      if (res.ok) {
        const updated = await res.json();
        onUpdateUser(updated);
        setProfileSaveSuccess(true);
        setIsEditingProfile(false);
        setTimeout(() => setProfileSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const savedCasesList = allCases.filter(c => user.saved_cases && user.saved_cases.includes(c.id));

  const getRoleBadge = () => {
    if (user.role === 'Reviewer') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
          <ShieldCheck className="h-3 w-3 text-emerald-400" />
          Reviewer & CCIE Auditor
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
        <Layers className="h-3 w-3 text-blue-600" />
        Contributor & Case Author
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* User Header Profile Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className={`h-16 w-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl font-bold shadow-sm ring-4 ring-slate-50`}>
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
                {getRoleBadge()}
              </div>
              <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                  {user.title || 'Network Engineer'}
                </span>
                <span className="text-slate-300">&bull;</span>
                <span className="flex items-center gap-1">
                  <Building className="h-3.5 w-3.5 text-slate-400" />
                  {user.department || 'Infrastructure'}
                </span>
                <span className="text-slate-300">&bull;</span>
                <span className="font-mono text-slate-400">{user.email}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <button
              onClick={() => setActiveSubTab('profile')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Edit3 className="h-3.5 w-3.5 text-slate-500" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 transition-colors flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
              <span>Sign Out</span>
            </button>
          </div>

        </div>

        {/* Contribution Metrics Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div 
            onClick={() => setActiveSubTab('cases')}
            className={`p-3 rounded-xl border cursor-pointer transition-all ${
              activeSubTab === 'cases' ? 'border-slate-900 bg-slate-50/80 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50/50'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-500">Authored Cases</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary ? summary.stats.cases_count : 0}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Saved in your repository</div>
          </div>

          <div 
            onClick={() => setActiveSubTab('reviews')}
            className={`p-3 rounded-xl border cursor-pointer transition-all ${
              activeSubTab === 'reviews' ? 'border-slate-900 bg-slate-50/80 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50/50'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-500">Human Reviews</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary ? summary.stats.reviews_count : 0}
            </div>
            <div className="text-[10px] text-emerald-600 font-semibold mt-1">
              {summary && summary.stats.accepted_reviews_count} Accepted &bull; {summary && summary.stats.responsible_edits_count} Responsible AI
            </div>
          </div>

          <div 
            onClick={() => setActiveSubTab('diagnoses')}
            className={`p-3 rounded-xl border cursor-pointer transition-all ${
              activeSubTab === 'diagnoses' ? 'border-slate-900 bg-slate-50/80 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50/50'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-500">AI Diagnoses Run</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {summary ? summary.stats.diagnoses_count : 0}
            </div>
            <div className="text-[10px] text-blue-600 font-semibold mt-1">Gemini 3.7 Flash Runs</div>
          </div>

          <div 
            onClick={() => setActiveSubTab('saved')}
            className={`p-3 rounded-xl border cursor-pointer transition-all ${
              activeSubTab === 'saved' ? 'border-slate-900 bg-slate-50/80 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50/50'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-500">Bookmarked Cases</div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {savedCasesList.length}
            </div>
            <div className="text-[10px] text-amber-600 font-semibold mt-1">Quick Access Pinboard</div>
          </div>
        </div>

      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('cases')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'cases'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>My Authored Cases ({summary ? summary.authored_cases.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'reviews'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>My Human Reviews ({summary ? summary.submitted_reviews.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('diagnoses')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'diagnoses'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>My Diagnoses ({summary ? summary.diagnoses_run.length : 0})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('saved')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'saved'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Bookmarked Cases ({savedCasesList.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profile')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'profile'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <User className="h-3.5 w-3.5" />
          <span>Account Settings</span>
        </button>
      </div>

      {/* SUB TAB 1: AUTHORED CASES */}
      {activeSubTab === 'cases' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Troubleshooting Cases Created by You</h3>
            <span className="text-xs text-slate-500">
              {summary ? summary.authored_cases.length : 0} total cases saved in account
            </span>
          </div>

          {summary && summary.authored_cases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {summary.authored_cases.map(c => (
                <div
                  key={c.id}
                  onClick={() => onSelectCase(c)}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-900 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {c.id}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        c.severity === 'High' ? 'bg-rose-100 text-rose-800' :
                        c.severity === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {c.severity} Severity
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-relaxed">
                      {c.symptom}
                    </h4>

                    <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">
                      {c.expected_fault}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-600">{c.category} &bull; OSI L{c.osi_layer}</span>
                    <span className="flex items-center gap-1 text-blue-600 font-semibold group-hover:underline">
                      Open Case <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-700">No Authored Cases Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                You haven't authored any new cases under this account. Click "+ New Case" in the Cases tab to create one.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUB TAB 2: SUBMITTED REVIEWS */}
      {activeSubTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Your Human Audits & Responsible AI Reviews</h3>
            <span className="text-xs text-slate-500">
              {summary ? summary.submitted_reviews.length : 0} reviews recorded
            </span>
          </div>

          {summary && summary.submitted_reviews.length > 0 ? (
            <div className="space-y-3">
              {summary.submitted_reviews.map(r => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        r.verdict === 'Accepted' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        r.verdict === 'Edited' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                        'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {r.verdict === 'Accepted' && '✓ Accepted'}
                        {r.verdict === 'Edited' && '✎ Edited & Corrected'}
                        {r.verdict === 'Rejected' && '✕ Rejected'}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{r.id}</span>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      {new Date(r.reviewed_at).toLocaleString()}
                    </span>
                  </div>

                  {r.corrected_root_cause && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                      <div className="font-semibold text-slate-700">Your Corrected Root Cause:</div>
                      <p className="text-slate-800 mt-0.5 font-medium">{r.corrected_root_cause}</p>
                      
                      {r.correction_explanation && (
                        <div className="mt-2 text-[11px] text-slate-600 border-t border-slate-200 pt-1.5">
                          <span className="font-semibold">Justification:</span> {r.correction_explanation}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-700">No Human Reviews Submitted</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Open any troubleshooting case, run AI diagnosis, and submit your review verdict as a Reviewer.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUB TAB 3: AI DIAGNOSES */}
      {activeSubTab === 'diagnoses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">AI Diagnoses Generated by You</h3>
            <span className="text-xs text-slate-500">
              {summary ? summary.diagnoses_run.length : 0} runs recorded
            </span>
          </div>

          {summary && summary.diagnoses_run.length > 0 ? (
            <div className="space-y-3">
              {summary.diagnoses_run.map(d => (
                <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      Case: {d.case_id}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(d.created_at).toLocaleString()}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 mt-2">
                    {d.root_cause}
                  </h4>

                  <div className="mt-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200 font-mono">
                    Next command: <span className="text-slate-900 font-bold">{d.next_command}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <Sparkles className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-700">No Diagnoses Run Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Trigger Gemini AI diagnoses in the Case Detail view to populate this diagnostic ledger.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUB TAB 4: BOOKMARKED CASES */}
      {activeSubTab === 'saved' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Bookmarked Cases for Rapid Inspection</h3>
            <span className="text-xs text-slate-500">
              {savedCasesList.length} saved cases
            </span>
          </div>

          {savedCasesList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedCasesList.map(c => (
                <div
                  key={c.id}
                  onClick={() => onSelectCase(c)}
                  className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-900 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {c.id}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        Bookmarked
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-relaxed">
                      {c.symptom}
                    </h4>

                    <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">
                      {c.expected_fault}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-600">{c.category} &bull; OSI L{c.osi_layer}</span>
                    <span className="flex items-center gap-1 text-blue-600 font-semibold group-hover:underline">
                      Open Case <ChevronRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <Bookmark className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-700">No Bookmarked Cases</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Click the bookmark pin on any case card in the Cases list to save it here for fast retrieval.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUB TAB 5: ACCOUNT SETTINGS */}
      {activeSubTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Account & Profile Settings</h3>
          <p className="text-xs text-slate-500 mb-5">
            Update your professional title, department, and display identity across audit logs.
          </p>

          {profileSaveSuccess && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Profile details updated successfully!</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address (Permanent ID)
              </label>
              <input
                type="text"
                disabled
                value={user.email}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 shadow-xs disabled:opacity-50"
              >
                {isSavingProfile ? (
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
