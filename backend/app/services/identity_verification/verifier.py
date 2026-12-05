from datetime import datetime, timezone
from typing import Literal
from urllib.parse import urlparse
from pydantic import BaseModel, Field
from app.schemas.common import LanguageCode

VerificationStatus = Literal[
    "verified",
    "inconsistent",
    "suspicious",
    "unable_to_verify",
]

FREE_EMAIL_PROVIDERS = {
    "gmail.com",
    "yahoo.com",
    "yahoo.co.in",
    "outlook.com",
    "hotmail.com",
    "rediffmail.com",
    "proton.me",
    "protonmail.com",
}

# Verified reference registry of major Indian institutions and official domains.
OFFICIAL_INSTITUTIONS: list[dict[str, object]] = [
    {
        "aliases": ["sbi", "state bank of india"],
        "official_name": "State Bank of India",
        "official_domains": ["sbi.co.in", "onlinesbi.sbi"],
        "source_url": "https://sbi.co.in/",
    },
    {
        "aliases": ["hdfc", "hdfc bank"],
        "official_name": "HDFC Bank",
        "official_domains": ["hdfcbank.com"],
        "source_url": "https://www.hdfcbank.com/",
    },
    {
        "aliases": ["icici", "icici bank"],
        "official_name": "ICICI Bank",
        "official_domains": ["icicibank.com"],
        "source_url": "https://www.icicibank.com/",
    },
    {
        "aliases": ["axis", "axis bank"],
        "official_name": "Axis Bank",
        "official_domains": ["axisbank.com"],
        "source_url": "https://www.axisbank.com/",
    },
    {
        "aliases": ["rbi", "reserve bank of india"],
        "official_name": "Reserve Bank of India",
        "official_domains": ["rbi.org.in"],
        "source_url": "https://www.rbi.org.in/",
    },
    {
        "aliases": ["npci", "national payments corporation of india"],
        "official_name": "National Payments Corporation of India (NPCI)",
        "official_domains": ["npci.org.in"],
        "source_url": "https://www.npci.org.in/",
    },
    {
        "aliases": ["uidai", "aadhaar"],
        "official_name": "Unique Identification Authority of India (UIDAI)",
        "official_domains": ["uidai.gov.in"],
        "source_url": "https://uidai.gov.in/",
    },
    {
        "aliases": ["income tax", "income tax india", "epfo"],
        "official_name": "Income Tax Department / Government of India",
        "official_domains": ["incometax.gov.in", "epfindia.gov.in"],
        "source_url": "https://www.incometax.gov.in/",
    },
]


class IdentityVerificationResponse(BaseModel):
    organisation_name: str
    classification: VerificationStatus
    official_match_name: str | None = None
    official_domains: list[str] = Field(default_factory=list)
    source_reference: str | None = None
    verified_at: str
    findings: list[str]
    output_language: LanguageCode


def _extract_host(url_or_domain: str) -> str:
    raw = url_or_domain.strip().lower()
    if not raw:
        return ""
    if "://" not in raw:
        raw = f"https://{raw}"
    return (urlparse(raw).hostname or "").lower()


def _matches_domain(host: str, official_domains: list[str]) -> bool:
    if not host:
        return False
    return any(host == dom or host.endswith(f".{dom}") for dom in official_domains)


