import fs from 'fs';
import path from 'path';
import { 
  NetworkCase, 
  RuleCheckResult, 
  AIDiagnosis, 
  Review, 
  ResponsibleAiLogEntry, 
  DashboardStats, 
  NetworkCategory, 
  SeverityLevel,
  UserAccount,
  UserWorkSummary
} from '../src/types.js';
import { SEED_CASES, SEED_DIAGNOSES, SEED_REVIEWS } from './seedData.js';
import { runAllRuleChecks } from './ruleChecker.js';

interface DatabaseSchema {
  users: UserAccount[];
  user_passwords?: Record<string, string>;
  cases: NetworkCase[];
  rule_checks: RuleCheckResult[];
  diagnoses: AIDiagnosis[];
  reviews: Review[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'netsage_db.json');

const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr_Ira',
    email: 'irarupab@gmail.com',
    name: 'Irarupa',
    role: 'Reviewer',
    title: 'Principal Network Architect',
    department: 'Global Infrastructure & AI Ops',
    created_at: '2026-08-01T08:00:00.000Z',
    avatar_color: 'indigo',
    saved_cases: ['case_vlan_01', 'case_route_01', 'case_gw_01']
  },
  {
    id: 'usr_alex',
    email: 'alex.mercer@cisco-net.io',
    name: 'Alex Mercer',
    role: 'Reviewer',
    title: 'Senior Escalation Engineer',
    department: 'Tier 3 Technical Escalations',
    created_at: '2026-08-05T10:00:00.000Z',
    avatar_color: 'blue',
    saved_cases: ['case_vlan_02']
  },
  {
    id: 'usr_jordan',
    email: 'jordan.lee@datacenter.net',
    name: 'Jordan Lee',
    role: 'Contributor',
    title: 'Network Deployment Engineer',
    department: 'Enterprise NOC',
    created_at: '2026-08-10T12:00:00.000Z',
    avatar_color: 'emerald',
    saved_cases: []
  }
];

