from typing import Literal
from pydantic import BaseModel, Field

LanguageCode = Literal["en", "hi", "kn"]
RiskLevel = Literal["low", "suspicious", "high", "unverified"]
CheckState = Literal["completed", "unavailable", "failed", "no_match"]


class LocalizedIndicator(BaseModel):
    code: str
    severity: Literal["info", "suspicious", "high"]
    title: str
    explanation: str
    evidence_ref: str | None = None


class ThreatIntelCheckResult(BaseModel):
    provider: str
    status: CheckState
    summary: str
    details: str | None = None


class CapabilityStatus(BaseModel):
    gemini_configured: bool
    supabase_configured: bool
    safe_browsing_configured: bool
    virustotal_configured: bool
    audio_model_configured: bool = False
    storage_mode: Literal["supabase", "local_sqlite"]


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    capabilities: CapabilityStatus