def verify_identity(
    organisation_name: str,
    representative_name: str = "",
    website: str = "",
    email: str = "",
    phone: str = "",
    language: LanguageCode = "en",
) -> IdentityVerificationResponse:
    org_clean = organisation_name.strip()
    org_lower = org_clean.lower()
    now_iso = datetime.now(timezone.utc).isoformat()

    matched_inst = None
    for inst in OFFICIAL_INSTITUTIONS:
        aliases: list[str] = inst["aliases"]  # type: ignore[assignment]
        if any(alias in org_lower for alias in aliases):
            matched_inst = inst
            break

    website_host = _extract_host(website)
    email_domain = email.strip().lower().split("@", 1)[1] if "@" in email else ""

    findings: list[str] = []
    classification: VerificationStatus = "unable_to_verify"

    if matched_inst:
        official_domains: list[str] = matched_inst["official_domains"]  # type: ignore[assignment]
        official_name: str = matched_inst["official_name"]  # type: ignore[assignment]
        source_url: str = matched_inst["source_url"]  # type: ignore[assignment]

        domain_ok = _matches_domain(website_host, official_domains) if website_host else None
        email_ok = _matches_domain(email_domain, official_domains) if email_domain else None

        if email_domain in FREE_EMAIL_PROVIDERS:
            classification = "suspicious"
            findings.append(
                _loc(
                    language,
                    f"Claimed representative uses a free webmail address (@{email_domain}) instead of an official {official_name} domain.",
                    f"प्रतिनिधि आधिकारिक {official_name} डोमेन के बजाय मुफ्त ईमेल (@{email_domain}) का उपयोग कर रहा है।",
                    f"ಪ್ರತಿನಿಧಿ ಅಧಿಕೃತ {official_name} ಡೊಮೇನ್ ಬದಲಿಗೆ ಉಚಿತ ಇಮೇಲ್ (@{email_domain}) ಬಳಸುತ್ತಿದ್ದಾರೆ.",
                )
            )
        elif domain_ok is False or email_ok is False:
            classification = "inconsistent"
            findings.append(
                _loc(
                    language,
                    f"Submitted domain/email does not match official {official_name} domains ({', '.join(official_domains)}).",
                    f"दिया गया डोमेन/ईमेल आधिकारिक {official_name} डोमेन ({', '.join(official_domains)}) से मेल नहीं खाता।",
                    f"ನೀಡಿದ ಡೊಮೇನ್/ಇಮೇಲ್ ಅಧಿಕೃತ {official_name} ಡೊಮೇನ್ ({', '.join(official_domains)}) ಜೊತೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ.",
                )
            )
        elif domain_ok is True or email_ok is True:
            classification = "verified"
            findings.append(
                _loc(
                    language,
                    f"Submitted domain/email matches the official {official_name} domain.",
                    f"दिया गया डोमेन/ईमेल आधिकारिक {official_name} डोमेन से मेल खाता है।",
                    f"ನೀಡಿದ ಡೊಮೇನ್/ಇಮೇಲ್ ಅಧಿಕೃತ {official_name} ಡೊಮೇನ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.",
                )
            )
        else:
            classification = "unable_to_verify"
            findings.append(
                _loc(
                    language,
                    f"Matched {official_name} in reference registry, but no website or email was supplied to compare.",
                    f"संदर्भ रजिस्ट्री में {official_name} मिला, लेकिन तुलना के लिए वेबसाइट या ईमेल नहीं दिया गया।",
                    f"ಉಲ್ಲೇಖ ನೋಂದಣಿಯಲ್ಲಿ {official_name} ಕಂಡುಬಂದಿದೆ, ಆದರೆ ಹೋಲಿಕೆಗೆ ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಇಮೇಲ್ ನೀಡಿಲ್ಲ.",
                )
            )

        return IdentityVerificationResponse(
            organisation_name=org_clean,
            classification=classification,
            official_match_name=official_name,
            official_domains=official_domains,
            source_reference=source_url,
            verified_at=now_iso,
            findings=findings,
            output_language=language,
        )

    # Unknown / unlisted organisation
    if email_domain in FREE_EMAIL_PROVIDERS and org_clean:
        classification = "suspicious"
        findings.append(
            _loc(
                language,
                f"Organisation '{org_clean}' is not in NIRVIGHNA's verified registry, and the email uses a free webmail provider (@{email_domain}).",
                f"संगठन '{org_clean}' सत्यापित रजिस्ट्री में नहीं है, और ईमेल मुफ्त प्रदाता (@{email_domain}) का उपयोग करता है।",
                f"'{org_clean}' ಸಂಸ್ಥೆಯು ಪರಿಶೀಲಿತ ನೋಂದಣಿಯಲ್ಲಿಲ್ಲ, ಮತ್ತು ಇಮೇಲ್ ಉಚಿತ ಸೇವೆಯನ್ನು (@{email_domain}) ಬಳಸುತ್ತದೆ.",
            )
        )
    else:
        classification = "unable_to_verify"
        findings.append(
            _loc(
                language,
                f"'{org_clean}' could not be verified against NIRVIGHNA's official institution registry. Unverified does not automatically mean fraudulent.",
                f"'{org_clean}' को आधिकारिक रजिस्ट्री से सत्यापित नहीं किया जा सका। असत्यापित होने का अर्थ स्वतः धोखाधड़ी नहीं है।",
                f"'{org_clean}' ಅನ್ನು ಅಧಿಕೃತ ನೋಂದಣಿಯಿಂದ ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಅಪರಿಶೀಲಿತ ಎಂದರೆ ವಂಚನೆ ಎಂದು ಅರ್ಥವಲ್ಲ.",
            )
        )

    return IdentityVerificationResponse(
        organisation_name=org_clean,
        classification=classification,
        verified_at=now_iso,
        findings=findings,
        output_language=language,
    )


def _loc(lang: LanguageCode, en: str, hi: str, kn: str) -> str:
    if lang == "hi":
        return hi
    if lang == "kn":
        return kn
    return en
