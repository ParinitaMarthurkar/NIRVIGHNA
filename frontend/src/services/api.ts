import type { BackendHealth, LanguageCode, RiskLevel } from "@/types/nirvighna";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  status: number;
  errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let msg = `Request failed (${response.status})`;
    let code: string | undefined;
    try {
      const errBody = (await response.json()) as {
        detail?: { message?: string; error_code?: string } | string;
      };
      if (typeof errBody.detail === "string") {
        msg = errBody.detail;
      } else if (errBody.detail) {
        msg = errBody.detail.message ?? msg;
        code = errBody.detail.error_code;
      }
    } catch {
      // ignore json parse error
    }
    throw new ApiError(msg, response.status, code);
  }
  return (await response.json()) as T;
}

export async function checkBackendHealth(signal?: AbortSignal): Promise<BackendHealth> {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
    cache: "no-store",
  });
  return handleResponse<BackendHealth>(response);
}

export interface LocalizedIndicator {
  code: string;
  severity: "info" | "suspicious" | "high";
  title: string;
  explanation: string;
  evidence_ref?: string | null;
}

export interface UrlAnalysisResponse {
  submitted_url: string;
  normalized_url: string;
  scheme: string;
  hostname: string;
  domain_parts: string[];
  subdomain_count: number;
  is_https: boolean;
  is_ip_host: boolean;
  is_shortener: boolean;
  risk_level: RiskLevel;
  indicators: LocalizedIndicator[];
  threat_intel_checks: {
    provider: string;
    status: "completed" | "unavailable" | "failed" | "no_match";
    summary: string;
    details?: string | null;
  }[];
  tls_checked: boolean;
  tls_issuer?: string | null;
  disclaimer: string;
  output_language: LanguageCode;
}

export async function analyzeUrlApi(
  url: string,
  language: LanguageCode,
  caseId?: string
): Promise<UrlAnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/urls/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, language, case_id: caseId || null }),
  });
  return handleResponse<UrlAnalysisResponse>(response);
}

export interface MessageAnalysisResponse {
  channel: string;
  original_message: string;
  output_language: LanguageCode;
  entities: {
    urls: string[];
    upi_ids: string[];
    phone_numbers: string[];
  };
  deterministic_indicators: LocalizedIndicator[];
  gemini_status: "completed" | "unavailable" | "failed";
  gemini_notice?: string | null;
  ai_assessment?: {
    claimed_identity: string;
    requested_action: string;
    requested_payment_or_info: string;
    scam_category: string;
    manipulation_tactics: string[];
    verifiable_claims: string[];
    unverified_claims: string[];
    contextual_explanation: string;
    recommended_actions: string[];
    risk_assessment: RiskLevel;
  } | null;
  risk_level: RiskLevel;
}

export async function analyzeMessageApi(
  messageText: string,
  channel: string,
  language: LanguageCode,
  caseId?: string
): Promise<MessageAnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/messages/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message_text: messageText,
      channel,
      language,
      case_id: caseId || null,
    }),
  });
  return handleResponse<MessageAnalysisResponse>(response);
}

export interface PaymentAnalysisResponse {
  extracted_upi_ids: string[];
  qr_decoded_payload?: string | null;
  upi_payload?: {
    raw_uri?: string | null;
    payee_vpa?: string | null;
    payee_name?: string | null;
    amount?: string | null;
    transaction_note?: string | null;
  } | null;
  sensitive_credential_warning?: string | null;
  indicators: LocalizedIndicator[];
  gemini_status: "completed" | "unavailable" | "failed";
  gemini_notice?: string | null;
  ai_assessment?: {
    contextual_explanation: string;
    impersonation_indicators: string[];
    recommended_actions: string[];
    risk_assessment: RiskLevel;
  } | null;
  risk_level: RiskLevel;
  output_language: LanguageCode;
}

export async function analyzePaymentApi(params: {
  upiId: string;
  instructions: string;
  imageFile: File | null;
  language: LanguageCode;
  caseId?: string;
}): Promise<PaymentAnalysisResponse> {
  const form = new FormData();
  form.append("upi_id", params.upiId);
  form.append("instructions", params.instructions);
  form.append("language", params.language);
  if (params.caseId) form.append("case_id", params.caseId);
  if (params.imageFile) form.append("image", params.imageFile);

  const response = await fetch(`${API_BASE_URL}/api/v1/payments/analyze`, {
    method: "POST",
    body: form,
  });
  return handleResponse<PaymentAnalysisResponse>(response);
}

export interface AudioAnalysisResponse {
  filename: string;
  file_size_bytes: number;
  validated: boolean;
  model_configured: boolean;
  status: "model_unavailable";
  message: string;
  limitations: string;
  output_language: LanguageCode;
}

export async function analyzeAudioApi(
  audioFile: File,
  language: LanguageCode
): Promise<AudioAnalysisResponse> {
  const form = new FormData();
  form.append("language", language);
  form.append("audio", audioFile);

  const response = await fetch(`${API_BASE_URL}/api/v1/audio/analyze`, {
    method: "POST",
    body: form,
  });
  return handleResponse<AudioAnalysisResponse>(response);
}

