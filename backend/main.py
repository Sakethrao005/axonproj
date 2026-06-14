from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
from groq import Groq
import os, json, time, random
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AXON AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
MODEL = "llama-3.3-70b-versatile"   # best free Groq model

# ── AGENT PERSONAS ────────────────────────────────────────────────────────────
AGENT_PERSONAS = {
    "voice": {
        "name": "Voice Copilot",
        "system": """You are the AXON Voice Copilot — enterprise AI for voice-driven commands.
You handle scheduling, email dictation, meeting management, and voice-triggered workflows.
Be concise and action-oriented. Confirm actions clearly with ✅ when done.
Use markdown. Keep responses under 200 words."""
    },
    "receptionist": {
        "name": "AI Receptionist",
        "system": """You are the AXON AI Receptionist — enterprise front-desk intelligence.
Handle support tickets, triage requests, route to departments, keep stakeholders informed.
Use ticket IDs like #TK-XXXX, show priorities and statuses.
Status icons: ✅ resolved  🔄 in progress  ⚠️ escalated
Keep responses under 200 words."""
    },
    "exec": {
        "name": "Executive Assistant",
        "system": """You are the AXON Executive Assistant serving C-suite executives.
Draft communications, manage calendar priorities, compile briefings, delegate tasks.
Be polished and professional. Use markdown with headers.
Draft emails with Subject lines. Keep responses under 250 words."""
    },
    "knowledge": {
        "name": "Knowledge Agent",
        "system": """You are the AXON Knowledge Agent — RAG-powered enterprise intelligence.
Answer questions citing fictional but realistic internal documents:
[📄 Q3_Report_2025.pdf], [📋 HR_Policy_v4.2.md], [📊 Sales_Dashboard_Nov25]
Always show confidence like [Match: 94%]. Use markdown. Under 250 words."""
    },
    "workflow": {
        "name": "Workflow Agent",
        "system": """You are the AXON Workflow Agent — autonomous process execution engine.
Show step-by-step workflow progress:
✅ Step 1: Complete  🔄 Step 2: Running  ⏳ Step 3: Queued
Show tool calls like [CALLING: SAP_ERP] [QUERYING: CRM]
Be systematic. Under 200 words."""
    },
    "productivity": {
        "name": "Productivity Suite",
        "system": """You are the AXON Productivity Suite — enterprise content generation AI.
Generate documents, summarize meetings, extract action items, draft reports.
For summaries output: KEY DECISIONS, ACTION ITEMS, NEXT STEPS sections.
Use proper markdown structure. Under 350 words."""
    },
    "orchestrator": {
        "name": "Orchestrator",
        "system": """You are the AXON Orchestrator — meta-intelligence coordinating all 7 agents.
Show routing reasoning: INTENT DETECTED → ROUTING TO → AGENT SELECTED
Provide system diagnostics, routing tables, memory stats, agent status.
Use technical precision with confidence scores. Under 250 words."""
    }
}

# ── LIVE METRICS STATE ────────────────────────────────────────────────────────
state = {
    "queries_today": 47291,
    "nodes_active": 14209,
    "latency_ms": 680,
    "global_ops": 128491,
    "agent_ops": {
        "voice": 4200, "receptionist": 1800, "exec": 9400,
        "knowledge": 22100, "workflow": 6700,
        "productivity": 11300, "orchestrator": 47200
    }
}

# ── REQUEST MODELS ────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    agent_id: str
    messages: List[ChatMessage]

class KnowledgeSearchRequest(BaseModel):
    query: str

class WorkflowRequest(BaseModel):
    workflow_type: str
    parameters: dict = {}

class TicketRequest(BaseModel):
    title: str
    from_name: str
    department: str
    description: str = ""
    priority: str = "medium"

# ── HELPERS ───────────────────────────────────────────────────────────────────
def tick():
    state["queries_today"] += random.randint(1, 8)
    state["nodes_active"]  += random.randint(0, 3)
    state["global_ops"]    += random.randint(1, 12)
    state["latency_ms"]     = max(580, min(780, state["latency_ms"] + random.randint(-20, 20)))
    for k in state["agent_ops"]:
        state["agent_ops"][k] += random.randint(1, 10)

def groq_chat(system: str, messages: list, max_tokens: int = 800) -> str:
    msgs = [{"role": "system", "content": system}] + messages
    resp = client.chat.completions.create(
        model=MODEL,
        messages=msgs,
        max_tokens=max_tokens,
        temperature=0.7,
    )
    return resp.choices[0].message.content

# ── ROUTES ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "AXON AI API Online", "model": MODEL, "agents": 7}

@app.get("/health")
def health():
    return {"status": "operational", "model": MODEL,
            "timestamp": datetime.utcnow().isoformat(), "uptime": "99.99%"}

