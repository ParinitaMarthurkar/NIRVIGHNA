from fastapi import Depends, Header, Request
from app.core.config import Settings, get_settings
from app.core.database import LocalCaseStore
from app.core.security import rate_limiter

_store: LocalCaseStore | None = None


def get_case_store() -> LocalCaseStore:
    global _store
    if _store is None:
        _store = LocalCaseStore()
    return _store


def enforce_rate_limit(request: Request) -> None:
    rate_limiter.check(request)


def get_workspace_owner(
    x_workspace_id: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> str:
    """Resolve the current workspace owner ID.

    When Supabase Auth is configured, JWT verification will supply the user UUID.
    In local mode (without Supabase credentials), scopes records to X-Workspace-Id
    or 'local-workspace' without claiming authenticated user identity.
    """
    if settings.supabase_configured and x_workspace_id:
        return x_workspace_id.strip()[:64]
    if x_workspace_id and x_workspace_id.strip():
        return x_workspace_id.strip()[:64]
    return "local-workspace"
