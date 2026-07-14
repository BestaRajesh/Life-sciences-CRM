from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database import engine, Base, SessionLocal
from backend.app.routers import auth, interaction, chat
from backend.app.services.interaction_service import seed_database
import logging

# Configure logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("CRM-Backend")

# Initialize database tables
logger.info("Initializing database tables...")
Base.metadata.create_all(bind=engine)

# Seed database with default HCPs and Users
db = SessionLocal()
try:
    logger.info("Seeding database with default records...")
    seed_database(db)
finally:
    db.close()

app = FastAPI(
    title="AI-First CRM for Life Sciences",
    description="FastAPI Backend for HCP Interaction Management utilizing LangGraph and Groq",
    version="1.0.0"
)

# Configure CORS for React frontend (Vite defaults to port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(interaction.router)
app.include_router(chat.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to AI-First CRM API",
        "docs": "/docs",
        "status": "Healthy"
    }