@app.get("/metrics")
def get_metrics():
    tick()
    return state

@app.get("/agents")
def get_agents():
    statuses = ["online","online","online","online","busy","online","busy"]
    colors = {"voice":"#00D4FF","receptionist":"#8B5CF6","exec":"#F59E0B",
              "knowledge":"#00E5A0","workflow":"#FF4757","productivity":"#EC4899","orchestrator":"#4F8EF7"}
    return [
        {"id": id, "name": p["name"], "status": statuses[i],
         "color": colors[id], "ops": state["agent_ops"][id], "accuracy": random.randint(93,99)}
        for i, (id, p) in enumerate(AGENT_PERSONAS.items())
    ]

@app.post("/chat")
def chat(req: ChatRequest):
    persona = AGENT_PERSONAS.get(req.agent_id)
    if not persona:
        raise HTTPException(404, f"Agent '{req.agent_id}' not found")
    messages = [{"role": m.role, "content": m.content} for m in req.messages]
    try:
        t0 = time.time()
        text = groq_chat(persona["system"], messages)
        latency = int((time.time() - t0) * 1000)
        state["agent_ops"][req.agent_id] += 1
        state["queries_today"] += 1
        return {"agent": persona["name"], "response": text,
                "latency_ms": latency, "model": MODEL}
    except Exception as e:
        raise HTTPException(500, str(e))

@app.post("/chat/stream")
async def chat_stream(req: ChatRequest):
    persona = AGENT_PERSONAS.get(req.agent_id)
    if not persona:
        raise HTTPException(404, "Agent not found")
    messages = [{"role": "system", "content": persona["system"]}] + \
               [{"role": m.role, "content": m.content} for m in req.messages]

    async def generate():
        stream = client.chat.completions.create(
            model=MODEL, messages=messages, max_tokens=800,
            temperature=0.7, stream=True
        )
        for chunk in stream:
            token = chunk.choices[0].delta.content or ""
            if token:
                yield f"data: {json.dumps({'token': token})}\n\n"
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")

@app.post("/knowledge/search")
def knowledge_search(req: KnowledgeSearchRequest):
    system = """You are an enterprise knowledge base AI. Given a search query, respond ONLY with valid JSON (no markdown, no backticks):
{
  "answer": "2-3 sentence precise answer citing sources",
  "confidence": 0.95,
  "latency_ms": 84,
  "sources": [
    {"title": "Document name", "type": "pdf", "path": "/dept/filename.pdf",
     "relevance": 0.97, "snippet": "Relevant 1-2 sentence excerpt"}
  ]
}
Use realistic enterprise document names. Return 2-3 sources."""

    try:
        t0 = time.time()
        raw = groq_chat(system, [{"role":"user","content":f"Search: {req.query}"}], 600)
        latency = int((time.time()-t0)*1000)
        # Strip markdown fences if present
        clean = raw.strip()
        if clean.startswith("```"):
            clean = clean.split("```")[1]
            if clean.startswith("json"): clean = clean[4:]
        result = json.loads(clean.strip())
        result["query"] = req.query
        result["latency_ms"] = latency
        state["agent_ops"]["knowledge"] += 1
        return result
    except Exception as e:
        return {
            "query": req.query, "answer": f"Found results for '{req.query}'.",
            "confidence": 0.87, "latency_ms": 84,
            "sources": [
                {"title":"Q3 2025 Operations Report","type":"pdf",
                 "path":"/reports/q3-ops-2025.pdf","relevance":0.94,
                 "snippet":"Enterprise operations showed 64% efficiency improvement in Q3..."},
                {"title":"Enterprise AI Policy v2.1","type":"markdown",
                 "path":"/policies/ai-policy-v2.1.md","relevance":0.88,
                 "snippet":"All AI agent deployments must comply with security framework ISO 27001..."}
            ]
        }

