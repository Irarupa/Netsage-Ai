export type NetworkCategory =
  | 'VLAN'
  | 'Gateway'
  | 'DHCP'
  | 'DNS'
  | 'Routing'
  | 'ACL'
  | 'NAT'
  | 'Wireless';

export type SeverityLevel = 'Low' | 'Medium' | 'High';

export type ReviewVerdict = 'Accepted' | 'Edited' | 'Rejected';

export type UserRole = 'Contributor' | 'Reviewer';

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  title?: string;
  department?: string;
  created_at: string;
  avatar_color?: string;
  saved_cases?: string[];
}

export interface UserWorkSummary {
  user: UserAccount;
  authored_cases: NetworkCase[];
  submitted_reviews: Review[];
  diagnoses_run: AIDiagnosis[];
  stats: {
    cases_count: number;
    reviews_count: number;
    diagnoses_count: number;
    accepted_reviews_count: number;
    responsible_edits_count: number;
  };
}

export interface NetworkCase {
  id: string;
  symptom: string;
  topology_note: string;
  show_output: string;
  expected_fault: string;
  osi_layer: number; // 1-7
  concept_tag: string;
  category: NetworkCategory;
  severity: SeverityLevel;
  created_at: string;
  author_id?: string;
  author_name?: string;
  author_email?: string;
  // Computed / relational fields
  rule_checks?: RuleCheckResult[];
  diagnoses?: AIDiagnosis[];
  latest_review_verdict?: ReviewVerdict;
}

export interface RuleCheckResult {
  id: string;
  case_id: string;
  check_name: string;
  status: 'Pass' | 'Fail';
  explanation: string;
  run_at: string;
}

export interface AIDiagnosis {
  id: string;
  case_id: string;
  root_cause: string;
  osi_layer: number | string;
  confidence: 'Low' | 'Medium' | 'High';
  evidence: string;
  next_command: string;
  fix_steps: string[];
  raw_response: string;
  created_at: string;
  diagnosed_by_id?: string;
  diagnosed_by_name?: string;
  reviews?: Review[];
  latest_review?: Review;
}

export interface Review {
  id: string;
  diagnosis_id: string;
  case_id?: string;
  reviewer_name: string;
  reviewer_id?: string;
  verdict: ReviewVerdict;
  corrected_root_cause: string | null;
  correction_explanation: string | null;
  reviewed_at: string;
}

export interface ResponsibleAiLogEntry {
  id: string;
  case_id: string;
  case_symptom: string;
  case_category: NetworkCategory;
  case_expected_fault: string;
  diagnosis_id: string;
  ai_root_cause: string;
  ai_evidence: string;
  ai_confidence: 'Low' | 'Medium' | 'High';
  ai_osi_layer: number | string;
  reviewer_name: string;
  verdict: 'Edited' | 'Rejected';
  corrected_root_cause: string;
  correction_explanation: string;
  reviewed_at: string;
}

export interface DashboardStats {
  total_cases: number;
  diagnosed_cases_count: number;
  category_counts: Record<NetworkCategory, number>;
  severity_counts: Record<SeverityLevel, number>;
  osi_layer_counts: Record<number, number>;
  total_diagnoses: number;
  total_reviews: number;
  rule_check_summary: {
    total_checks: number;
    total_passes: number;
    total_fails: number;
    pass_rate_pct: number;
  };
  agreement_rate: {
    total_reviewed: number;
    accepted_count: number;
    edited_count: number;
    rejected_count: number;
    accepted_pct: number;
    edited_pct: number;
    rejected_pct: number;
  };
  category_coverage: {
    category: NetworkCategory;
    count: number;
    target: number;
    met: boolean;
  }[];
  responsible_ai_count: number;
}

export interface NetworkAlert {
  id: string;
  timestamp: string;
  device_name: string;
  interface_name?: string;
  severity: 'Critical' | 'Warning' | 'Info';
  message: string;
  category: NetworkCategory;
  simulated_case?: Partial<NetworkCase>;
}

export interface PktDeviceInterface {
  name: string;
  ip_address?: string;
  subnet_mask?: string;
  status: 'up' | 'down' | 'admin_down';
  vlan?: string;
  mode?: 'access' | 'trunk' | 'routed';
}

export interface PktDevice {
  id: string;
  name: string;
  type: 'Router' | 'Switch' | 'PC' | 'Server' | 'WirelessRouter' | 'Firewall';
  model?: string;
  interfaces: PktDeviceInterface[];
  running_config_snippet?: string;
  status?: 'Healthy' | 'Misconfigured' | 'Warning';
  detected_issues_count?: number;
}

export interface PktLink {
  id: string;
  source_device: string;
  source_port: string;
  target_device: string;
  target_port: string;
  link_type?: 'copper' | 'fiber' | 'serial' | 'wireless';
  status?: 'up' | 'down';
}

export interface PktExtractedTopology {
  devices: PktDevice[];
  links: PktLink[];
  vlans: { id: number; name: string }[];
  routing_protocols: string[];
  summary: string;
  total_devices: number;
}

export interface PktDetectedFault {
  id: string;
  device_name: string;
  interface_name?: string;
  title: string;
  category: NetworkCategory;
  osi_layer: number;
  severity: SeverityLevel;
  problem_description: string;
  faulty_config_lines: string[];
  recommended_fix_commands: string[];
  explanation: string;
  impact: string;
  verification_command: string;
}

export interface PktDeviceRemediation {
  device_name: string;
  original_config_snippet: string;
  corrected_config_snippet: string;
  cli_commands_script: string;
}

export interface PktDiagnosisResult {
  file_name: string;
  file_size_bytes: number;
  topology: PktExtractedTopology;
  raw_extracted_text: string;
  health_score: number; // 0-100
  summary: string;
  detected_faults: PktDetectedFault[];
  remediation_steps: string[];
  device_remediations: PktDeviceRemediation[];
  verification_commands: string[];
  created_case_id?: string;
  analyzed_at: string;
}

