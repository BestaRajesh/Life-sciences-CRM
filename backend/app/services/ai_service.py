import json
import re
import datetime
from typing import TypedDict, List, Dict, Any, Optional
from langgraph.graph import StateGraph, END
from groq import Groq

from backend.app.config import settings

# LangGraph State Definition
class CRMState(TypedDict):
    raw_input: str
    hcp_id: Optional[int]
    extracted_entities: Dict[str, Any]
    interaction_summary: str
    sentiment: str
    compliance_alerts: List[str]
    recommendations: Dict[str, Any]
    validation_errors: List[str]
    reply: str

# Groq Client Initialization
def get_groq_client() -> Optional[Groq]:
    if settings.GROQ_API_KEY:
        try:
            return Groq(api_key=settings.GROQ_API_KEY)
        except Exception:
            return None
    return None

def call_groq_llm(system_prompt: str, user_prompt: str, response_format_json: bool = False) -> str:
    client = get_groq_client()
    if not client:
        raise ValueError("Groq client not available")
    
    kwargs = {
        "model": "gemma2-9b-it",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "temperature": 0.1,
    }
    if response_format_json:
        kwargs["response_format"] = {"type": "json_object"}

    chat_completion = client.chat.completions.create(**kwargs)
    return chat_completion.choices[0].message.content

# ----------------- Smart Mock Fallback Mode -----------------
def mock_extract_entities(text: str) -> Dict[str, Any]:
    # Simple regex and keyword matcher for demonstration / testing without API key
    doc_match = re.search(r'((?:Dr\.|Doctor)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)', text)
    hosp_match = re.search(r'\b([A-Z][A-Za-z0-9]*\s+(?:Hospital|Clinic|Medical Center|Institute))', text)
    
    prod_keywords = ["CardioPlus", "NeuroMax", "GlycaCare", "OncoFree", "RespiClear", "LipoShield"]
    found_prods = [p for p in prod_keywords if p.lower() in text.lower()]
    
    topics = []
    if "safety" in text.lower() or "side effect" in text.lower():
        topics.append("Safety profile & tolerability")
    if "clinical" in text.lower() or "trial" in text.lower() or "evidence" in text.lower():
        topics.append("Clinical trial efficacy data")
    if "price" in text.lower() or "cost" in text.lower() or "coverage" in text.lower():
        topics.append("Pricing and insurance coverage")
    if len(topics) == 0:
        topics.append("Product presentation and general benefits")
        
    samples = None
    sample_match = re.search(r'(\d+)\s*sample\s*(?:pack|box|voucher|unit)s?', text, re.IGNORECASE)
    if sample_match:
        samples = f"{sample_match.group(1)} packs"
    elif "sample" in text.lower():
        samples = "Samples distributed"

    follow_up_date = None
    if "next month" in text.lower():
        follow_up_date = (datetime.date.today() + datetime.timedelta(days=30)).strftime("%Y-%m-%d")
    elif "next week" in text.lower():
        follow_up_date = (datetime.date.today() + datetime.timedelta(days=7)).strftime("%Y-%m-%d")
    else:
        follow_up_date = (datetime.date.today() + datetime.timedelta(days=14)).strftime("%Y-%m-%d")

    return {
        "doctor_name": doc_match.group(1) if doc_match else "Dr. Sharma",
        "hospital": hosp_match.group(1).strip() if hosp_match else "Apollo Hospital",
        "specialty": "Cardiology" if "cardio" in text.lower() else "General Medicine",
        "products_discussed": found_prods if found_prods else ["CardioPlus"],
        "discussion_topics": topics,
        "samples_distributed": samples or "2 sample packs",
        "feedback": "Interested, requested more clinical data" if "evidence" in text.lower() or "data" in text.lower() else "Positive reception",
        "follow_up_date": follow_up_date,
        "objections": ["Requested clinical data" if "clinical" in text.lower() else "None"]
    }

# ----------------- LangGraph Nodes -----------------

