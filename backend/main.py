import os

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.staticfiles import StaticFiles

from backend.app.api import auth, defects, history
from backend.app.utils.db import init_db

app = FastAPI(
    title="Tunnel Defect Analysis System",
    description="API for analyzing tunnel defects using vision models and RAG",
    version="1.0.0"
)
os.makedirs("avatars", exist_ok=True)
app.mount("/api/images", StaticFiles(directory="./uploads"), name="images")
app.mount("/api/avatars", StaticFiles(directory="./avatars"), name="avatars")
# CORS middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(defects.router, prefix="/api/defects", tags=["Defect Analysis"])
app.include_router(history.router, prefix="/api/history", tags=["History"])

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    await init_db()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)