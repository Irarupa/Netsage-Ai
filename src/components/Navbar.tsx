import React, { useState } from 'react';
import { UserRole, UserAccount } from '../types';
import { 
  Network, 
  ShieldCheck, 
  BarChart3, 
  Activity, 
  FileCode2, 
  FolderDown, 
  UserCheck, 
  UserPlus, 
  RotateCcw,
  User,
  LogIn,
  LogOut,
  ChevronDown,
  Sparkles,
  BookOpen,
  FileCode
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'cases' | 'pkt-analyzer' | 'responsible-ai' | 'dashboard' | 'monitor' | 'prompt' | 'deliverables' | 'my-work';
  setActiveTab: (tab: 'cases' | 'pkt-analyzer' | 'responsible-ai' | 'dashboard' | 'monitor' | 'prompt' | 'deliverables' | 'my-work') => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  responsibleAiCount: number;
  onResetSeed: () => void;
  isResetting: boolean;
  currentUser: UserAccount | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  responsibleAiCount,
  onResetSeed,
  isResetting,
  currentUser,
  onOpenLogin,
  onLogout
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none" 
            onClick={() => setActiveTab('cases')}
          >
            <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Network className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-slate-900 tracking-tight">NetSage AI</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  CCNA v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Cisco Network Troubleshooting & Diagnosis
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg border border-slate-200">
            <button
              id="nav-tab-cases"
              onClick={() => setActiveTab('cases')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'cases'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Cases</span>
            </button>

            <button
              id="nav-tab-pkt-analyzer"
              onClick={() => setActiveTab('pkt-analyzer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors relative ${
                activeTab === 'pkt-analyzer'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <FileCode className="h-3.5 w-3.5 text-blue-600" />
              <span>Packet Tracer (.PKT)</span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800">
                New
              </span>
            </button>

            <button
              id="nav-tab-responsible-ai"
              onClick={() => setActiveTab('responsible-ai')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors relative ${
                activeTab === 'responsible-ai'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Responsible AI Log</span>
              {responsibleAiCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  activeTab === 'responsible-ai'
                    ? 'bg-slate-900 text-white'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  {responsibleAiCount}
                </span>
              )}
            </button>

            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              id="nav-tab-monitor"
              onClick={() => setActiveTab('monitor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'monitor'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              <span>Live Monitor</span>
            </button>

            <button
              id="nav-tab-prompt"
              onClick={() => setActiveTab('prompt')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'prompt'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Prompt</span>
            </button>

            <button
              id="nav-tab-deliverables"
              onClick={() => setActiveTab('deliverables')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === 'deliverables'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <FolderDown className="h-3.5 w-3.5" />
              <span>Deliverables</span>
            </button>

            {currentUser && (
              <button
                id="nav-tab-my-work"
                onClick={() => setActiveTab('my-work')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'my-work'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                <span>My Saved Work</span>
              </button>
            )}
          </nav>

          {/* Right Actions: User Account & Role Switcher */}
          <div className="flex items-center gap-2.5">
            
            {/* Quick Seed Reset Button */}
            <button
              id="btn-reset-seed"
              onClick={onResetSeed}
              disabled={isResetting}
              title="Reset initial 36 seed cases and audit logs"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
            >
              <RotateCcw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            {/* Role Switcher */}
            <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                id="role-contributor-btn"
                onClick={() => setUserRole('Contributor')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  userRole === 'Contributor'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5 text-slate-500" />
                <span>Contributor</span>
              </button>

              <button
                id="role-reviewer-btn"
                onClick={() => setUserRole('Reviewer')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  userRole === 'Reviewer'
                    ? 'bg-slate-900 text-white shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Reviewer</span>
              </button>
            </div>

            {/* User Account Button & Dropdown */}
            {currentUser ? (
              <div className="relative">
                <button
                  id="user-account-menu-btn"
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
                >
                  <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {currentUser.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {currentUser.name}
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      {currentUser.role}
                    </div>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-2.5 border-b border-slate-100 mb-1">
                      <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</div>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {currentUser.role}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          {currentUser.title || 'Engineer'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('my-work');
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                      <span>My Saved Work & Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        onOpenLogin();
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Switch Account / Persona</span>
                    </button>

                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button
                        onClick={() => {
                          onLogout();
                          setShowUserDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5 text-rose-500" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="btn-nav-signin"
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
              >
                <LogIn className="h-3.5 w-3.5 text-blue-400" />
                <span>Sign In / Log In</span>
              </button>
            )}

          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="md:hidden flex items-center justify-between py-2 border-t border-slate-200 overflow-x-auto gap-2">
          <button
            onClick={() => setActiveTab('cases')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'cases' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Cases
          </button>
          <button
            onClick={() => setActiveTab('pkt-analyzer')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'pkt-analyzer' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            PKT Analyzer
          </button>
          <button
            onClick={() => setActiveTab('responsible-ai')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'responsible-ai' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Responsible AI ({responsibleAiCount})
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('monitor')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'monitor' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Live Monitor
          </button>
          <button
            onClick={() => setActiveTab('prompt')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'prompt' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Prompt
          </button>
          <button
            onClick={() => setActiveTab('deliverables')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
              activeTab === 'deliverables' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            Deliverables
          </button>
          {currentUser && (
            <button
              onClick={() => setActiveTab('my-work')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                activeTab === 'my-work' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              My Work
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

