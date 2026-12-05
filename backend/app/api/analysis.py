from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field
from app.core.dependencies import enforce_rate_limit, get_case_store, get_workspace_owner
from app.core.database import LocalCaseStore
from app.core.security import sanitize_filename
from app.schemas.common import LanguageCode
from app.services.audio_analysis.analyzer import (
    ALLOWED_AUDIO_EXTENSIONS,
    MAX_AUDIO_BYTES,
    AudioAnalysisResponse,
    analyze_audio_upload,
)
from app.services.identity_verification.verifier import (
    IdentityVerificationResponse,
    verify_identity,
)
from app.services.message_analysis.analyzer import (
    MessageAnalysisResponse,
    analyze_message,
)
from app.services.payment_analysis.analyzer import (
    PaymentAnalysisResponse,
    analyze_payment,
)
from app.services.url_analysis.scanner import (
    UrlAnalysisResponse,
    analyze_url,
    validate_safe_url,
)

router = APIRouter(prefix="/api/v1", tags=["analysis"], dependencies=[Depends(enforce_rate_limit)])


class UrlAnalyzeRequest(BaseModel):
    url: str = Field(..., min_length=1, max_length=2048)
    language: LanguageCode = "en"
    case_id: str | None = None


class MessageAnalyzeRequest(BaseModel):
    message_text: str = Field(..., min_length=1, max_length=15000)
    channel: str = "other"
    language: LanguageCode = "en"
    case_id: str | None = None


class IdentityVerifyRequest(BaseModel):
    organisation_name: str = Field(..., min_length=1, max_length=200)
    representative_name: str = ""
    website: str = ""
    email: str = ""
    phone: str = ""
    language: LanguageCode = "en"
    case_id: str | None = None


@router.post("/urls/analyze", response_model=UrlAnalysisResponse)
async def analyze_url_endpoint(
    payload: UrlAnalyzeRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> UrlAnalysisResponse:
    ok, err_code, normalized = validate_safe_url(payload.url)
    if not ok:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error_code": err_code or "INVALID_URL",
                "message": "The submitted URL is invalid or blocked for security reasons (SSRF protection).",
            },
        )
    result = await analyze_url(normalized, payload.language)
    if payload.case_id and store.get_case(payload.case_id, owner_id):
        ev = store.add_evidence(
            case_id=payload.case_id,
            owner_id=owner_id,
            evidence_type="url",
            original_content=payload.url.strip(),
        )
        store.save_analysis(
            owner_id=owner_id,
            module_name="url_scanner",
            status="completed",
            risk_level=result.risk_level,
            output_language=payload.language,
            structured_output=result.model_dump(),
            case_id=payload.case_id,
            evidence_id=ev["id"],
        )
    return result


@router.post("/messages/analyze", response_model=MessageAnalysisResponse)
async def analyze_message_endpoint(
    payload: MessageAnalyzeRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> MessageAnalysisResponse:
    result = await analyze_message(
        message_text=payload.message_text,
        channel=payload.channel,
        language=payload.language,
    )
    if payload.case_id and store.get_case(payload.case_id, owner_id):
        ev = store.add_evidence(
            case_id=payload.case_id,
            owner_id=owner_id,
            evidence_type="message",
            original_content=payload.message_text,
            metadata={"channel": payload.channel},
        )
        store.save_analysis(
            owner_id=owner_id,
            module_name="message_analyzer",
            status="completed",
            risk_level=result.risk_level,
            output_language=payload.language,
            structured_output=result.model_dump(),
            case_id=payload.case_id,
            evidence_id=ev["id"],
        )
    return result


@router.post("/payments/analyze", response_model=PaymentAnalysisResponse)
async def analyze_payment_endpoint(
    upi_id: str = Form(default=""),
    instructions: str = Form(default=""),
    language: LanguageCode = Form(default="en"),
    case_id: str | None = Form(default=None),
    image: UploadFile | None = File(default=None),
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> PaymentAnalysisResponse:
    image_bytes: bytes | None = None
    if image is not None:
        raw = await image.read()
        if len(raw) > 8 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={"error_code": "FILE_TOO_LARGE", "message": "Image exceeds 8 MB limit."},
            )
        image_bytes = raw

    if not upi_id.strip() and not instructions.strip() and not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error_code": "EMPTY_PAYMENT_INPUT",
                "message": "Provide a UPI ID, payment instructions, or an image.",
            },
        )

    result = await analyze_payment(
        upi_id=upi_id.strip(),
        instructions=instructions.strip(),
        image_bytes=image_bytes,
        language=language,
    )

    if case_id and store.get_case(case_id, owner_id):
        ev = store.add_evidence(
            case_id=case_id,
            owner_id=owner_id,
            evidence_type="payment",
            original_content=f"UPI: {upi_id.strip()}\n{instructions.strip()}".strip(),
            original_filename=sanitize_filename(image.filename or "") if image else "",
            metadata={"upi_ids": result.extracted_upi_ids},
        )
        store.save_analysis(
            owner_id=owner_id,
            module_name="payment_analyzer",
            status="completed",
            risk_level=result.risk_level,
            output_language=language,
            structured_output=result.model_dump(),
            case_id=case_id,
            evidence_id=ev["id"],
        )

    return result


@router.post("/audio/analyze", response_model=AudioAnalysisResponse)
async def analyze_audio_endpoint(
    language: LanguageCode = Form(default="en"),
    audio: UploadFile = File(...),
) -> AudioAnalysisResponse:
    safe_name = sanitize_filename(audio.filename or "audio.wav")
    ext = Path(safe_name).suffix.lower()
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error_code": "UNSUPPORTED_AUDIO_FORMAT",
                "message": "Unsupported audio format. Allowed: WAV, MP3, M4A, OGG.",
            },
        )
    content = await audio.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "EMPTY_FILE", "message": "Uploaded audio file is empty."},
        )
    if len(content) > MAX_AUDIO_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "FILE_TOO_LARGE", "message": "Audio exceeds 25 MB limit."},
        )
    return analyze_audio_upload(safe_name, len(content), language)


@router.post("/identity/verify", response_model=IdentityVerificationResponse)
async def verify_identity_endpoint(
    payload: IdentityVerifyRequest,
    owner_id: str = Depends(get_workspace_owner),
    store: LocalCaseStore = Depends(get_case_store),
) -> IdentityVerificationResponse:
    result = verify_identity(
        organisation_name=payload.organisation_name,
        representative_name=payload.representative_name,
        website=payload.website,
        email=payload.email,
        phone=payload.phone,
        language=payload.language,
    )
    if payload.case_id and store.get_case(payload.case_id, owner_id):
        ev = store.add_evidence(
            case_id=payload.case_id,
            owner_id=owner_id,
            evidence_type="identity",
            original_content=payload.organisation_name,
            metadata={
                "website": payload.website,
                "email": payload.email,
                "phone": payload.phone,
            },
        )
        store.save_analysis(
            owner_id=owner_id,
            module_name="identity_verification",
            status="completed",
            risk_level="suspicious"
            if result.classification in {"inconsistent", "suspicious"}
            else "unverified",
            output_language=payload.language,
            structured_output=result.model_dump(),
            case_id=payload.case_id,
            evidence_id=ev["id"],
        )
    return result