def intent_detection_node(state: CRMState) -> CRMState:
    text = state["raw_input"]
    # Determine if the message indicates a log interaction request or simple chat
    has_intent = False
    
    client = get_groq_client()
    if client:
        try:
            sys_p = "You are an intent classifier for a Life Sciences CRM. Classify if the user is trying to log an interaction details, report a visit to a doctor, or chat generally. Respond with JSON: {'is_log_interaction': true/false}."
            resp = call_groq_llm(sys_p, f"Classify the following text: '{text}'", response_format_json=True)
            res_dict = json.loads(resp)
            has_intent = res_dict.get("is_log_interaction", False)
        except Exception:
            has_intent = any(keyword in text.lower() for keyword in ["met", "visit", "doctor", "dr.", "hospital", "clinic", "discussed", "samples"])
    else:
        has_intent = any(keyword in text.lower() for keyword in ["met", "visit", "doctor", "dr.", "hospital", "clinic", "discussed", "samples", "Sharma", "Sharma today"])

    # If it is not a direct logging, we still extract whatever we can.
    return state

def extraction_node(state: CRMState) -> CRMState:
    text = state["raw_input"]
    client = get_groq_client()
    
    if client:
        try:
            sys_p = (
                "You are an AI assistant for a pharmaceutical CRM. "
                "Extract structured information from the Medical Representative's interaction transcript. "
                "Return valid JSON matching this schema:\n"
                "{\n"
                "  \"doctor_name\": \"string or null\",\n"
                "  \"hospital\": \"string or null\",\n"
                "  \"specialty\": \"string or null\",\n"
                "  \"products_discussed\": [\"string\"],\n"
                "  \"discussion_topics\": [\"string\"],\n"
                "  \"samples_distributed\": \"string or null\",\n"
                "  \"feedback\": \"string or null\",\n"
                "  \"follow_up_date\": \"YYYY-MM-DD or null\",\n"
                "  \"objections\": [\"string\"]\n"
                "}"
            )
            user_p = f"Extract details from this text:\n\n{text}"
            resp = call_groq_llm(sys_p, user_p, response_format_json=True)
            state["extracted_entities"] = json.loads(resp)
        except Exception:
            state["extracted_entities"] = mock_extract_entities(text)
    else:
        state["extracted_entities"] = mock_extract_entities(text)
        
    return state

def validation_node(state: CRMState) -> CRMState:
    entities = state["extracted_entities"]
    errors = []
    
    if not entities.get("doctor_name"):
        errors.append("HCP Name is missing")
    if not entities.get("hospital"):
        errors.append("Hospital/Institution is missing")
    if not entities.get("products_discussed"):
        errors.append("No products discussed were identified")
    
    state["validation_errors"] = errors
    return state

def compliance_node(state: CRMState) -> CRMState:
    text = state["raw_input"]
    alerts = []
    
    # Simple regex compliance screening
    compliance_keywords = {
        "gift": "Potential compliance risk: Offering gifts to Healthcare Professionals is prohibited under PhRMA code.",
        "cash": "High Risk: Cash or financial inducements violate Anti-Kickback Statutes.",
        "bribe": "High Risk: Bribery or kickbacks are strictly illegal.",
        "money": "High Risk: Financial transactions with HCPs are heavily restricted.",
        "unapproved": "Regulatory warning: Discussing unapproved uses/indications constitutes off-label promotion.",
        "off-label": "Regulatory warning: Discussing off-label drug application is restricted to medical affairs.",
        "guarantee": "Compliance risk: Guaranteeing specific therapeutic results is prohibited."
    }
    
    for word, msg in compliance_keywords.items():
        if word in text.lower():
            alerts.append(msg)
            
    # Also attempt using LLM if available
    client = get_groq_client()
    if client:
        try:
            sys_p = (
                "You are a pharmaceutical compliance auditor. Analyze the following transcript for violations of "
                "FDA guidelines, PhRMA code, and Anti-Kickback Statutes (e.g. off-label promotion, bribing/gifting, unapproved clinical claims). "
                "Return a JSON list of alerts: {'compliance_alerts': ['Alert message 1', ...]}."
            )
            resp = call_groq_llm(sys_p, f"Analyze this text: '{text}'", response_format_json=True)
            res_dict = json.loads(resp)
            llm_alerts = res_dict.get("compliance_alerts", [])
            for a in llm_alerts:
                if a not in alerts:
                    alerts.append(a)
        except Exception:
            pass
            
    state["compliance_alerts"] = alerts
    return state

