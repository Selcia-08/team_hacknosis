"""
Main FastAPI application for the Fair Dispatch System.
Algorithm service for fair delivery assignment with explainability.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from app.api import routes, transparency_routes
from app.services.database_service import DatabaseService
from app.services.weather_service import WeatherService
from app.services.cache_service import CacheService
from app.services.offline_data_service import OfflineDataService


# Initialize services
db_service = DatabaseService()
weather_service = WeatherService()
cache_service = CacheService()
offline_service = OfflineDataService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager for startup and shutdown events.
    Handles connection setup and cleanup for all services.
    """
    # Startup
    print("🚀 Starting Fair Dispatch Algorithm Service...")
    
    # Database connection
    db_connected = False
    try:
        await db_service.connect()
        db_connected = True
        print("✅ Database connected")
    except Exception as e:
        print(f"⚠️  Database connection failed: {e}")
        if offline_service.is_available:
            print("✅ Offline mode enabled - using JSON data")
        else:
            print("❌ No offline data available - service will have limited functionality")
    
    try:
        # Connect to Redis
        await cache_service.connect()
    except Exception as e:
        print(f"⚠️  Redis connection failed: {e}")
        print("   Caching will be disabled")
    
    # Check weather service
    if weather_service.enabled:
        print("✅ Weather service enabled")
    else:
        print("⚠️  Weather service disabled (no API key)")
    
    # Inject services into route modules
    routes.db_service = db_service
    routes.weather_service = weather_service
    routes.cache_service = cache_service
    routes.offline_service = offline_service
    
    transparency_routes.db_service = db_service
    transparency_routes.cache_service = cache_service
    transparency_routes.offline_service = offline_service
    
    print("✅ Fair Dispatch Algorithm Service ready")
    print("📊 Algorithm Features:")
    print("   - Multi-factor scoring (8 factors)")
    print("   - Fairness tracking and balancing")
    print("   - Burnout prevention")
    print("   - Recovery and catch-up modes")
    print("   - Explainable AI with natural language")
    print("   - Weather adaptation")
    
    yield
    
    # Shutdown
    print("🛑 Shutting down Fair Dispatch Algorithm Service...")
    
    try:
        await db_service.disconnect()
    except Exception as e:
        print(f"Error disconnecting database: {e}")
    
    try:
        await cache_service.disconnect()
    except Exception as e:
        print(f"Error disconnecting cache: {e}")
    
    print("✅ Service shutdown complete")


# Create FastAPI app
app = FastAPI(
    title="Fair Dispatch Algorithm Service",
    description=(
        "AI-powered fair dispatch system that assigns delivery routes to drivers "
        "fairly while explaining its decisions transparently. "
        "\n\nFeatures multi-factor scoring, fairness tracking, burnout prevention, "
        "and explainable AI with natural language explanations."
    ),
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(routes.router)
app.include_router(transparency_routes.router)


@app.get("/")
async def root():
    """Root endpoint - service information"""
    return {
        "service": "Fair Dispatch Algorithm Service",
        "version": "1.0.0",
        "status": "running",
        "features": [
            "Multi-factor assignment scoring",
            "Fairness tracking and balancing",
            "Burnout prevention",
            "Recovery mode for overworked drivers",
            "Catch-up mode for underworked drivers",
            "Weather adaptation",
            "Explainable AI with natural language",
            "Assignment contesting",
            "Team fairness dashboard"
        ],
        "endpoints": {
            "assignments": "/api/v1/assignments/calculate",
            "batch": "/api/v1/assignments/batch",
            "fairness": "/api/v1/metrics/fairness",
            "transparency": "/api/v1/transparency/*",
            "docs": "/docs"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    health_status = {
        "status": "healthy",
        "services": {
            "api": "up",
            "database": "unknown",
            "cache": "unknown",
            "weather": "unknown"
        }
    }
    
    # Check database
    try:
        if db_service.pool:
            async with db_service.pool.acquire() as conn:
                await conn.fetchval("SELECT 1")
            health_status["services"]["database"] = "up"
        else:
            health_status["services"]["database"] = "down"
    except Exception as e:
        health_status["services"]["database"] = f"down: {str(e)}"
        health_status["status"] = "degraded"
    
    # Check cache
    try:
        if cache_service.enabled and cache_service.redis_client:
            await cache_service.redis_client.ping()
            health_status["services"]["cache"] = "up"
        else:
            health_status["services"]["cache"] = "disabled"
    except Exception as e:
        health_status["services"]["cache"] = f"down: {str(e)}"
    
    # Check weather service
    health_status["services"]["weather"] = "up" if weather_service.enabled else "disabled"
    
    return health_status


if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )
