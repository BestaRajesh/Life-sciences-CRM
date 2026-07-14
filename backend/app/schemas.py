from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date, datetime

# Auth Schemas
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "Medical Representative"  # Admin, Manager, Medical Representative

class UserOut(BaseModel):
    id: int
    email: EmailStr
    name: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str
    email: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# HCP Schemas
class HCPBase(BaseModel):
    name: str
    specialty: str
    hospital: str
    territory: str

class HCPCreate(HCPBase):
    pass

class HCPOut(HCPBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Attachment Schemas
class AttachmentOut(BaseModel):
    id: int
    file_name: str
    file_url: str
    file_type: str
    uploaded_at: datetime

    class Config:
        from_attributes = True

# Interaction Schemas
class InteractionBase(BaseModel):
    hcp_id: int
    visit_date: date
    visit_type: str
    notes: Optional[str] = None
    ai_summary: Optional[str] = None
    sentiment: Optional[str] = None
    follow_up_date: Optional[date] = None

class InteractionCreate(InteractionBase):
    pass

class InteractionUpdate(InteractionBase):
    pass

class InteractionOut(InteractionBase):
    id: int
    created_by: str
    created_at: datetime
    hcp: Optional[HCPOut] = None
    attachments: List[AttachmentOut] = []

    class Config:
        from_attributes = True

# AI Extracted Entities
class ExtractedEntities(BaseModel):
    doctor_name: Optional[str] = None
    hospital: Optional[str] = None
    specialty: Optional[str] = None
    products_discussed: List[str] = []
    discussion_topics: List[str] = []
    samples_distributed: Optional[str] = None
    feedback: Optional[str] = None
    follow_up_date: Optional[str] = None
    objections: List[str] = []

# Chat & AI Schemas
class ChatInput(BaseModel):
    session_id: str
    message: str
    hcp_id: Optional[int] = None

class ChatMessageOut(BaseModel):
    id: int
    role: str
    message: str
    timestamp: datetime

    class Config:
        from_attributes = True

class ChatResponse(BaseModel):
    session_id: str
    reply: str
    extracted_entities: Optional[ExtractedEntities] = None
    sentiment: Optional[str] = None
    compliance_alerts: List[str] = []
    recommendations: Optional[dict] = None
    validation_errors: List[str] = []

class ComplianceRequest(BaseModel):
    notes: str

class ComplianceResponse(BaseModel):
    compliance_alerts: List[str]

class RecommendationsRequest(BaseModel):
    notes: str
    products_discussed: List[str] = []
    sentiment: str = "Neutral"

class RecommendationsResponse(BaseModel):
    suggested_follow_up_date: Optional[str] = None
    recommended_scientific_material: List[str] = []
    webinar_invitation_suggestion: Optional[str] = None
    sample_replenishment_reminder: Optional[str] = None
    risk_alerts: List[str] = []
    compliance_alerts: List[str] = []