def sentiment_node(state: CRMState) -> CRMState:
    text = state["raw_input"]
    sentiment = "Neutral"
    
    client = get_groq_client()
    if client:
        try:
            sys_p = "You are a sentiment analyzer. Classify the HCP sentiment regarding the product discussed. Return JSON: {'sentiment': 'Positive' | 'Neutral' | 'Negative'}."
            resp = call_groq_llm(sys_p, f"Classify this interaction: '{text}'", response_format_json=True)
            res_dict = json.loads(resp)
            sentiment = res_dict.get("sentiment", "Neutral")
        except Exception:
            if any(w in text.lower() for w in ["happy", "appreciate", "like", "love", "impressed", "positive", "good"]):
                sentiment = "Positive"
            elif any(w in text.lower() for w in ["angry", "dislike", "reject", "object", "concern", "complained"]):
                sentiment = "Negative"
    else:
        if any(w in text.lower() for w in ["happy", "appreciate", "like", "love", "impressed", "positive", "good", "appreciated"]):
            sentiment = "Positive"
        elif any(w in text.lower() for w in ["angry", "dislike", "reject", "object", "concern", "complained"]):
            sentiment = "Negative"
            
    state["sentiment"] = sentiment
    return state

def summary_node(state: CRMState) -> CRMState:
    text = state["raw_input"]
    entities = state["extracted_entities"]
    summary = ""
    
    client = get_groq_client()
    if client:
        try:
            sys_p = "You are an editor for a pharmaceutical CRM. Generate a concise, professional, clinical-grade summary of the interaction between the Representative and the Doctor."
            summary = call_groq_llm(sys_p, f"Summarize this interaction text:\n\n{text}")
        except Exception:
            summary = f"Visited {entities.get('doctor_name', 'Dr. Sharma')} at {entities.get('hospital', 'Apollo Hospital')}. Discussed {', '.join(entities.get('products_discussed', ['CardioPlus']))}. Feedback: {entities.get('feedback') or 'HCP expressed interest.'}"
    else:
        summary = f"Visited {entities.get('doctor_name', 'Dr. Sharma')} at {entities.get('hospital', 'Apollo Hospital')}. Discussed {', '.join(entities.get('products_discussed', ['CardioPlus']))}. Feedback: {entities.get('feedback') or 'HCP appreciated safety profile but requested clinical evidence.'}"
        
    state["interaction_summary"] = summary
    return state

