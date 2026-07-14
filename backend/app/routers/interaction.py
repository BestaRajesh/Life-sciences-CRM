from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app import models, schemas, auth
from backend.app.services import interaction_service, ai_service

router = APIRouter(tags=["Interactions"])

# ----------------- HCP Routes -----------------
@router.get("/api/hcps", response_model=List[schemas.HCPOut])
def list_hcps(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    return db.query(models.HCP).all()

@router.post("/api/hcps", response_model=schemas.HCPOut, status_code=status.HTTP_201_CREATED)
def create_hcp(
    hcp_in: schemas.HCPCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.RoleChecker(["Admin", "Manager"]))
):
    new_hcp = models.HCP(**hcp_in.dict())
    db.add(new_hcp)
    db.commit()
    db.refresh(new_hcp)
    return new_hcp

# ----------------- Interaction Routes -----------------
@router.get("/api/interactions", response_model=List[schemas.InteractionOut])
def list_interactions(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Retrieve all interactions (or filter if not admin/manager)
    if current_user.role in ["Admin", "Manager"]:
        return interaction_service.get_all_interactions(db)
    else:
        # Medical Reps only see their own interactions
        return db.query(models.Interaction).filter(
            models.Interaction.created_by == current_user.email
        ).order_by(models.Interaction.created_at.desc()).all()

@router.get("/api/interactions/{id}", response_model=schemas.InteractionOut)
def get_interaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    interaction = interaction_service.get_interaction(db, id)
    if current_user.role == "Medical Representative" and interaction.created_by != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this interaction"
        )
    return interaction

@router.post("/api/interactions", response_model=schemas.InteractionOut, status_code=status.HTTP_201_CREATED)
def create_interaction(
    interaction_in: schemas.InteractionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    return interaction_service.create_interaction(db, interaction_in, current_user.email)

@router.put("/api/interactions/{id}", response_model=schemas.InteractionOut)
def update_interaction(
    id: int,
    interaction_in: schemas.InteractionUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Verify owner/privilege
    existing = interaction_service.get_interaction(db, id)
    if current_user.role == "Medical Representative" and existing.created_by != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update this interaction"
        )
    return interaction_service.update_interaction(db, id, interaction_in)

@router.delete("/api/interactions/{id}", status_code=status.HTTP_200_OK)
def delete_interaction(
    id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    existing = interaction_service.get_interaction(db, id)
    if current_user.role == "Medical Representative" and existing.created_by != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to delete this interaction"
        )
    return interaction_service.delete_interaction(db, id)

# ----------------- Standalone AI Helper Endpoints -----------------

@router.post("/api/summarize", response_model=dict)
def summarize_text(
    payload: dict,
    current_user: models.User = Depends(auth.get_current_user)
):
    notes = payload.get("notes", "")
    if not notes:
        return {"summary": "No notes provided to summarize."}
        
    # Reuse LangGraph summary step or simple fallback
    state = {"raw_input": notes, "extracted_entities": {}}
    state = ai_service.summary_node(state)
    return {"summary": state.get("interaction_summary", "")}

@router.post("/api/compliance", response_model=schemas.ComplianceResponse)
def check_compliance(
    request: schemas.ComplianceRequest,
    current_user: models.User = Depends(auth.get_current_user)
):
    state = {"raw_input": request.notes, "compliance_alerts": []}
    state = ai_service.compliance_node(state)
    return schemas.ComplianceResponse(compliance_alerts=state.get("compliance_alerts", []))

@router.post("/api/recommendations", response_model=schemas.RecommendationsResponse)
def get_recommendations(
    request: schemas.RecommendationsRequest,
    current_user: models.User = Depends(auth.get_current_user)
):
    state = {
        "raw_input": request.notes,
        "extracted_entities": {
            "products_discussed": request.products_discussed,
            "follow_up_date": (models.datetime.date.today() + models.datetime.timedelta(days=30)).strftime("%Y-%m-%d")
        },
        "sentiment": request.sentiment,
        "compliance_alerts": []
    }
    state = ai_service.recommendations_node(state)
    recs = state.get("recommendations", {})
    return schemas.RecommendationsResponse(
        suggested_follow_up_date=recs.get("suggested_follow_up_date"),
        recommended_scientific_material=recs.get("recommended_scientific_material", []),
        webinar_invitation_suggestion=recs.get("webinar_invitation_suggestion"),
        sample_replenishment_reminder=recs.get("sample_replenishment_reminder"),
        risk_alerts=recs.get("risk_alerts", []),
        compliance_alerts=recs.get("compliance_alerts", [])
    )
