from contextlib import asynccontextmanager
import logging
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.config import settings
from backend.database import close_sqlite_connection, connect_to_sqlite
from backend.routers import (
    admin,
    auth,
    calculators,
    food,
    gamification,
    health,
    health_card,
    outbreak,
    pdf_export,
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(settings.SQLITE_DATABASE_PATH)), exist_ok=True)
    try:
        await connect_to_sqlite()
    except Exception as e:
        logger.exception("Failed to connect to SQLite: %s", e)
    logger.info("%s v%s started successfully", settings.APP_NAME, settings.APP_VERSION)
    yield
    await close_sqlite_connection()
    logger.info("%s shutdown complete", settings.APP_NAME)


# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered personal diet and fitness planner using medical reports",
    lifespan=lifespan,
)

# CORS middleware (never combine wildcard "*" with allow_credentials=True)
allowed_origins = settings.cors_origins_list
allow_all = "*" in allowed_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if allow_all else allowed_origins,
    allow_credentials=not allow_all,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


# Health Check endpoints (for monitoring & container probes)
@app.get("/api/health-check", tags=["system"])
@app.get("/health", tags=["system"])
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


# Register API routers
app.include_router(auth.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(food.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(calculators.router, prefix="/api")
app.include_router(gamification.router, prefix="/api")
app.include_router(pdf_export.router, prefix="/api")
app.include_router(outbreak.router, prefix="/api")
app.include_router(health_card.router, prefix="/api")

# Mount uploads directory unconditionally so uploaded food images & reports are served
UPLOAD_DIR_ABS = os.path.abspath(settings.UPLOAD_DIR)
os.makedirs(UPLOAD_DIR_ABS, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR_ABS), name="uploads")


@app.get("/", tags=["system"])
async def root():
    return {
        "message": f"{settings.APP_NAME} Backend API is running.",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
        "frontend": settings.FRONTEND_URL,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