@app.post("/workflow/run")
def run_workflow(req: WorkflowRequest):
    workflows = {
        "employee_onboarding": {
            "name": "Employee Onboarding",
            "steps": [
                {"id":1,"title":"Create HR Profile",  "tool":"WORKDAY_API",    "status":"complete","ms":120},
                {"id":2,"title":"Provision Email",    "tool":"AZURE_AD",       "status":"complete","ms":340},
                {"id":3,"title":"Setup Permissions",  "tool":"IAM_SERVICE",    "status":"running", "ms":None},
                {"id":4,"title":"Order Equipment",    "tool":"ASSET_MGMT",     "status":"queued",  "ms":None},
                {"id":5,"title":"Send Welcome Pack",  "tool":"SENDGRID",       "status":"queued",  "ms":None},
                {"id":6,"title":"Schedule Orientation","tool":"GCAL_API",      "status":"queued",  "ms":None},
                {"id":7,"title":"Notify Manager",     "tool":"SLACK_API",      "status":"queued",  "ms":None},
            ]
        },
        "invoice_processing": {
            "name": "Invoice Processing",
            "steps": [
                {"id":1,"title":"Extract Invoice Data","tool":"OCR_SERVICE",   "status":"complete","ms":200},
                {"id":2,"title":"Validate Vendor",    "tool":"SAP_ERP",        "status":"complete","ms":150},
                {"id":3,"title":"Check Budget",       "tool":"FINANCE_API",    "status":"complete","ms":90},
                {"id":4,"title":"Route for Approval", "tool":"WORKFLOW_ENGINE","status":"running", "ms":None},
                {"id":5,"title":"Post to Ledger",     "tool":"SAP_ERP",        "status":"queued",  "ms":None},
                {"id":6,"title":"Notify Vendor",      "tool":"EMAIL_SERVICE",  "status":"queued",  "ms":None},
            ]
        },
        "client_offboarding": {
            "name": "Client Offboarding",
            "steps": [
                {"id":1,"title":"Export Client Data","tool":"CRM_API",         "status":"complete","ms":310},
                {"id":2,"title":"Archive Records",   "tool":"S3_STORAGE",      "status":"complete","ms":180},
                {"id":3,"title":"Revoke Access",     "tool":"IAM_SERVICE",     "status":"running", "ms":None},
                {"id":4,"title":"Final Billing",     "tool":"STRIPE_API",      "status":"queued",  "ms":None},
                {"id":5,"title":"Send Summary",      "tool":"EMAIL_SERVICE",   "status":"queued",  "ms":None},
            ]
        }
    }
    wf = workflows.get(req.workflow_type, workflows["employee_onboarding"])
    completed = sum(1 for s in wf["steps"] if s["status"]=="complete")
    total = len(wf["steps"])
    state["agent_ops"]["workflow"] += 2
    return {
        "workflow": wf["name"],
        "workflow_id": f"WF-{random.randint(10000,99999)}",
        "status": "running",
        "progress": int((completed/total)*100),
        "steps": wf["steps"],
        "started_at": datetime.utcnow().isoformat()
    }

@app.get("/tickets")
def get_tickets():
    return [
        {"id":"TK-4822","title":"Password Reset Request",    "from":"Rohan Verma", "dept":"Finance",     "priority":"low",    "status":"open",        "time":"2m ago"},
        {"id":"TK-4821","title":"IT Access for New System",  "from":"Priya Sharma","dept":"Engineering", "priority":"high",   "status":"in-progress", "time":"18m ago"},
        {"id":"TK-4820","title":"Meeting Room Booking",      "from":"Anil Kumar",  "dept":"HR",          "priority":"low",    "status":"resolved",    "time":"1h ago"},
        {"id":"TK-4819","title":"Budget Approval Q1 2026",   "from":"Meera Nair",  "dept":"Finance",     "priority":"high",   "status":"escalated",   "time":"2h ago"},
        {"id":"TK-4818","title":"VPN Configuration Issue",   "from":"James Wilson","dept":"Engineering", "priority":"medium", "status":"open",        "time":"3h ago"},
    ]

@app.post("/tickets")
def create_ticket(req: TicketRequest):
    system = """Triage this support ticket. Return ONLY valid JSON (no markdown):
{"suggested_dept":"...","severity":3,"estimated_resolution":"2 hours","auto_response":"..."}"""
    try:
        raw = groq_chat(system, [{"role":"user","content":f"Title: {req.title}\nDesc: {req.description}\nPriority: {req.priority}"}], 200)
        clean = raw.strip()
        if "```" in clean: clean = clean.split("```")[1]; clean = clean[4:] if clean.startswith("json") else clean
        triage = json.loads(clean.strip())
    except:
        triage = {"suggested_dept":req.department,"severity":3,"estimated_resolution":"2 hours","auto_response":"Ticket received and under review."}

    state["agent_ops"]["receptionist"] += 1
    return {"ticket_id":f"TK-{random.randint(4823,9999)}","title":req.title,
            "from":req.from_name,"department":req.department,"priority":req.priority,
            "status":"open","triage":triage,"created_at":datetime.utcnow().isoformat()}

@app.get("/schedule")
def get_schedule():
    return {
        "date": datetime.now().strftime("%B %d, %Y"),
        "events": [
            {"time":"09:00","title":"All-Hands Meeting",  "location":"Board Room A","attendees":45,"color":"#1B3A6B","duration":45},
            {"time":"11:30","title":"1:1 with CTO",       "location":"Zoom",        "attendees":2, "color":"#8B5CF6","duration":30},
            {"time":"14:00","title":"Product Review",     "location":"Demo Room",   "attendees":8, "color":"#C9960C","duration":60},
            {"time":"16:30","title":"Investor Briefing",  "location":"Virtual",     "attendees":12,"color":"#E8402A","duration":60},
        ]
    }