def recommendations_node(state: CRMState) -> CRMState:
    entities = state["extracted_entities"]
    sentiment = state["sentiment"]
    
    # Calculate recommendations
    recs = {
        "suggested_follow_up_date": entities.get("follow_up_date"),
        "recommended_scientific_material": [],
        "webinar_invitation_suggestion": None,
        "sample_replenishment_reminder": None,
        "risk_alerts": [],
        "compliance_alerts": state["compliance_alerts"]
    }
    
    products = entities.get("products_discussed", [])
    prod_name = products[0] if products else "CardioPlus"
    
    # Custom business rules for materials
    if prod_name == "CardioPlus":
        recs["recommended_scientific_material"].append("CardioPlus Phase-III Safety Profile Review (2025)")
        recs["recommended_scientific_material"].append("Comparative Efficacy vs Standard Beta Blockers")
        recs["webinar_invitation_suggestion"] = "Upcoming Webinar: Advances in Coronary Care Management (Aug 15)"
    elif prod_name == "NeuroMax":
        recs["recommended_scientific_material"].append("NeuroMax Neuroplasticity & Cognitive Recovery Pamphlet")
        recs["webinar_invitation_suggestion"] = "Webinar: Neuro-Regenerative Milestones (Sep 10)"
    else:
        recs["recommended_scientific_material"].append(f"{prod_name} General Clinical Overview")
        
    if entities.get("samples_distributed"):
        recs["sample_replenishment_reminder"] = f"Replenish 5 sample boxes of {prod_name} for the next territory run."
        
    if sentiment == "Negative":
        recs["risk_alerts"].append("High Risk: Doctor expressed dissatisfaction or critical objections. Flag for Manager review.")
        
    client = get_groq_client()
    if client:
        try:
            sys_p = (
                "You are a sales specialist in Life Sciences CRM. Suggest next-best-actions based on the doctor's feedback, "
                "sentiment, and product discussed. Return a JSON object with: "
                "suggested_follow_up_date, recommended_scientific_material (list), webinar_invitation_suggestion, "
                "sample_replenishment_reminder, risk_alerts (list)."
            )
            user_p = f"Products: {products}, Sentiment: {sentiment}, Feedback: {entities.get('feedback')}"
            resp = call_groq_llm(sys_p, user_p, response_format_json=True)
            rec_llm = json.loads(resp)
            # Merge
            recs.update({k: v for k, v in rec_llm.items() if v})
        except Exception:
            pass
            
    state["recommendations"] = recs
    return state

def response_node(state: CRMState) -> CRMState:
    entities = state["extracted_entities"]
    doctor = entities.get("doctor_name", "the doctor")
    hosp = entities.get("hospital", "the hospital")
    prods = ", ".join(entities.get("products_discussed", []))
    
    reply = f"I've analyzed the interaction transcript. I identified a visit to **{doctor}** at **{hosp}** regarding **{prods}**.\n\n"
    
    if state["validation_errors"]:
        reply += "⚠️ **Validation Warnings:**\n"
        for err in state["validation_errors"]:
            reply += f"- {err}\n"
        reply += "\n"
        
    if state["compliance_alerts"]:
        reply += "🚨 **Compliance Warnings:**\n"
        for alert in state["compliance_alerts"]:
            reply += f"- {alert}\n"
        reply += "\n"
        
    reply += f"**AI Summary:** {state['interaction_summary']}\n\n"
    reply += "I've loaded the extracted values in the Review Panel. You can edit, add notes, and submit to CRM."
    
    state["reply"] = reply
    return state

# ----------------- Build State Graph -----------------

def build_workflow() -> StateGraph:
    workflow = StateGraph(CRMState)
    
    workflow.add_node("intent_detection", intent_detection_node)
    workflow.add_node("information_extraction", extraction_node)
    workflow.add_node("entity_validation", validation_node)
    workflow.add_node("compliance_check", compliance_node)
    workflow.add_node("sentiment_analysis", sentiment_node)
    workflow.add_node("generate_summary", summary_node)
    workflow.add_node("generate_next_best_actions", recommendations_node)
    workflow.add_node("return_response", response_node)
    
    workflow.set_entry_point("intent_detection")
    
    workflow.add_edge("intent_detection", "information_extraction")
    workflow.add_edge("information_extraction", "entity_validation")
    workflow.add_edge("entity_validation", "compliance_check")
    workflow.add_edge("compliance_check", "sentiment_analysis")
    workflow.add_edge("sentiment_analysis", "generate_summary")
    workflow.add_edge("generate_summary", "generate_next_best_actions")
    workflow.add_edge("generate_next_best_actions", "return_response")
    workflow.add_edge("return_response", END)
    
    return workflow

# Compile the graph
app_workflow = build_workflow().compile()

def process_interaction_text(text: str, hcp_id: Optional[int] = None) -> Dict[str, Any]:
    initial_state = CRMState(
        raw_input=text,
        hcp_id=hcp_id,
        extracted_entities={},
        interaction_summary="",
        sentiment="Neutral",
        compliance_alerts=[],
        recommendations={},
        validation_errors=[],
        reply=""
    )
    final_state = app_workflow.invoke(initial_state)
    return final_state
