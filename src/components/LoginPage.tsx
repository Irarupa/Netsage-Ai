import React, { useState } from 'react';
import { UserAccount, UserRole } from '../types';
import { 
  Network, 
  Lock, 
  Mail, 
  User, 
  Briefcase, 
  Building, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  UserCheck, 
  UserPlus, 
  Sparkles,
  AlertCircle,
  X
} from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (user: UserAccount, token: string) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  onClose,
  isModal = false
}) => {
  const [tab, setTab] = useState<'signin' | 'signup' | 'demo'>('signin');
  const [email, setEmail] = useState<string>('priyamvadakumar8@gmail.com');
  const [password, setPassword] = useState<string>('cisco123');
  const [name, setName] = useState<string>('Irarupa');
  const [role, setRole] = useState<UserRole>('Reviewer');
  const [title, setTitle] = useState<string>('Principal Network Architect');
  const [department, setDepartment] = useState<string>('Global Infrastructure & AI Ops');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const demoPersonas: {
    name: string;
    email: string;
    role: UserRole;
    title: string;
    department: string;
    avatar_color: string;
    badge: string;
    description: string;
  }[] = [
    {
      name: 'Priyamvada Kumar',
      email: 'priyamvadakumar8@gmail.com',
      role: 'Reviewer',
      title: 'Principal Network Architect',
      department: 'Global Infrastructure & AI Ops',
      avatar_color: 'bg-indigo-600',
      badge: 'CCIE #49201 & Lead Architect',
      description: 'Reviews and validates AI diagnoses, submits Responsible AI corrections, and approves golden test cases.'
    },
    {
      name: 'Alex Mercer',
      email: 'alex.mercer@cisco-net.io',
      role: 'Reviewer',
      title: 'Senior Escalation Engineer',
      department: 'Tier 3 Technical Escalations',
      avatar_color: 'bg-blue-600',
      badge: 'CCNP Enterprise / Tier 3',
      description: 'Handles complex multi-area OSPF routing anomalies and automated rule validation audits.'
    },
    {
      name: 'Jordan Lee',
      email: 'jordan.lee@datacenter.net',
      role: 'Contributor',
      title: 'Network Deployment Engineer',
      department: 'Enterprise NOC',
      avatar_color: 'bg-emerald-600',
      badge: 'CCNA & Packet Tracer Lead',
      description: 'Authors new network troubleshooting scenarios, inputs CLI logs, and uploads topology captures.'
    }
  ];

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please check credentials.');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name,
          role,
          title,
          department
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDemoUser = async (persona: typeof demoPersonas[0]) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: persona.email, password: 'cisco123' })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Demo login failed.');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to authenticate demo persona.');
    } finally {
      setIsLoading(false);
    }
  };

  const containerClasses = isModal
    ? 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto'
    : 'min-h-[80vh] flex items-center justify-center py-10 px-4';

  return (
    <div className={containerClasses}>
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-xl w-full overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Close Button */}
        {isModal && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors z-10"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        {/* Header Branding */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center">
              <Network className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                NetSage AI Account
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Cloud Persistence
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Sign in to persist your authored cases, AI diagnosis history, and Responsible AI reviews.
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl mt-5 border border-slate-700">
            <button
              onClick={() => { setTab('signin'); setErrorMsg(null); }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                tab === 'signin'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setTab('signup'); setErrorMsg(null); }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                tab === 'signup'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Create Account
            </button>
            <button
              onClick={() => { setTab('demo'); setErrorMsg(null); }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 ${
                tab === 'demo'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-blue-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>1-Click Demo</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          
          {/* Error Banner */}
          {errorMsg && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB 1: SIGN IN */}
          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.com"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <span className="text-[11px] text-slate-400">Default demo: cisco123</span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to Account</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Want to test quickly without typing?</span>
                <button
                  type="button"
                  onClick={() => setTab('demo')}
                  className="font-semibold text-blue-600 hover:text-blue-800"
                >
                  Select Demo Persona &rarr;
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: SIGN UP */}
          {tab === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Maya Lin"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="maya@company.com"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Job Title
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Senior NOC Engineer"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Network Architecture"
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('Reviewer')}
                    className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                      role === 'Reviewer'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className={`h-4 w-4 shrink-0 mt-0.5 ${role === 'Reviewer' ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold">Reviewer</div>
                      <div className={`text-[10px] ${role === 'Reviewer' ? 'text-slate-300' : 'text-slate-500'}`}>
                        Audit AI diagnoses & submit verdicts
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('Contributor')}
                    className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                      role === 'Contributor'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <UserPlus className={`h-4 w-4 shrink-0 mt-0.5 ${role === 'Contributor' ? 'text-blue-400' : 'text-slate-400'}`} />
                    <div>
                      <div className="text-xs font-bold">Contributor</div>
                      <div className={`text-[10px] ${role === 'Contributor' ? 'text-slate-300' : 'text-slate-500'}`}>
                        Author cases & import CSV test data
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Create Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-slate-900 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Register & Create Workspace</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: 1-CLICK DEMO PERSONAS */}
          {tab === 'demo' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Select a pre-configured network engineering persona to explore role-based permissions and test persistence immediately:
              </p>

              <div className="space-y-2.5">
                {demoPersonas.map((p) => (
                  <div
                    key={p.email}
                    onClick={() => handleSelectDemoUser(p)}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-900 bg-white hover:bg-slate-50/80 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`h-9 w-9 rounded-xl ${p.avatar_color} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}>
                        {p.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition-colors">
                            {p.name}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                            {p.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {p.title} &bull; {p.department}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {p.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isLoading}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 group-hover:bg-slate-900 group-hover:text-white text-slate-700 text-xs font-semibold transition-colors shrink-0 flex items-center gap-1 mt-1"
                    >
                      <span>Select</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cloud Persistence Guarantee Note */}
          <div className="mt-5 p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-2.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              All case contributions, Gemini diagnoses, and human audit reviews are permanently saved to your account.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};
