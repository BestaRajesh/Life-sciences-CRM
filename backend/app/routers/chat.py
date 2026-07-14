from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app import models, schemas, auth
from backend.app.services import ai_service

router = APIRouter(prefix="/api/chat", tags=["AI Chat"])

@router.post("", response_model=schemas.ChatResponse)
def handle_chat_message(
    payload: schemas.ChatInput,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # 1. Save user message to database
    user_msg = models.ChatMessage(
        session_id=payload.session_id,
        role="user",
        message=payload.message
    )
    db.add(user_msg)
    db.commit()

    # 2. Retrieve conversation history to pass as context (if needed)
    history = db.query(models.ChatMessage).filter(
        models.ChatMessage.session_id == payload.session_id
    ).order_by(models.ChatMessage.timestamp.asc()).all()
    
    # We can concatenate history for a context prompt or just pass the latest message
    # Let's concatenate the last 4 messages to feed context to LangGraph raw_input
    context_msgs = []
    for h in history[-6:]:
        role_label = "Rep" if h.role == "user" else "AI"
        context_msgs.append(f"{role_label}: {h.message}")
    context_text = "\n".join(context_msgs)

    # 3. Process with LangGraph workflow
    try:
        result_state = ai_service.process_interaction_text(context_text, payload.hcp_id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LangGraph execution failed: {str(e)}"
        )

    # 4. Save AI response to database
    ai_reply = result_state.get("reply", "I'm sorry, I encountered an issue processing that.")
    ai_msg = models.ChatMessage(
        session_id=payload.session_id,
        role="assistant",
        message=ai_reply
    )
    db.add(ai_msg)
    db.commit()

    # 5. Build and return structured response
    extracted = result_state.get("extracted_entities", {})
    # Convert extracted dict to ExtractedEntities schema format
    extracted_schema = schemas.ExtractedEntities(
        doctor_name=extracted.get("doctor_name"),
        hospital=extracted.get("hospital"),
        specialty=extracted.get("specialty"),
        products_discussed=extracted.get("products_discussed", []),
        discussion_topics=extracted.get("discussion_topics", []),
        samples_distributed=extracted.get("samples_distributed"),
        feedback=extracted.get("feedback"),
        follow_up_date=extracted.get("follow_up_date"),
        objections=extracted.get("objections", [])
    )

    return schemas.ChatResponse(
        session_id=payload.session_id,
        reply=ai_reply,
        extracted_entities=extracted_schema,
        sentiment=result_state.get("sentiment", "Neutral"),
        compliance_alerts=result_state.get("compliance_alerts", []),
        recommendations=result_state.get("recommendations"),
        validation_errors=result_state.get("validation_errors", [])
    )

@router.get("/history/{session_id}", response_model=List[schemas.ChatMessageOut])
def get_chat_history(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    history = db.query(models.ChatMessage).filter(
        models.ChatMessage.session_id == session_id
    ).order_by(models.ChatMessage.timestamp.asc()).all()
    return history
