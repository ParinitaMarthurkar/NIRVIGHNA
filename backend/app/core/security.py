import re
import time
from collections import defaultdict, deque
from fastapi import HTTPException, Request, status


class InMemoryRateLimiter:
    """Simple sliding-window rate limiter per client IP."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, request: Request) -> None:
        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        bucket = self._hits[client_ip]
        while bucket and now - bucket[0] > self.window_seconds:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error_code": "RATE_LIMIT_EXCEEDED",
                    "message": "Too many requests. Please wait before trying again.",
                },
            )
        bucket.append(now)


rate_limiter = InMemoryRateLimiter(max_requests=60, window_seconds=60)


def sanitize_filename(filename: str) -> str:
    """Strip path traversal and unsafe characters from uploaded filenames."""
    base = filename.replace("\\", "/").split("/")[-1]
    cleaned = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    return cleaned[:120] or "evidence_file"


def detect_sensitive_credential_warning(text: str) -> bool:
    """Detect if user text appears to contain OTP, ATM PIN, or UPI PIN sharing."""
    pattern = re.compile(
        r"\b(upi\s*pin|atm\s*pin|mpin|cvv|card\s*pin|net\s*banking\s*password)\s*[:=\-]?\s*\d{3,6}\b",
        re.IGNORECASE,
    )
    return bool(pattern.search(text))
