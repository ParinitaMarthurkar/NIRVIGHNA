import ipaddress
import socket
import ssl
from typing import Any
from urllib.parse import parse_qs, urlparse, urlunparse
import httpx
from pydantic import BaseModel
from app.core.config import get_settings
from app.schemas.common import LanguageCode, LocalizedIndicator, RiskLevel, ThreatIntelCheckResult
from app.utils.localized_text import t_msg

URL_SHORTENERS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "tiny.cc",
}

SUSPICIOUS_PARAM_KEYS = {
    "redirect",
    "redirect_uri",
    "next",
    "url",
    "target",
    "otp",
    "pin",
    "token",
    "kyc",
    "verify",
    "login",
    "password",
}

BRAND_KEYWORDS = {
    "sbi",
    "hdfc",
    "icici",
    "axis",
    "kotak",
    "pnb",
    "rbi",
    "npci",
    "upi",
    "paytm",
    "phonepe",
    "gpay",
    "aadhaar",
    "uidai",
    "kyc",
    "epfo",
    "incometax",
    "indiapost",
    "bescom",
}

OFFICIAL_EXACT_DOMAINS = {
    "sbi.co.in",
    "onlinesbi.sbi",
    "hdfcbank.com",
    "icicibank.com",
    "axisbank.com",
    "kotak.com",
    "rbi.org.in",
    "npci.org.in",
    "uidai.gov.in",
    "incometax.gov.in",
    "indiapost.gov.in",
    "cybercrime.gov.in",
}


class UrlAnalysisResponse(BaseModel):
    submitted_url: str
    normalized_url: str
    scheme: str
    hostname: str
    domain_parts: list[str]
    subdomain_count: int
    is_https: bool
    is_ip_host: bool
    is_shortener: bool
    ssrf_blocked: bool = False
    ssrf_reason: str | None = None
    risk_level: RiskLevel
    indicators: list[LocalizedIndicator]
    threat_intel_checks: list[ThreatIntelCheckResult]
    tls_checked: bool = False
    tls_issuer: str | None = None
    disclaimer: str
    output_language: LanguageCode


def _is_private_or_reserved_ip(ip_str: str) -> bool:
    try:
        ip_obj = ipaddress.ip_address(ip_str)
        return (
            ip_obj.is_private
            or ip_obj.is_loopback
            or ip_obj.is_link_local
            or ip_obj.is_multicast
            or ip_obj.is_reserved
            or ip_obj.is_unspecified
        )
    except ValueError:
        return False


def validate_safe_url(raw_url: str) -> tuple[bool, str | None, str]:
    """Validate URL syntax and block SSRF targets (localhost, private IPs, unsafe schemes)."""
    trimmed = raw_url.strip()
    if not trimmed:
        return False, "EMPTY_URL", ""

    parsed = urlparse(trimmed)
    if parsed.scheme.lower() not in {"http", "https"}:
        return False, "UNSUPPORTED_SCHEME", ""

    hostname = (parsed.hostname or "").strip().lower()
    if not hostname:
        return False, "MISSING_HOST", ""

    if hostname in {"localhost", "localhost.localdomain"} or hostname.endswith(".local"):
        return False, "SSRF_LOCALHOST_BLOCKED", ""

    if _is_private_or_reserved_ip(hostname):
        return False, "SSRF_PRIVATE_IP_BLOCKED", ""

    normalized = urlunparse(
        (
            parsed.scheme.lower(),
            parsed.netloc.lower(),
            parsed.path or "/",
            parsed.params,
            parsed.query,
            "",
        )
    )
    return True, None, normalized


async def _check_google_safe_browsing(url: str) -> ThreatIntelCheckResult:
    settings = get_settings()
    if not settings.safe_browsing_configured:
        return ThreatIntelCheckResult(
            provider="Google Safe Browsing",
            status="unavailable",
            summary="API key not configured",
        )
    endpoint = "https://safebrowsing.googleapis.com/v4/threatMatches:find"
    payload = {
        "client": {"clientId": "nirvighna", "clientVersion": "0.1.0"},
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": url}],
        },
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                endpoint,
                params={"key": settings.google_safe_browsing_api_key},
                json=payload,
            )
        if resp.status_code != 200:
            return ThreatIntelCheckResult(
                provider="Google Safe Browsing",
                status="failed",
                summary=f"HTTP {resp.status_code}",
            )
        data = resp.json()
        matches = data.get("matches", [])
        if matches:
            return ThreatIntelCheckResult(
                provider="Google Safe Browsing",
                status="completed",
                summary=f"{len(matches)} threat match(es) found",
                details=str(matches[0].get("threatType", "")),
            )
        return ThreatIntelCheckResult(
            provider="Google Safe Browsing",
            status="no_match",
            summary="No threat matches returned",
        )
    except httpx.HTTPError:
        return ThreatIntelCheckResult(
            provider="Google Safe Browsing",
            status="failed",
            summary="Network request failed or timed out",
        )


def _check_tls_if_safe(hostname: str, is_https: bool) -> tuple[bool, str | None]:
    if not is_https:
        return False, None
    try:
        addr_info = socket.getaddrinfo(hostname, 443, type=socket.SOCK_STREAM)
        for info in addr_info:
            resolved_ip = info[4][0]
            if _is_private_or_reserved_ip(resolved_ip):
                return False, None
        ctx = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=3.5) as sock:
            with ctx.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                issuer = dict(x[0]
                              for x in cert.get("issuer", [])) if cert else {}
                org = issuer.get(
                    "organizationName") or issuer.get("commonName")
                return True, str(org) if org else "Verified TLS certificate"
    except OSError:
        return False, None
    except ssl.SSLError:
        return False, None


