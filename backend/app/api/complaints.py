from typing import Any, Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from app.core.database import LocalCaseStore
from app.core.dependencies import enforce_rate_limit, get_case_store, get_workspace_owner
from app.integrations.gemini import GeminiClient
from app.schemas.common import LanguageCode

router = APIRouter(prefix="/api/v1/complaints", tags=["complaints"], dependencies=[Depends(enforce_rate_limit)])

OFFICIAL_CHANNELS = [
    {
        "name": "National Cyber Crime Helpline",
        "detail": "1930 (Immediate call for active financial fraud)",
        "url": "",
    },
    {
        "name": "National Cyber Crime Reporting Portal",
        "detail": "https://cybercrime.gov.in/",
        "url": "https://cybercrime.gov.in/",
    },
    {
        "name": "National Consumer Helpline",
        "detail": "https://consumerhelpline.gov.in/",
        "url": "https://consumerhelpline.gov.in/",
    },
    {
        "name": "RBI Complaint Management System",
        "detail": "https://cms.rbi.org.in/",
        "url": "https://cms.rbi.org.in/",
    },
]


class ComplaintDraftRequest(BaseModel):
    fraud_category: str = Field(..., min_length=2, max_length=100)
    incident_date: str = ""
    summary: str = Field(..., min_length=5, max_length=10000)
    case_id: str | None = None
    language: LanguageCode = "en"


class GeminiComplaintOutput(BaseModel):
    draft_text: str


class ComplaintDraftResponse(BaseModel):
    id: str
    case_ref: str | None = None
    fraud_category: str
    language: LanguageCode
    draft_text: str
    recommended_channels: list[dict[str, str]]
    submission_note: str
    gemini_status: Literal["completed", "unavailable", "failed"]


def _template_draft(category: str, date: str, summary: str, lang: LanguageCode, case_ref: str | None) -> str:
    ref_line = f"NIRVIGHNA Internal Ref: {case_ref}\n" if case_ref else ""
    if lang == "hi":
        return (
            f"विषय: डिजिटल धोखाधड़ी की शिकायत ({category})\n"
            f"{ref_line}"
            f"घटना की तिथि: {date or 'निर्दिष्ट नहीं'}\n\n"
            f"महोदय/महोदया,\n"
            f"मैं निम्नलिखित संदिग्ध डिजिटल धोखाधड़ी घटना की रिपोर्ट करना चाहता/चाहती हूँ:\n\n"
            f"{summary}\n\n"
            f"कृपया इस मामले की जांच करें और आवश्यक कार्रवाई करें। मैंने संबंधित स्क्रीनशॉट और संदर्भ सुरक्षित रखे हैं।"
        )
    if lang == "kn":
        return (
            f"ವಿಷಯ: ಡಿಜಿಟಲ್ ವಂಚನೆ ದೂರು ({category})\n"
            f"{ref_line}"
            f"ಘಟನೆಯ ದಿನಾಂಕ: {date or 'ನಿರ್ದಿಷ್ಟಪಡಿಸಿಲ್ಲ'}\n\n"
            f"ಮಾನ್ಯರೇ,\n"
            f"ಈ ಕೆಳಗಿನ ಸಂಶಯಾಸ್ಪದ ಡಿಜಿಟಲ್ ವಂಚನೆ ಘಟನೆಯನ್ನು ನಾನು ವರದಿ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ:\n\n"
            f"{summary}\n\n"
            f"ದಯವಿಟ್ಟು ಈ ಪ್ರಕರಣವನ್ನು ಪರಿಶೀಲಿಸಿ ಸೂಕ್ತ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ. ನಾನು ಸಂಬಂಧಿತ ಸಾಕ್ಷ್ಯಗಳನ್ನು ಸಂರಕ್ಷಿಸಿದ್ದೇನೆ."
        )
    return (
        f"Subject: Complaint Regarding Suspected Digital Fraud ({category})\n"
        f"{ref_line}"
        f"Approximate Date: {date or 'Not specified'}\n\n"
        f"To the Concerned Officer,\n"
        f"I wish to report the following suspected digital fraud incident for investigation:\n\n"
        f"{summary}\n\n"
        f"I have preserved the relevant messages, URLs, and payment identifiers as supporting evidence. "
        f"Kindly register this complaint and initiate appropriate action."
    )


@router.post("/draft", response_model=ComplaintDraftResponse)
async def create_complaint_draft(
    payload: ComplaintDraftRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> ComplaintDraftResponse:
    case_ref = None
    if payload.case_id:
        case = store.get_case(payload.case_id, owner_id)
        if case:
            case_ref = case["case_ref"]

    gemini = GeminiClient()
    gemini_status: Literal["completed", "unavailable", "failed"] = "unavailable"
    draft_text = _template_draft(
        payload.fraud_category,
        payload.incident_date,
        payload.summary.strip(),
        payload.language,
        case_ref,
    )

    ai_res, gemini_status = await gemini.generate_structured(
        system_instruction=(
            "Draft a clear, formal, factual cybercrime complaint for Indian authorities based ONLY on "
            "the user's provided summary. Do not invent transaction IDs, dates, or evidence. "
            "Do not claim NIRVIGHNA is submitting the complaint directly."
        ),
        evidence_payload=f"Category: {payload.fraud_category}\nDate: {payload.incident_date}\nSummary: {payload.summary}",
        output_language=payload.language,
        schema_model=GeminiComplaintOutput,
    )
    if isinstance(ai_res, GeminiComplaintOutput) and ai_res.draft_text.strip():
        draft_text = ai_res.draft_text.strip()

    saved = store.save_complaint_draft(
        owner_id=owner_id,
        fraud_category=payload.fraud_category,
        language=payload.language,
        draft_text=draft_text,
        recommended_channels=OFFICIAL_CHANNELS,
        case_id=payload.case_id if case_ref else None,
    )

    note_map = {
        "en": "NIRVIGHNA prepares this draft for your review. Submit it directly on cybercrime.gov.in or call 1930 for active financial fraud.",
        "hi": "NIRVIGHNA यह मसौदा आपकी समीक्षा के लिए तैयार करता है। इसे cybercrime.gov.in पर सबमिट करें या सक्रिय वित्तीय धोखाधड़ी के लिए 1930 पर कॉल करें।",
        "kn": "NIRVIGHNA ನಿಮ್ಮ ಪರಿಶೀಲನೆಗಾಗಿ ಈ ಕರಡನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ. ಇದನ್ನು cybercrime.gov.in ನಲ್ಲಿ ಸಲ್ಲಿಸಿ ಅಥವಾ ಸಕ್ರಿಯ ಆರ್ಥಿಕ ವಂಚನೆಗಾಗಿ 1930 ಕ್ಕೆ ಕರೆ ಮಾಡಿ.",
    }

    return ComplaintDraftResponse(
        id=saved["id"],
        case_ref=case_ref,
        fraud_category=payload.fraud_category,
        language=payload.language,
        draft_text=draft_text,
        recommended_channels=OFFICIAL_CHANNELS,
        submission_note=note_map.get(payload.language, note_map["en"]),
        gemini_status=gemini_status,
    )


@router.get("/drafts")
async def list_complaint_drafts(
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> dict[str, Any]:
    return {"drafts": store.list_complaint_drafts(owner_id)}
