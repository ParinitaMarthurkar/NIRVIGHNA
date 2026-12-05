from datetime import datetime, timezone
from typing import Any, Literal
from urllib.parse import urlparse
from pydantic import BaseModel, Field
from app.integrations.gemini import GeminiClient
from app.schemas.common import LanguageCode, RiskLevel
from app.services.identity_verification.verifier import OFFICIAL_INSTITUTIONS


class EvidenceRelationship(BaseModel):
    source_evidence_id: str
    target_evidence_id: str
    relationship_type: Literal["links_to", "contradicts", "shares_entity"]
    explanation: str


class FindingItem(BaseModel):
    finding_id: str
    category: Literal[
        "verified_fact",
        "suspicious_indicator",
        "ai_interpretation",
        "unverified_claim",
        "contradiction",
        "missing_info",
    ]
    source_module: str
    evidence_refs: list[str] = Field(default_factory=list)
    title: str
    explanation: str


class GeminiCorrelationSummary(BaseModel):
    investigation_summary: str
    recommended_next_steps: list[str] = Field(default_factory=list)


class InvestigationCorrelationResponse(BaseModel):
    case_id: str
    case_ref: str
    generated_at: str
    output_language: LanguageCode
    overall_assessment: RiskLevel
    evidence_count: int
    extracted_entities: dict[str, list[str]]
    findings: list[FindingItem]
    relationships: list[EvidenceRelationship]
    summary: str
    recommended_actions: list[str]
    gemini_status: Literal["completed", "unavailable", "failed"]


def _loc(lang: LanguageCode, en: str, hi: str, kn: str) -> str:
    return {"en": en, "hi": hi, "kn": kn}.get(lang, en)


