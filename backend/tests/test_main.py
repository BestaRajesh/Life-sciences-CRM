import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.app.database import Base, get_db
from backend.app.services.ai_service import process_interaction_text

# Create test SQLite database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="module")
def db():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    # Seed default data for test
    from backend.app.services.interaction_service import seed_database
    seed_database(db)
    
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="module")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()

def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "Healthy"

def test_auth_login_rep(client):
    # Test standard medical rep login
    response = client.post(
        "/api/auth/login",
        data={"username": "rep@spheronix.com", "password": "rep123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "Medical Representative"

def test_list_hcps(client):
    # Log in
    login_resp = client.post(
        "/api/auth/login",
        data={"username": "rep@spheronix.com", "password": "rep123"}
    )
    token = login_resp.json()["access_token"]
    
    # Call list hcps
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/hcps", headers=headers)
    assert response.status_code == 200
    hcps = response.json()
    assert len(hcps) >= 4
    assert hcps[0]["name"] == "Dr. Sharma"

def test_ai_extraction_workflow():
    transcript = "I met Dr. Sharma today at Apollo Hospital. We discussed CardioPlus. He appreciated its safety profile. Distributed 2 sample packs and scheduled next month follow-up."
    result = process_interaction_text(transcript)
    
    entities = result["extracted_entities"]
    assert entities["doctor_name"] == "Dr. Sharma"
    assert entities["hospital"] == "Apollo Hospital"
    assert "CardioPlus" in entities["products_discussed"]
    assert result["sentiment"] == "Positive"
    assert len(result["recommendations"]["recommended_scientific_material"]) > 0