class DatabaseService {
  private db: DatabaseSchema = {
    users: [],
    user_passwords: {},
    cases: [],
    rule_checks: [],
    diagnoses: [],
    reviews: []
  };

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.db = JSON.parse(raw);
        if (!this.db.users || this.db.users.length === 0) {
          this.db.users = JSON.parse(JSON.stringify(INITIAL_USERS));
          this.db.user_passwords = {
            'priyamvadakumar8@gmail.com': 'cisco123',
            'alex.mercer@cisco-net.io': 'cisco123',
            'jordan.lee@datacenter.net': 'cisco123'
          };
          this.persist();
        }
        // If empty or corrupted, reseed
        if (!this.db.cases || this.db.cases.length === 0) {
          this.reseed();
        }
      } catch (err) {
        console.error('Failed to read db file, initializing with seed data', err);
        this.reseed();
      }
    } else {
      this.reseed();
    }
  }

  public reseed() {
    // Generate initial rule checks for all seed cases
    const initialRuleChecks: RuleCheckResult[] = [];
    for (const c of SEED_CASES) {
      const checks = runAllRuleChecks(c);
      initialRuleChecks.push(...checks);
    }

    this.db = {
      users: JSON.parse(JSON.stringify(INITIAL_USERS)),
      user_passwords: {
        'priyamvadakumar8@gmail.com': 'cisco123',
        'alex.mercer@cisco-net.io': 'cisco123',
        'jordan.lee@datacenter.net': 'cisco123'
      },
      cases: JSON.parse(JSON.stringify(SEED_CASES)),
      rule_checks: initialRuleChecks,
      diagnoses: JSON.parse(JSON.stringify(SEED_DIAGNOSES)),
      reviews: JSON.parse(JSON.stringify(SEED_REVIEWS))
    };
    this.persist();
  }

  private persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting database:', err);
    }
  }

  // ==================== USER AUTH & ACCOUNT METHODS ====================

  public getAllUsers(): UserAccount[] {
    return this.db.users || [];
  }

  public getUserById(id: string): UserAccount | null {
    return (this.db.users || []).find(u => u.id === id) || null;
  }

  public getUserByEmail(email: string): UserAccount | null {
    return (this.db.users || []).find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  public registerUser(data: {
    email: string;
    password?: string;
    name: string;
    role?: 'Contributor' | 'Reviewer';
    title?: string;
    department?: string;
  }): { user: UserAccount; token: string } {
    const existing = this.getUserByEmail(data.email);
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser: UserAccount = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
      role: data.role || 'Reviewer',
      title: data.title?.trim() || 'Network Engineer',
      department: data.department?.trim() || 'IT Infrastructure',
      created_at: new Date().toISOString(),
      avatar_color: ['indigo', 'blue', 'emerald', 'violet', 'amber', 'rose'][Math.floor(Math.random() * 6)],
      saved_cases: []
    };

    if (!this.db.users) this.db.users = [];
    if (!this.db.user_passwords) this.db.user_passwords = {};

    this.db.users.push(newUser);
    this.db.user_passwords[newUser.email] = data.password || 'cisco123';
    this.persist();

    const token = `token_${newUser.id}_${Date.now()}`;
    return { user: newUser, token };
  }

  public loginUser(email: string, password?: string): { user: UserAccount; token: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.getUserByEmail(normalizedEmail);

    if (!user) {
      // Auto-create if first login with valid email for smooth onboarding
      return this.registerUser({
        email: normalizedEmail,
        password: password || 'cisco123',
        name: normalizedEmail.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        role: 'Reviewer',
        title: 'Network Troubleshooting Specialist'
      });
    }

    if (password && this.db.user_passwords && this.db.user_passwords[normalizedEmail]) {
      if (this.db.user_passwords[normalizedEmail] !== password) {
        throw new Error('Invalid credentials. Please verify your password.');
      }
    }

    const token = `token_${user.id}_${Date.now()}`;
    return { user, token };
  }

  public updateUserProfile(userId: string, updates: Partial<UserAccount>): UserAccount {
    const idx = (this.db.users || []).findIndex(u => u.id === userId);
    if (idx === -1) {
      throw new Error('User not found');
    }

    const existing = this.db.users[idx];
    const updated: UserAccount = {
      ...existing,
      name: updates.name ? updates.name.trim() : existing.name,
      role: updates.role || existing.role,
      title: updates.title !== undefined ? updates.title.trim() : existing.title,
      department: updates.department !== undefined ? updates.department.trim() : existing.department,
      avatar_color: updates.avatar_color || existing.avatar_color
    };

    this.db.users[idx] = updated;
    this.persist();
    return updated;
  }

  public toggleSaveCase(userId: string, caseId: string): string[] {
    const idx = (this.db.users || []).findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found');

    const user = this.db.users[idx];
    const saved = new Set(user.saved_cases || []);
    if (saved.has(caseId)) {
      saved.delete(caseId);
    } else {
      saved.add(caseId);
    }

    user.saved_cases = Array.from(saved);
    this.db.users[idx] = user;
    this.persist();
    return user.saved_cases;
  }

  public getUserWorkSummary(userId: string): UserWorkSummary {
    const user = this.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const allCases = this.getAllCases();
    const authoredCases = allCases.filter(c => c.author_id === userId || (c.author_email && c.author_email.toLowerCase() === user.email.toLowerCase()));
    
    const userReviews = (this.db.reviews || []).filter(r => r.reviewer_id === userId || r.reviewer_name === user.name);
    const userDiagnoses = (this.db.diagnoses || []).filter(d => d.diagnosed_by_id === userId || d.diagnosed_by_name === user.name);

    const acceptedCount = userReviews.filter(r => r.verdict === 'Accepted').length;
    const respEditsCount = userReviews.filter(r => r.verdict === 'Edited' || r.verdict === 'Rejected').length;

    return {
      user,
      authored_cases: authoredCases,
      submitted_reviews: userReviews,
      diagnoses_run: userDiagnoses,
      stats: {
        cases_count: authoredCases.length,
        reviews_count: userReviews.length,
        diagnoses_count: userDiagnoses.length,
        accepted_reviews_count: acceptedCount,
        responsible_edits_count: respEditsCount
      }
    };
  }

  public getAllCases(): NetworkCase[] {
    return this.db.cases.map(c => {
      const checks = this.db.rule_checks.filter(rc => rc.case_id === c.id);
      const diags = this.db.diagnoses.filter(d => d.case_id === c.id);
      const caseReviews = this.db.reviews.filter(r => r.case_id === c.id || diags.some(d => d.id === r.diagnosis_id));
      const latestReview = caseReviews.sort((a, b) => new Date(b.reviewed_at).getTime() - new Date(a.reviewed_at).getTime())[0];

      return {
        ...c,
        rule_checks: checks,
        diagnoses: diags.map(d => ({
          ...d,
          latest_review: this.db.reviews.find(r => r.diagnosis_id === d.id)
        })),
        latest_review_verdict: latestReview ? latestReview.verdict : undefined
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public getCaseById(id: string): NetworkCase | null {
    const c = this.db.cases.find(item => item.id === id);
    if (!c) return null;

    const checks = this.db.rule_checks.filter(rc => rc.case_id === c.id);
    const diags = this.db.diagnoses.filter(d => d.case_id === c.id);
    const caseReviews = this.db.reviews.filter(r => r.case_id === c.id || diags.some(d => d.id === r.diagnosis_id));
    const latestReview = caseReviews.sort((a, b) => new Date(b.reviewed_at).getTime() - new Date(a.reviewed_at).getTime())[0];

    return {
      ...c,
      rule_checks: checks,
      diagnoses: diags.map(d => ({
        ...d,
        latest_review: this.db.reviews.find(r => r.diagnosis_id === d.id)
      })),
      latest_review_verdict: latestReview ? latestReview.verdict : undefined
    };
  }

  public createCase(caseData: Omit<NetworkCase, 'id' | 'created_at'>): NetworkCase {
    const newCase: NetworkCase = {
      ...caseData,
      id: `case_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      created_at: new Date().toISOString()
    };
    this.db.cases.unshift(newCase);
    
    // Automatically run initial rule checks on new case
    const checks = runAllRuleChecks(newCase);
    this.db.rule_checks.push(...checks);

    this.persist();
    return this.getCaseById(newCase.id)!;
  }

  public bulkImportCases(cases: Omit<NetworkCase, 'id' | 'created_at'>[]): { count: number; imported: NetworkCase[] } {
    const imported: NetworkCase[] = [];
    for (const item of cases) {
      const newCase: NetworkCase = {
        ...item,
        id: `case_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        created_at: new Date().toISOString()
      };
      this.db.cases.unshift(newCase);
      const checks = runAllRuleChecks(newCase);
      this.db.rule_checks.push(...checks);
      imported.push(newCase);
    }
    this.persist();
    return { count: imported.length, imported };
  }

  public saveRuleCheckResults(results: RuleCheckResult[]) {
    // Remove existing rule checks for these check_name/case_id pairs or append
    for (const res of results) {
      const existingIdx = this.db.rule_checks.findIndex(r => r.case_id === res.case_id && r.check_name === res.check_name);
      if (existingIdx >= 0) {
        this.db.rule_checks[existingIdx] = res;
      } else {
        this.db.rule_checks.push(res);
      }
    }
    this.persist();
  }

  public saveAIDiagnosis(diagnosis: AIDiagnosis): AIDiagnosis {
    this.db.diagnoses.unshift(diagnosis);
    this.persist();
    return diagnosis;
  }

  public getDiagnosesByCaseId(caseId: string): AIDiagnosis[] {
    return this.db.diagnoses
      .filter(d => d.case_id === caseId)
      .map(d => ({
        ...d,
        latest_review: this.db.reviews.find(r => r.diagnosis_id === d.id)
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public saveReview(review: Review): Review {
    // Validate that if Edited or Rejected, corrected_root_cause and explanation are provided
    if ((review.verdict === 'Edited' || review.verdict === 'Rejected') && (!review.corrected_root_cause || !review.correction_explanation)) {
      throw new Error('corrected_root_cause and correction_explanation are strictly required for Edited and Rejected verdicts.');
    }

    const existingIdx = this.db.reviews.findIndex(r => r.diagnosis_id === review.diagnosis_id);
    if (existingIdx >= 0) {
      this.db.reviews[existingIdx] = review;
    } else {
      this.db.reviews.unshift(review);
    }
    this.persist();
    return review;
  }

  public getResponsibleAiLog(): ResponsibleAiLogEntry[] {
    const logs: ResponsibleAiLogEntry[] = [];
    
    for (const r of this.db.reviews) {
      if (r.verdict === 'Edited' || r.verdict === 'Rejected') {
        const diag = this.db.diagnoses.find(d => d.id === r.diagnosis_id);
        const c = diag ? this.db.cases.find(item => item.id === diag.case_id) : (r.case_id ? this.db.cases.find(item => item.id === r.case_id) : null);

        logs.push({
          id: r.id,
          case_id: c ? c.id : 'unknown',
          case_symptom: c ? c.symptom : 'N/A',
          case_category: c ? c.category : 'Routing',
          case_expected_fault: c ? c.expected_fault : 'N/A',
          diagnosis_id: r.diagnosis_id,
          ai_root_cause: diag ? diag.root_cause : 'N/A',
          ai_evidence: diag ? diag.evidence : 'N/A',
          ai_confidence: diag ? diag.confidence : 'Medium',
          ai_osi_layer: diag ? diag.osi_layer : 3,
          reviewer_name: r.reviewer_name,
          verdict: r.verdict,
          corrected_root_cause: r.corrected_root_cause || '',
          correction_explanation: r.correction_explanation || '',
          reviewed_at: r.reviewed_at
        });
      }
    }

    return logs.sort((a, b) => new Date(b.reviewed_at).getTime() - new Date(a.reviewed_at).getTime());
  }

  public getDashboardStats(): DashboardStats {
    const allCases = this.db.cases;
    const categories: NetworkCategory[] = ['VLAN', 'Gateway', 'DHCP', 'DNS', 'Routing', 'ACL', 'NAT', 'Wireless'];
    const categoryCounts: Record<NetworkCategory, number> = {
      VLAN: 0, Gateway: 0, DHCP: 0, DNS: 0, Routing: 0, ACL: 0, NAT: 0, Wireless: 0
    };
    const severityCounts: Record<SeverityLevel, number> = { Low: 0, Medium: 0, High: 0 };
    const osiCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };

    for (const c of allCases) {
      if (categoryCounts[c.category] !== undefined) {
        categoryCounts[c.category]++;
      }
      if (severityCounts[c.severity] !== undefined) {
        severityCounts[c.severity]++;
      }
      if (osiCounts[c.osi_layer] !== undefined) {
        osiCounts[c.osi_layer]++;
      }
    }

    const reviews = this.db.reviews;
    let accepted = 0;
    let edited = 0;
    let rejected = 0;

    for (const r of reviews) {
      if (r.verdict === 'Accepted') accepted++;
      else if (r.verdict === 'Edited') edited++;
      else if (r.verdict === 'Rejected') rejected++;
    }

    const totalReviews = reviews.length;
    const acceptedPct = totalReviews > 0 ? Math.round((accepted / totalReviews) * 100) : 0;
    const editedPct = totalReviews > 0 ? Math.round((edited / totalReviews) * 100) : 0;
    const rejectedPct = totalReviews > 0 ? Math.round((rejected / totalReviews) * 100) : 0;

    const categoryCoverage = categories.map(cat => ({
      category: cat,
      count: categoryCounts[cat] || 0,
      target: 4, // 4+ cases per category guarantees 32+ total
      met: (categoryCounts[cat] || 0) >= 3
    }));

    const respLogCount = reviews.filter(r => r.verdict === 'Edited' || r.verdict === 'Rejected').length;

    const ruleChecks = this.db.rule_checks || [];
    const totalChecks = ruleChecks.length;
    const totalPasses = ruleChecks.filter(r => r.status === 'Pass').length;
    const totalFails = ruleChecks.filter(r => r.status === 'Fail').length;
    const passRatePct = totalChecks > 0 ? Math.round((totalPasses / totalChecks) * 100) : 100;

    const diagnosedCaseIds = new Set((this.db.diagnoses || []).map(d => d.case_id));

    return {
      total_cases: allCases.length,
      diagnosed_cases_count: diagnosedCaseIds.size,
      category_counts: categoryCounts,
      severity_counts: severityCounts,
      osi_layer_counts: osiCounts,
      total_diagnoses: this.db.diagnoses.length,
      total_reviews: totalReviews,
      rule_check_summary: {
        total_checks: totalChecks,
        total_passes: totalPasses,
        total_fails: totalFails,
        pass_rate_pct: passRatePct
      },
      agreement_rate: {
        total_reviewed: totalReviews,
        accepted_count: accepted,
        edited_count: edited,
        rejected_count: rejected,
        accepted_pct: acceptedPct,
        edited_pct: editedPct,
        rejected_pct: rejectedPct
      },
      category_coverage: categoryCoverage,
      responsible_ai_count: respLogCount
    };
  }
}

export const dbService = new DatabaseService();