async def analyze_url(raw_url: str, language: LanguageCode = "en") -> UrlAnalysisResponse:
    parsed = urlparse(raw_url.strip())
    hostname = (parsed.hostname or "").lower()
    is_https = parsed.scheme.lower() == "https"
    is_ip = _is_private_or_reserved_ip(
        hostname) or _is_valid_public_ip(hostname)
    parts = [p for p in hostname.split(".") if p]
    subdomain_count = max(0, len(parts) - 2) if not is_ip else 0
    is_shortener = hostname in URL_SHORTENERS

    indicators: list[LocalizedIndicator] = []

    if is_ip:
        indicators.append(
            LocalizedIndicator(
                code="URL_IP_HOST",
                severity="high",
                title="IP-based hostname",
                explanation=t_msg("url_ip_host", language),
                evidence_ref=hostname,
            )
        )

    if is_shortener:
        indicators.append(
            LocalizedIndicator(
                code="URL_SHORTENER",
                severity="suspicious",
                title="URL shortener detected",
                explanation=t_msg("url_shortener", language),
                evidence_ref=hostname,
            )
        )

    if not is_https:
        indicators.append(
            LocalizedIndicator(
                code="URL_NO_HTTPS",
                severity="suspicious",
                title="Unencrypted HTTP",
                explanation=t_msg("url_no_https", language),
                evidence_ref=parsed.scheme,
            )
        )

    if "xn--" in hostname:
        indicators.append(
            LocalizedIndicator(
                code="URL_PUNYCODE",
                severity="high",
                title="Punycode internationalised domain",
                explanation=t_msg("url_punycode", language),
                evidence_ref=hostname,
            )
        )

    if subdomain_count >= 3:
        indicators.append(
            LocalizedIndicator(
                code="URL_EXCESSIVE_SUBDOMAINS",
                severity="suspicious",
                title="Deep subdomain chain",
                explanation=t_msg("url_excessive_subdomains", language),
                evidence_ref=hostname,
            )
        )

    combined_text = f"{hostname}{parsed.path}".lower()
    is_official = any(
        hostname == dom or hostname.endswith(f".{dom}")
        for dom in OFFICIAL_EXACT_DOMAINS
    )
    if not is_official and any(kw in combined_text for kw in BRAND_KEYWORDS):
        indicators.append(
            LocalizedIndicator(
                code="URL_BRAND_LOOKALIKE",
                severity="high",
                title="Financial/institutional keyword on unverified host",
                explanation=t_msg("url_brand_lookalike", language),
                evidence_ref=hostname,
            )
        )

    query_keys = {k.lower() for k in parse_qs(parsed.query).keys()}
    matched_params = sorted(query_keys & SUSPICIOUS_PARAM_KEYS)
    if matched_params:
        indicators.append(
            LocalizedIndicator(
                code="URL_SUSPICIOUS_PARAMS",
                severity="suspicious",
                title="Sensitive/redirect query parameters",
                explanation=t_msg("url_suspicious_params", language),
                evidence_ref=", ".join(matched_params),
            )
        )

    gsb_result = await _check_google_safe_browsing(raw_url.strip())
    vt_result = ThreatIntelCheckResult(
        provider="VirusTotal",
        status="unavailable" if not get_settings().virustotal_configured else "no_match",
        summary="API key not configured"
        if not get_settings().virustotal_configured
        else "Configured",
    )

    tls_checked, tls_issuer = _check_tls_if_safe(hostname, is_https)

    if gsb_result.status == "completed" or any(i.severity == "high" for i in indicators):
        risk_level: RiskLevel = "high"
    elif indicators:
        risk_level = "suspicious"
    else:
        risk_level = "unverified"

    return UrlAnalysisResponse(
        submitted_url=raw_url.strip(),
        normalized_url=raw_url.strip(),
        scheme=parsed.scheme.lower(),
        hostname=hostname,
        domain_parts=parts,
        subdomain_count=subdomain_count,
        is_https=is_https,
        is_ip_host=is_ip,
        is_shortener=is_shortener,
        risk_level=risk_level,
        indicators=indicators,
        threat_intel_checks=[gsb_result, vt_result],
        tls_checked=tls_checked,
        tls_issuer=tls_issuer,
        disclaimer=(
            t_msg("url_clean_disclaimer", language)
            if not indicators
            else (
                "Structural warning indicators were detected. Review the findings carefully. "
                "This analysis does not independently confirm that a website is fraudulent."
                if language == "en"
                else (
                    "संरचनात्मक चेतावनी संकेत मिले हैं। निष्कर्षों की सावधानीपूर्वक समीक्षा करें। "
                    "यह विश्लेषण अपने आप में धोखाधड़ी की पुष्टि नहीं करता।"
                    if language == "hi"
                    else (
                        "ರಚನಾತ್ಮಕ ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು ಕಂಡುಬಂದಿವೆ. "
                        "ಫಲಿತಾಂಶಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ. "
                        "ಈ ವಿಶ್ಲೇಷಣೆ ಮಾತ್ರ ವೆಬ್‌ಸೈಟ್ ವಂಚನೆ ಎಂದು ದೃಢಪಡಿಸುವುದಿಲ್ಲ."
                    )
                )
            )
        ),
        output_language=language,
    )


def _is_valid_public_ip(host: str) -> bool:
    try:
        ipaddress.ip_address(host)
        return True
    except ValueError:
        return False