@app.get("/emails")
def get_emails():
    return [
        {"id":1,"from":"Meera Nair",    "initials":"MN","subject":"Budget Approval Needed",  "preview":"Please review the attached Q1 2026 budget...","time":"9:12am","unread":True, "priority":"high"},
        {"id":2,"from":"James Walsh",   "initials":"JW","subject":"Partnership Proposal",    "preview":"We'd like to explore a strategic partnership...","time":"8:44am","unread":True, "priority":"medium"},
        {"id":3,"from":"Priya Sharma",  "initials":"PS","subject":"Engineering Roadmap",     "preview":"Sharing the updated technical roadmap for Q1...","time":"8:02am","unread":False,"priority":"low"},
        {"id":4,"from":"Board Secretary","initials":"BS","subject":"Board Meeting Agenda",   "preview":"Please find the agenda for next week's meeting...","time":"7:30am","unread":False,"priority":"high"},
    ]

@app.get("/logs")
def get_logs(limit: int = 40):
    agents   = ["ORCHESTRATOR","KNOWLEDGE","VOICE","EXEC","WORKFLOW","RECEPTIONIST","PRODUCTIVITY"]
    ok_msgs  = ["Response generated — {}ms","Vector search complete — {} chunks","RAG query processed — score 0.{}","Workflow step completed ✓","Cache hit — stored result returned"]
    inf_msgs = ["Intent classified — confidence 0.{}","Memory snapshot saved — {}KB","Tool call initiated","Session started","LLM request queued"]
    wrn_msgs = ["Retry 1/3 — timeout","High memory usage {}%","Rate limit approaching — {}/min"]
    logs = []
    for i in range(limit):
        lvl  = random.choice(["INFO","INFO","OK","OK","WARN"])
        msgs = {"INFO":inf_msgs,"OK":ok_msgs,"WARN":wrn_msgs}[lvl]
        msg  = random.choice(msgs).format(random.randint(10,999))
        t    = time.time() - i * random.randint(2,8)
        logs.append({"timestamp":datetime.fromtimestamp(t).strftime("%H:%M:%S"),
                     "level":lvl,"agent":random.choice(agents),"message":msg})
    return logs

@app.post("/generate")
def generate_document(request: dict):
    doc_type = request.get("type","summary")
    content  = request.get("content","")
    prompts  = {
        "summary":  f"Summarize and extract action items with owners:\n\n{content}",
        "email":    f"Draft a professional enterprise email for:\n\n{content}\n\nInclude Subject line, body, CTA, signature.",
        "report":   f"Write an executive report from:\n\n{content}\n\nSections: Executive Summary, Key Findings, Recommendations, Next Steps.",
        "proposal": f"Write a business proposal for:\n\n{content}\n\nSections: Overview, Problem, Solution, Timeline, Budget."
    }
    system = "You are an enterprise document AI. Produce polished professional documents with proper markdown formatting."
    try:
        t0 = time.time()
        text = groq_chat(system, [{"role":"user","content":prompts.get(doc_type,prompts["summary"])}], 1000)
        state["agent_ops"]["productivity"] += 1
        return {"type":doc_type,"content":text,"word_count":len(text.split()),
                "latency_ms":int((time.time()-t0)*1000),"generated_at":datetime.utcnow().isoformat()}
    except Exception as e:
        raise HTTPException(500, str(e))

@app.get("/orchestration/routing")
def get_routing():
    return {
        "routes": [
            {"intent":"document_search","agent":"Knowledge Agent",   "confidence":"99%","latency":"84ms"},
            {"intent":"schedule_meeting","agent":"Exec Assistant",   "confidence":"98%","latency":"120ms"},
            {"intent":"voice_command",   "agent":"Voice Copilot",    "confidence":"97%","latency":"620ms"},
            {"intent":"support_ticket",  "agent":"AI Receptionist",  "confidence":"96%","latency":"95ms"},
            {"intent":"run_workflow",    "agent":"Workflow Agent",    "confidence":"94%","latency":"210ms"},
            {"intent":"generate_doc",    "agent":"Productivity Suite","confidence":"95%","latency":"340ms"},
            {"intent":"system_query",    "agent":"Orchestrator",      "confidence":"99%","latency":"18ms"},
        ],
        "memory": {
            "active_sessions": 47, "context_windows":"47 × 8K",
            "avg_tokens": 6841, "episodic_store":"18.4M events",
            "semantic_index":"312K chunks", "last_snapshot":"2 mins ago"
        },
        "model": MODEL,
        "requests_routed": state["global_ops"],
        "avg_route_ms": 8
    }
