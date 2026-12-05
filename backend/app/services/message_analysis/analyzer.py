import re
from typing import Literal
from pydantic import BaseModel, Field
from app.integrations.gemini import GeminiClient
from app.schemas.common import LanguageCode, LocalizedIndicator, RiskLevel
from app.utils.localized_text import t_msg

URL_REGEX = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)
UPI_REGEX = re.compile(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}\b")
PHONE_REGEX = re.compile(r"(?:\+91[\s-]?)?[6-9]\d{9}\b")

URGENCY_PATTERNS = re.compile(
    r"\b(urgent|immediately|within\s+\d+\s*(?:hours?|mins?|minutes?)|suspended|blocked|disconnected|last\s+warning|expire|freeze)\b",
    re.IGNORECASE,
)
CREDENTIAL_PATTERNS = re.compile(
    r"\b(otp|upi\s*pin|atm\s*pin|cvv|kyc|pan\s*update|aadhaar|net\s*banking|password|anydesk|teamviewer)\b",
    re.IGNORECASE,
)
LURE_PATTERNS = re.compile(
    r"\b(won|winner|lottery|prize|guaranteed\s*returns|registration\s*fee|processing\s*fee|part[\s-]time\s*job|work\s*from\s*home|double\s*money)\b",
    re.IGNORECASE,
)


class ExtractedMessageEntities(BaseModel):
    urls: list[str] = Field(default_factory=list)
    upi_ids: list[str] = Field(default_factory=list)
    phone_numbers: list[str] = Field(default_factory=list)


class GeminiMessageAssessment(BaseModel):
    claimed_identity: str
    requested_action: str
    requested_payment_or_info: str
    scam_category: str
    manipulation_tactics: list[str] = Field(default_factory=list)
    verifiable_claims: list[str] = Field(default_factory=list)
    unverified_claims: list[str] = Field(default_factory=list)
    contextual_explanation: str
    recommended_actions: list[str] = Field(default_factory=list)
    risk_assessment: RiskLevel = "unverified"


class MessageAnalysisResponse(BaseModel):
    channel: str
    original_message: str
    output_language: LanguageCode
    entities: ExtractedMessageEntities
    deterministic_indicators: list[LocalizedIndicator]
    gemini_status: Literal["completed", "unavailable", "failed"]
    gemini_notice: str | None = None
    ai_assessment: GeminiMessageAssessment | None = None
    risk_level: RiskLevel


async def analyze_message(
    message_text: str,
    channel: str = "other",
    language: LanguageCode = "en",
) -> MessageAnalysisResponse:
    urls = sorted(set(URL_REGEX.findall(message_text)))
    raw_upis = sorted(set(UPI_REGEX.findall(message_text)))
    # Exclude obvious email domains if they have a TLD dot after @
    upi_ids = [u for u in raw_upis if "." not in u.split("@", 1)[1]]
    phones = sorted(set(PHONE_REGEX.findall(message_text)))

    indicators: list[LocalizedIndicator] = []
    if URGENCY_PATTERNS.search(message_text):
        indicators.append(
            LocalizedIndicator(
                code="MSG_URGENCY",
                severity="suspicious",
                title="Urgency / fear pressure",
                explanation=t_msg("msg_urgency", language),
                evidence_ref=URGENCY_PATTERNS.search(message_text).group(0),  # type: ignore[union-attr]
            )
        )
    if CREDENTIAL_PATTERNS.search(message_text):
        indicators.append(
            LocalizedIndicator(
                code="MSG_CREDENTIAL_OR_KYC",
                severity="high",
                title="Credential / KYC / remote-access trigger",
                explanation=t_msg("msg_credential_request", language),
                evidence_ref=CREDENTIAL_PATTERNS.search(message_text).group(0),  # type: ignore[union-attr]
            )
        )
    if LURE_PATTERNS.search(message_text):
        indicators.append(
            LocalizedIndicator(
                code="MSG_FINANCIAL_LURE",
                severity="suspicious",
                title="Financial lure / fee pattern",
                explanation=t_msg("msg_financial_lure", language),
                evidence_ref=LURE_PATTERNS.search(message_text).group(0),  # type: ignore[union-attr]
            )
        )

    gemini = GeminiClient()
    system_prompt = (
        "You are an evidence-based digital fraud investigator analysing a suspicious communication "
        f"from channel '{channel}'. Identify what the sender claims, what action they want, what "
        "money/information is requested, manipulation tactics, verifiable vs unverified claims, "
        "and cautious recommendations. Do not label an ambiguous message fraudulent without evidence."
    )
    ai_result, gemini_status = await gemini.generate_structured(
        system_instruction=system_prompt,
        evidence_payload=message_text,
        output_language=language,
        schema_model=GeminiMessageAssessment,
    )

    ai_assessment = ai_result if isinstance(ai_result, GeminiMessageAssessment) else None

    if any(i.severity == "high" for i in indicators) or (
        ai_assessment and ai_assessment.risk_assessment == "high"
    ):
        risk_level: RiskLevel = "high"
    elif indicators or (ai_assessment and ai_assessment.risk_assessment == "suspicious"):
        risk_level = "suspicious"
    elif ai_assessment:
        risk_level = ai_assessment.risk_assessment
    else:
        risk_level = "unverified"

    return MessageAnalysisResponse(
        channel=channel,
        original_message=message_text,
        output_language=language,
        entities=ExtractedMessageEntities(
            urls=urls,
            upi_ids=upi_ids,
            phone_numbers=phones,
        ),
        deterministic_indicators=indicators,
        gemini_status=gemini_status,
        gemini_notice=t_msg("gemini_unavailable", language)
        if gemini_status != "completed"
        else None,
        ai_assessment=ai_assessment,
        risk_level=risk_level,
    )
