from sqlalchemy.orm import Session
from backend.app import models, schemas
from fastapi import HTTPException, status
from typing import List, Optional
import datetime

# ----------------- Interaction Operations -----------------

def get_interaction(db: Session, interaction_id: int):
    interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Interaction with ID {interaction_id} not found"
        )
    return interaction

def get_all_interactions(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Interaction).order_by(models.Interaction.created_at.desc()).offset(skip).limit(limit).all()

def create_interaction(db: Session, interaction: schemas.InteractionCreate, created_by: str) -> models.Interaction:
    # Ensure HCP exists
    hcp = db.query(models.HCP).filter(models.HCP.id == interaction.hcp_id).first()
    if not hcp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"HCP with ID {interaction.hcp_id} does not exist"
        )
    
    db_interaction = models.Interaction(
        hcp_id=interaction.hcp_id,
        visit_date=interaction.visit_date,
        visit_type=interaction.visit_type,
        notes=interaction.notes,
        ai_summary=interaction.ai_summary,
        sentiment=interaction.sentiment,
        follow_up_date=interaction.follow_up_date,
        created_by=created_by
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

def update_interaction(db: Session, interaction_id: int, interaction: schemas.InteractionUpdate) -> models.Interaction:
    db_interaction = get_interaction(db, interaction_id)
    
    # Ensure HCP exists
    hcp = db.query(models.HCP).filter(models.HCP.id == interaction.hcp_id).first()
    if not hcp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"HCP with ID {interaction.hcp_id} does not exist"
        )

    db_interaction.hcp_id = interaction.hcp_id
    db_interaction.visit_date = interaction.visit_date
    db_interaction.visit_type = interaction.visit_type
    db_interaction.notes = interaction.notes
    db_interaction.ai_summary = interaction.ai_summary
    db_interaction.sentiment = interaction.sentiment
    db_interaction.follow_up_date = interaction.follow_up_date
    
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

def delete_interaction(db: Session, interaction_id: int):
    db_interaction = get_interaction(db, interaction_id)
    db.delete(db_interaction)
    db.commit()
    return {"message": f"Interaction with ID {interaction_id} deleted successfully"}

# ----------------- Seed Database Helper -----------------

def seed_database(db: Session):
    # Check if we already seeded
    if db.query(models.HCP).count() > 0:
        return

    # Create mock HCPs
    mock_hcps = [
        models.HCP(name="Dr. Sharma", specialty="Cardiology", hospital="Apollo Hospital", territory="North Territory"),
        models.HCP(name="Dr. Patel", specialty="Pediatrics", hospital="General Hospital", territory="West Territory"),
        models.HCP(name="Dr. Iyer", specialty="Oncology", hospital="Cancer Institute", territory="South Territory"),
        models.HCP(name="Dr. Verma", specialty="Neurology", hospital="Fortis Hospital", territory="East Territory"),
    ]
    db.add_all(mock_hcps)
    
    # Create a default MR user
    from backend.app.auth import get_password_hash
    # User roles
    users = [
        models.User(email="rep@lifesciences.com", hashed_password=get_password_hash("rep123"), name="Besta Rajesh", role="Medical Representative"),
        models.User(email="manager@lifesciences.com", hashed_password=get_password_hash("manager123"), name="Sarah Manager", role="Manager"),
        models.User(email="admin@lifesciences.com", hashed_password=get_password_hash("admin123"), name="System Admin", role="Admin")
    ]
    db.add_all(users)
    db.commit()
