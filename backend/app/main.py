from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.analysis import router as analysis_router
from app.api.cases import router as cases_router
from app.api.complaints import router as complaints_router
from app.core.config import get_settings
from app.schemas.common import CapabilityStatus, HealthResponse

settings = get_settings()

app = FastAPI(
    title="NIRVIGHNA API",
    description="Backend API for NIRVIGHNA fraud detection, investigation and complaint assistance platform.",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(analysis_router)
app.include_router(cases_router)
app.include_router(complaints_router)


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="nirvighna-backend",
        version="0.2.0",
        capabilities=CapabilityStatus(
            gemini_configured=settings.gemini_configured,
            supabase_configured=settings.supabase_configured,
            safe_browsing_configured=settings.safe_browsing_configured,
            virustotal_configured=settings.virustotal_configured,
            audio_model_configured=False,
            storage_mode="supabase" if settings.supabase_configured else "local_sqlite",
        ),
    )
