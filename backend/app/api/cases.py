from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from app.core.database import LocalCaseStore
from app.core.dependencies import enforce_rate_limit, get_case_store, get_workspace_owner
from app.schemas.common import LanguageCode
from app.services.intelligence_engine.engine import (
    InvestigationCorrelationResponse,
    correlate_case,
)

router = APIRouter(prefix="/api/v1", tags=["cases"], dependencies=[Depends(enforce_rate_limit)])


class CreateCaseRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str = Field(default="", max_length=2000)


class AddEvidenceRequest(BaseModel):
    evidence_type: str = Field(..., pattern="^(url|message|payment|audio|identity|image|text)$")
    original_content: str = Field(..., min_length=1, max_length=15000)
    metadata: dict[str, Any] = Field(default_factory=dict)


class CorrelateRequest(BaseModel):
    language: LanguageCode = "en"


class InvestigationReportResponse(BaseModel):
    case_id: str
    case_ref: str
    title: str
    generated_at: str
    output_language: LanguageCode
    overall_assessment: str
    summary: str
    submitted_evidence: list[dict[str, Any]]
    extracted_entities: dict[str, list[str]]
    findings: list[dict[str, Any]]
    relationships: list[dict[str, Any]]
    recommended_actions: list[str]
    reporting_resources: list[dict[str, str]]
    markdown_export: str


@router.post("/cases")
async def create_case(
    payload: CreateCaseRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    return store.create_case(owner_id=owner_id, title=payload.title.strip(), description=payload.description.strip())


@router.get("/cases")
async def list_cases(
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    return {"cases": store.list_cases(owner_id)}


@router.get("/cases/{case_id}")
async def get_case(
    case_id: str,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    case = store.get_case(case_id, owner_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "CASE_NOT_FOUND", "message": "Investigation case not found."},
        )
    return case


@router.delete("/cases/{case_id}")
async def delete_case(
    case_id: str,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, bool]:
    deleted = store.delete_case(case_id, owner_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "CASE_NOT_FOUND", "message": "Investigation case not found."},
        )
    return {"deleted": True}


@router.post("/cases/{case_id}/evidence")
async def add_case_evidence(
    case_id: str,
    payload: AddEvidenceRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    if not store.get_case(case_id, owner_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "CASE_NOT_FOUND", "message": "Investigation case not found."},
        )
    return store.add_evidence(
        case_id=case_id,
        owner_id=owner_id,
        evidence_type=payload.evidence_type,
        original_content=payload.original_content,
        metadata=payload.metadata,
    )


@router.get("/evidence")
async def list_evidence(
    case_id: str | None = Query(default=None),
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    return {"evidence": store.list_evidence(owner_id, case_id)}


@router.delete("/evidence/{evidence_id}")
async def delete_evidence(
    evidence_id: str,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, bool]:
    if not store.delete_evidence(evidence_id, owner_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "EVIDENCE_NOT_FOUND", "message": "Evidence item not found."},
        )
    return {"deleted": True}


@router.post("/cases/{case_id}/correlate", response_model=InvestigationCorrelationResponse)
async def correlate_case_endpoint(
    case_id: str,
    payload: CorrelateRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> InvestigationCorrelationResponse:
    case = store.get_case(case_id, owner_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "CASE_NOT_FOUND", "message": "Investigation case not found."},
        )
    result = await correlate_case(case, payload.language)
    store.update_case_assessment(case_id, owner_id, result.overall_assessment)
    return result


@router.get("/cases/{case_id}/report", response_model=InvestigationReportResponse)
async def generate_report_endpoint(
    case_id: str,
    language: LanguageCode = Query(default="en"),
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> InvestigationReportResponse:
    case = store.get_case(case_id, owner_id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "CASE_NOT_FOUND", "message": "Investigation case not found."},
        )
    correlated = await correlate_case(case, language)
    resources = [
        {"name": "National Cyber Crime Helpline", "contact": "1930"},
        {"name": "National Cyber Crime Reporting Portal", "contact": "https://cybercrime.gov.in/"},
        {"name": "National Consumer Helpline", "contact": "https://consumerhelpline.gov.in/"},
        {"name": "RBI Complaint Management System", "contact": "https://cms.rbi.org.in/"},
    ]
    md_lines = [
        f"# NIRVIGHNA Investigation Report — {case['case_ref']}",
        f"**Title:** {case['title']}",
        f"**Generated:** {datetime.now(timezone.utc).isoformat()}",
        f"**Overall Assessment:** {correlated.overall_assessment.upper()}",
        "",
        "## Summary",
        correlated.summary,
        "",
        "## Submitted Evidence",
        *[f"- [{ev['evidence_type']}] {ev.get('original_content', '')[:200]}" for ev in case.get("evidence", [])],
        "",
        "## Findings",
        *[f"- ({f.category}) **{f.title}**: {f.explanation}" for f in correlated.findings],
        "",
        "## Recommended Actions",
        *[f"- {a}" for a in correlated.recommended_actions],
        "",
        "## Official Reporting Resources",
        *[f"- {r['name']}: {r['contact']}" for r in resources],
    ]
    return InvestigationReportResponse(
        case_id=case["id"],
        case_ref=case["case_ref"],
        title=case["title"],
        generated_at=correlated.generated_at,
        output_language=language,
        overall_assessment=correlated.overall_assessment,
        summary=correlated.summary,
        submitted_evidence=case.get("evidence", []),
        extracted_entities=correlated.extracted_entities,
        findings=[f.model_dump() for f in correlated.findings],
        relationships=[r.model_dump() for r in correlated.relationships],
        recommended_actions=correlated.recommended_actions,
        reporting_resources=resources,
        markdown_export="\n".join(md_lines),
    )
