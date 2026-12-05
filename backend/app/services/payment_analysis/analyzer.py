import io
import re
from typing import Literal
from urllib.parse import parse_qs, urlparse
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel, Field

try:
    import cv2
    import numpy as np
    _CV2_AVAILABLE = True
except ImportError:
    _CV2_AVAILABLE = False
from app.core.security import detect_sensitive_credential_warning
from app.integrations.gemini import GeminiClient
from app.schemas.common import LanguageCode, LocalizedIndicator, RiskLevel
from app.utils.localized_text import t_msg

UPI_ID_REGEX = re.compile(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}\b")


class UpiPayloadInfo(BaseModel):
    raw_uri: str | None = None
    payee_vpa: str | None = None
    payee_name: str | None = None
    amount: str | None = None
    transaction_note: str | None = None


class GeminiPaymentAssessment(BaseModel):
    contextual_explanation: str
    impersonation_indicators: list[str] = Field(default_factory=list)
    recommended_actions: list[str] = Field(default_factory=list)
    risk_assessment: RiskLevel = "unverified"


class PaymentAnalysisResponse(BaseModel):
    extracted_upi_ids: list[str]
    qr_decoded_payload: str | None = None
    upi_payload: UpiPayloadInfo | None = None
    sensitive_credential_warning: str | None = None
    indicators: list[LocalizedIndicator]
    gemini_status: Literal["completed", "unavailable", "failed"]
    gemini_notice: str | None = None
    ai_assessment: GeminiPaymentAssessment | None = None
    risk_level: RiskLevel
    output_language: LanguageCode


def decode_qr_from_bytes(image_bytes: bytes) -> str | None:
    """Validate image bytes with Pillow and decode QR payload with OpenCV QRCodeDetector if available."""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        return None

    if not _CV2_AVAILABLE:
        return None

    arr = np.array(img)
    bgr = cv2.cvtColor(arr, cv2.COLOR_RGB2BGR)
    detector = cv2.QRCodeDetector()
    data, _, _ = detector.detectAndDecode(bgr)
    return data.strip() if data and data.strip() else None


def parse_upi_uri(uri: str) -> UpiPayloadInfo | None:
    if not uri.lower().startswith("upi://pay"):
        return None
    parsed = urlparse(uri)
    qs = parse_qs(parsed.query)
    return UpiPayloadInfo(
        raw_uri=uri,
        payee_vpa=qs.get("pa", [None])[0],
        payee_name=qs.get("pn", [None])[0],
        amount=qs.get("am", [None])[0],
        transaction_note=qs.get("tn", [None])[0],
    )


async def analyze_payment(
    upi_id: str = "",
    instructions: str = "",
    image_bytes: bytes | None = None,
    language: LanguageCode = "en",
) -> PaymentAnalysisResponse:
    qr_payload = decode_qr_from_bytes(image_bytes) if image_bytes else None
    upi_payload = parse_upi_uri(qr_payload) if qr_payload else None

    combined_text = "\n".join(p for p in [upi_id, instructions, qr_payload or ""] if p)
    raw_upis = sorted(set(UPI_ID_REGEX.findall(combined_text)))
    extracted_upis = [u for u in raw_upis if "." not in u.split("@", 1)[1]]
    if upi_payload and upi_payload.payee_vpa and upi_payload.payee_vpa not in extracted_upis:
        extracted_upis.append(upi_payload.payee_vpa)

    indicators: list[LocalizedIndicator] = []
    if qr_payload:
        indicators.append(
            LocalizedIndicator(
                code="PAY_QR_DECODED",
                severity="info",
                title="QR payload decoded",
                explanation=t_msg("pay_qr_decoded", language),
                evidence_ref=qr_payload[:120],
            )
        )
    if extracted_upis:
        indicators.append(
            LocalizedIndicator(
                code="PAY_UPI_EXTRACTED",
                severity="info",
                title="UPI identifier extracted",
                explanation=t_msg("pay_upi_extracted", language),
                evidence_ref=", ".join(extracted_upis),
            )
        )

    sensitive_warning = (
        t_msg("pay_sensitive_warning", language)
        if detect_sensitive_credential_warning(combined_text)
        else None
    )
    if sensitive_warning:
        indicators.append(
            LocalizedIndicator(
                code="PAY_SENSITIVE_CREDENTIAL",
                severity="high",
                title="Sensitive credential mentioned",
                explanation=sensitive_warning,
            )
        )

    gemini = GeminiClient()
    ai_assessment: GeminiPaymentAssessment | None = None
    gemini_status: Literal["completed", "unavailable", "failed"] = "unavailable"
    if combined_text.strip():
        ai_res, gemini_status = await gemini.generate_structured(
            system_instruction=(
                "You are a digital payment fraud investigator. Interpret payment instructions, "
                "UPI IDs, and QR payloads for impersonation or inconsistencies. Never accuse an "
                "account of fraud without evidence, and always remind users never to share PINs or OTPs."
            ),
            evidence_payload=combined_text,
            output_language=language,
            schema_model=GeminiPaymentAssessment,
        )
        if isinstance(ai_res, GeminiPaymentAssessment):
            ai_assessment = ai_res

    if sensitive_warning or (ai_assessment and ai_assessment.risk_assessment == "high"):
        risk_level: RiskLevel = "high"
    elif ai_assessment and ai_assessment.risk_assessment == "suspicious":
        risk_level = "suspicious"
    else:
        risk_level = "unverified"

    return PaymentAnalysisResponse(
        extracted_upi_ids=extracted_upis,
        qr_decoded_payload=qr_payload,
        upi_payload=upi_payload,
        sensitive_credential_warning=sensitive_warning,
        indicators=indicators,
        gemini_status=gemini_status,
        gemini_notice=t_msg("gemini_unavailable", language)
        if gemini_status != "completed"
        else None,
        ai_assessment=ai_assessment,
        risk_level=risk_level,
        output_language=language,
    )