async def correlate_case(
    case_data: dict[str, Any],
    language: LanguageCode = "en",
) -> InvestigationCorrelationResponse:
    """Correlate structured findings across modules for a case without double-counting."""
    evidence_list: list[dict[str, Any]] = case_data.get("evidence", [])
    analyses: list[dict[str, Any]] = case_data.get("analyses", [])

    entities: dict[str, set[str]] = {
        "urls": set(),
        "domains": set(),
        "upi_ids": set(),
        "phone_numbers": set(),
        "organisations": set(),
    }

    findings: list[FindingItem] = []
    relationships: list[EvidenceRelationship] = []
    seen_finding_keys: set[str] = set()

    url_ev_ids: list[tuple[str, str]] = []  # (evidence_id, hostname)
    msg_ev_ids: list[tuple[str, str]] = []  # (evidence_id, text)
    pay_ev_ids: list[tuple[str, list[str]]] = []  # (evidence_id, upis)

    for ev in evidence_list:
        ev_id = str(ev["id"])
        ev_type = ev["evidence_type"]
        content = str(ev.get("original_content") or "")
        if ev_type == "url" and content:
            host = (urlparse(content).hostname or "").lower()
            entities["urls"].add(content)
            if host:
                entities["domains"].add(host)
            url_ev_ids.append((ev_id, host))
        elif ev_type == "message" and content:
            msg_ev_ids.append((ev_id, content))
        elif ev_type == "payment":
            meta = ev.get("metadata") or {}
            upis = [str(u) for u in meta.get("upi_ids", [])]
            for u in upis:
                entities["upi_ids"].add(u)
            pay_ev_ids.append((ev_id, upis))

    # Deduplicate module-level indicators
    for idx, an in enumerate(analyses):
        mod = str(an["module_name"])
        out = an.get("structured_output") or {}
        ev_ref = [str(an["evidence_id"])] if an.get("evidence_id") else []

        for ind in out.get("indicators", []) + out.get("deterministic_indicators", []):
            code = str(ind.get("code", f"IND_{idx}"))
            if code in seen_finding_keys:
                continue  # Prevent double-counting the same indicator
            seen_finding_keys.add(code)
            sev = ind.get("severity", "info")
            cat: Literal["verified_fact", "suspicious_indicator"] = (
                "suspicious_indicator" if sev in {"suspicious", "high"} else "verified_fact"
            )
            findings.append(
                FindingItem(
                    finding_id=f"F-{len(findings) + 1}",
                    category=cat,
                    source_module=mod,
                    evidence_refs=ev_ref,
                    title=str(ind.get("title", code)),
                    explanation=str(ind.get("explanation", "")),
                )
            )

        if mod == "message_analyzer":
            ents = out.get("entities", {})
            for u in ents.get("urls", []):
                entities["urls"].add(u)
                h = (urlparse(u).hostname or "").lower()
                if h:
                    entities["domains"].add(h)
            for u in ents.get("upi_ids", []):
                entities["upi_ids"].add(u)
            for p in ents.get("phone_numbers", []):
                entities["phone_numbers"].add(p)

    # Cross-channel contradiction detection
    claimed_inst = None
    for ev_id, text in msg_ev_ids:
        lower = text.lower()
        for inst in OFFICIAL_INSTITUTIONS:
            aliases: list[str] = inst["aliases"]  # type: ignore[assignment]
            if any(a in lower for a in aliases):
                claimed_inst = inst
                entities["organisations"].add(str(inst["official_name"]))
                break
        if claimed_inst:
            break

    if claimed_inst:
        official_domains: list[str] = claimed_inst["official_domains"]  # type: ignore[assignment]
        official_name: str = claimed_inst["official_name"]  # type: ignore[assignment]

        for url_ev_id, host in url_ev_ids:
            if host and not any(host == d or host.endswith(f".{d}") for d in official_domains):
                findings.append(
                    FindingItem(
                        finding_id=f"F-{len(findings) + 1}",
                        category="contradiction",
                        source_module="intelligence_engine",
                        evidence_refs=[msg_ev_ids[0][0], url_ev_id] if msg_ev_ids else [url_ev_id],
                        title=_loc(
                            language,
                            "Domain contradicts claimed institution",
                            "डोमेन दावे किए गए संस्थान से मेल नहीं खाता",
                            "ಡೊಮೇನ್ ಹೇಳಲಾದ ಸಂಸ್ಥೆಯೊಂದಿಗೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ",
                        ),
                        explanation=_loc(
                            language,
                            f"Message references {official_name}, but submitted URL host ({host}) does not match official domains ({', '.join(official_domains)}).",
                            f"संदेश {official_name} का उल्लेख करता है, लेकिन प्रस्तुत URL होस्ट ({host}) आधिकारिक डोमेन ({', '.join(official_domains)}) से मेल नहीं खाता।",
                            f"ಸಂದೇಶವು {official_name} ಅನ್ನು ಉಲ್ಲೇಖಿಸುತ್ತದೆ, ಆದರೆ ಸಲ್ಲಿಸಿದ URL ಹೋಸ್ಟ್ ({host}) ಅಧಿಕೃತ ಡೊಮೇನ್‌ಗಳೊಂದಿಗೆ ({', '.join(official_domains)}) ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.",
                        ),
                    )
                )
                if msg_ev_ids:
                    relationships.append(
                        EvidenceRelationship(
                            source_evidence_id=msg_ev_ids[0][0],
                            target_evidence_id=url_ev_id,
                            relationship_type="contradicts",
                            explanation=_loc(
                                language,
                                f"Claims {official_name}, links to {host}",
                                f"{official_name} का दावा, लिंक {host} की ओर",
                                f"{official_name} ಹಕ್ಕು, {host} ಗೆ ಲಿಂಕ್",
                            ),
                        )
                    )

        for pay_ev_id, upis in pay_ev_ids:
            if upis and msg_ev_ids:
                relationships.append(
                    EvidenceRelationship(
                        source_evidence_id=msg_ev_ids[0][0],
                        target_evidence_id=pay_ev_id,
                        relationship_type="contradicts",
                        explanation=_loc(
                            language,
                            f"Claims {official_name}, requests payment via {', '.join(upis)}",
                            f"{official_name} का दावा, भुगतान {', '.join(upis)} पर मांगा गया",
                            f"{official_name} ಹಕ್ಕು, {', '.join(upis)} ಮೂಲಕ ಪಾವತಿ ವಿನಂತಿ",
                        ),
                    )
                )

    # Check missing information
    if not evidence_list:
        findings.append(
            FindingItem(
                finding_id=f"F-{len(findings) + 1}",
                category="missing_info",
                source_module="intelligence_engine",
                title=_loc(
                    language,
                    "No evidence attached yet",
                    "अभी तक कोई साक्ष्य संलग्न नहीं है",
                    "ಇನ್ನೂ ಯಾವುದೇ ಸಾಕ್ಷ್ಯವನ್ನು ಲಗತ್ತಿಸಲಾಗಿಲ್ಲ",
                ),
                explanation=_loc(
                    language,
                    "Attach at least one URL, message, payment screenshot, or identity claim to correlate findings.",
                    "निष्कर्षों को जोड़ने के लिए कम से कम एक URL, संदेश, भुगतान स्क्रीनशॉट या पहचान दावा संलग्न करें।",
                    "ಫಲಿತಾಂಶಗಳನ್ನು ಸಂಪರ್ಕಿಸಲು ಕನಿಷ್ಠ ಒಂದು URL, ಸಂದೇಶ, ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅಥವಾ ಗುರುತಿನ ಹಕ್ಕನ್ನು ಲಗತ್ತಿಸಿ.",
                ),
            )
        )

    # Determine qualitative overall assessment
    has_contradiction = any(f.category == "contradiction" for f in findings)
    has_suspicious = any(f.category == "suspicious_indicator" for f in findings)
    if has_contradiction:
        overall: RiskLevel = "high"
    elif has_suspicious:
        overall = "suspicious"
    else:
        overall = "unverified"

    default_summary = _loc(
        language,
        f"Correlated {len(evidence_list)} evidence item(s) and {len(findings)} structured finding(s). Overall assessment: {overall}.",
        f"{len(evidence_list)} साक्ष्य आइटम और {len(findings)} संरचित निष्कर्षों को जोड़ा गया। समग्र आकलन: {overall}।",
        f"{len(evidence_list)} ಸಾಕ್ಷ್ಯ ಅಂಶಗಳು ಮತ್ತು {len(findings)} ರಚನಾತ್ಮಕ ಅಂಶಗಳನ್ನು ಸಂಪರ್ಕಿಸಲಾಗಿದೆ. ಒಟ್ಟಾರೆ ಮೌಲ್ಯಮಾಪನ: {overall}.",
    )

    default_actions = [
        _loc(
            language,
            "Do not transfer money or share OTPs, UPI PINs, or passwords.",
            "पैसे ट्रांसफर न करें और OTP, UPI PIN या पासवर्ड साझा न करें।",
            "ಹಣವನ್ನು ವರ್ಗಾಯಿಸಬೇಡಿ ಮತ್ತು OTP, UPI PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
        ),
        _loc(
            language,
            "If money has already been lost, call 1930 immediately and report on cybercrime.gov.in.",
            "यदि पैसे पहले ही चले गए हैं, तो तुरंत 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।",
            "ಹಣ ಈಗಾಗಲೇ ಕಳೆದುಹೋಗಿದ್ದರೆ, ತಕ್ಷಣ 1930 ಕ್ಕೆ ಕರೆ ಮಾಡಿ ಮತ್ತು cybercrime.gov.in ನಲ್ಲಿ ವರದಿ ಮಾಡಿ.",
        ),
    ]

    gemini = GeminiClient()
    gemini_status: Literal["completed", "unavailable", "failed"] = "unavailable"
    summary_text = default_summary
    actions = default_actions

    if evidence_list:
        payload = {
            "overall_assessment": overall,
            "findings": [f.model_dump() for f in findings],
            "entities": {k: sorted(v) for k, v in entities.items()},
        }
        ai_res, gemini_status = await gemini.generate_structured(
            system_instruction=(
                "Summarise these structured fraud investigation findings clearly for a non-technical user. "
                "Do not invent facts or claim external verification that did not happen."
            ),
            evidence_payload=str(payload),
            output_language=language,
            schema_model=GeminiCorrelationSummary,
        )
        if isinstance(ai_res, GeminiCorrelationSummary):
            summary_text = ai_res.investigation_summary
            if ai_res.recommended_next_steps:
                actions = ai_res.recommended_next_steps

    return InvestigationCorrelationResponse(
        case_id=str(case_data["id"]),
        case_ref=str(case_data["case_ref"]),
        generated_at=datetime.now(timezone.utc).isoformat(),
        output_language=language,
        overall_assessment=overall,
        evidence_count=len(evidence_list),
        extracted_entities={k: sorted(v) for k, v in entities.items()},
        findings=findings,
        relationships=relationships,
        summary=summary_text,
        recommended_actions=actions,
        gemini_status=gemini_status,
    )