export interface IdentityVerificationResponse {
  organisation_name: string;
  classification: "verified" | "inconsistent" | "suspicious" | "unable_to_verify";
  official_match_name?: string | null;
  official_domains: string[];
  source_reference?: string | null;
  verified_at: string;
  findings: string[];
  output_language: LanguageCode;
}

export async function verifyIdentityApi(params: {
  organisationName: string;
  representativeName: string;
  website: string;
  email: string;
  phone: string;
  language: LanguageCode;
  caseId?: string;
}): Promise<IdentityVerificationResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/identity/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      organisation_name: params.organisationName,
      representative_name: params.representativeName,
      website: params.website,
      email: params.email,
      phone: params.phone,
      language: params.language,
      case_id: params.caseId || null,
    }),
  });
  return handleResponse<IdentityVerificationResponse>(response);
}

export interface CaseRecord {
  id: string;
  case_ref: string;
  title: string;
  description: string;
  status: string;
  overall_assessment: RiskLevel;
  created_at: string;
  updated_at: string;
  evidence_count?: number;
}

export async function listCasesApi(): Promise<{ cases: CaseRecord[] }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/cases`, { cache: "no-store" });
  return handleResponse<{ cases: CaseRecord[] }>(response);
}

export async function createCaseApi(
  title: string,
  description: string
): Promise<CaseRecord> {
  const response = await fetch(`${API_BASE_URL}/api/v1/cases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description }),
  });
  return handleResponse<CaseRecord>(response);
}

export async function deleteCaseApi(caseId: string): Promise<{ deleted: boolean }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/cases/${caseId}`, {
    method: "DELETE",
  });
  return handleResponse<{ deleted: boolean }>(response);
}

export interface InvestigationCorrelationResponse {
  case_id: string;
  case_ref: string;
  generated_at: string;
  output_language: LanguageCode;
  overall_assessment: RiskLevel;
  evidence_count: number;
  extracted_entities: Record<string, string[]>;
  findings: {
    finding_id: string;
    category: string;
    source_module: string;
    evidence_refs: string[];
    title: string;
    explanation: string;
  }[];
  relationships: {
    source_evidence_id: string;
    target_evidence_id: string;
    relationship_type: string;
    explanation: string;
  }[];
  summary: string;
  recommended_actions: string[];
  gemini_status: "completed" | "unavailable" | "failed";
}

export async function correlateCaseApi(
  caseId: string,
  language: LanguageCode
): Promise<InvestigationCorrelationResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/cases/${caseId}/correlate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language }),
  });
  return handleResponse<InvestigationCorrelationResponse>(response);
}

export interface EvidenceRecord {
  id: string;
  case_id: string;
  evidence_type: string;
  original_content: string;
  original_filename: string;
  created_at: string;
}

export async function listEvidenceApi(
  caseId?: string
): Promise<{ evidence: EvidenceRecord[] }> {
  const url = caseId
    ? `${API_BASE_URL}/api/v1/evidence?case_id=${encodeURIComponent(caseId)}`
    : `${API_BASE_URL}/api/v1/evidence`;
  const response = await fetch(url, { cache: "no-store" });
  return handleResponse<{ evidence: EvidenceRecord[] }>(response);
}

export async function deleteEvidenceApi(
  evidenceId: string
): Promise<{ deleted: boolean }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/evidence/${evidenceId}`, {
    method: "DELETE",
  });
  return handleResponse<{ deleted: boolean }>(response);
}

export interface InvestigationReportResponse {
  case_id: string;
  case_ref: string;
  title: string;
  generated_at: string;
  output_language: LanguageCode;
  overall_assessment: RiskLevel;
  summary: string;
  submitted_evidence: EvidenceRecord[];
  extracted_entities: Record<string, string[]>;
  findings: {
    finding_id: string;
    category: string;
    source_module: string;
    title: string;
    explanation: string;
  }[];
  recommended_actions: string[];
  reporting_resources: { name: string; contact: string }[];
  markdown_export: string;
}

export async function generateReportApi(
  caseId: string,
  language: LanguageCode
): Promise<InvestigationReportResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/cases/${caseId}/report?language=${language}`,
    { cache: "no-store" }
  );
  return handleResponse<InvestigationReportResponse>(response);
}

export interface ComplaintDraftResponse {
  id: string;
  case_ref?: string | null;
  fraud_category: string;
  language: LanguageCode;
  draft_text: string;
  recommended_channels: { name: string; detail: string; url: string }[];
  submission_note: string;
  gemini_status: "completed" | "unavailable" | "failed";
}

export async function createComplaintDraftApi(params: {
  fraudCategory: string;
  incidentDate: string;
  summary: string;
  caseId?: string;
  language: LanguageCode;
}): Promise<ComplaintDraftResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/complaints/draft`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fraud_category: params.fraudCategory,
      incident_date: params.incidentDate,
      summary: params.summary,
      case_id: params.caseId || null,
      language: params.language,
    }),
  });
  return handleResponse<ComplaintDraftResponse>(response);
}
