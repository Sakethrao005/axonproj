-- ═══════════════════════════════════════════════════════════
-- AXON AI — Complete Database Schema
-- Run this entire file in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste → Run
-- ═══════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";  -- for embeddings (if pgvector available)

-- ── CHAT SESSIONS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_sessions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id    TEXT NOT NULL,
  session_key TEXT,                    -- browser fingerprint or user id
  title       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── CHAT MESSAGES ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id  UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content     TEXT NOT NULL,
  agent_id    TEXT,
  latency_ms  INTEGER,
  tokens_used INTEGER,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── KNOWLEDGE DOCUMENTS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS knowledge_docs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  file_type   TEXT DEFAULT 'text',    -- text, pdf, markdown
  file_size   INTEGER,
  source_path TEXT,
  tags        TEXT[],
  uploaded_by TEXT DEFAULT 'user',
  chunk_count INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── KNOWLEDGE CHUNKS (for RAG) ───────────────────────────────
CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doc_id      UUID REFERENCES knowledge_docs(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content     TEXT NOT NULL,
  char_count  INTEGER,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── SUPPORT TICKETS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_number TEXT UNIQUE NOT NULL,   -- e.g. TK-4821
  title         TEXT NOT NULL,
  description   TEXT,
  from_name     TEXT NOT NULL,
  department    TEXT,
  priority      TEXT DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
  status        TEXT DEFAULT 'open' CHECK (status IN ('open','in-progress','resolved','escalated','closed')),
  assigned_to   TEXT,
  ai_triage     JSONB,                  -- AI-generated triage data
  resolution    TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  resolved_at   TIMESTAMPTZ
);

-- ── WORKFLOWS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflows (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id   TEXT UNIQUE NOT NULL,   -- e.g. WF-12345
  workflow_type TEXT NOT NULL,
  name          TEXT NOT NULL,
  status        TEXT DEFAULT 'queued' CHECK (status IN ('queued','running','complete','failed','paused')),
  progress      INTEGER DEFAULT 0,
  steps         JSONB NOT NULL,
  parameters    JSONB DEFAULT '{}',
  initiated_by  TEXT DEFAULT 'dashboard',
  started_at    TIMESTAMPTZ DEFAULT NOW(),
  completed_at  TIMESTAMPTZ,
  error_msg     TEXT
);

-- ── WORKFLOW STEPS LOG ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS workflow_step_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
  step_index  INTEGER NOT NULL,
  step_title  TEXT NOT NULL,
  tool_name   TEXT,
  status      TEXT DEFAULT 'queued',
  result      TEXT,
  duration_ms INTEGER,
  executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── PLATFORM METRICS ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS metrics_snapshots (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  queries_today   INTEGER DEFAULT 0,
  nodes_active    INTEGER DEFAULT 0,
  latency_ms      INTEGER DEFAULT 0,
  global_ops      INTEGER DEFAULT 0,
  agent_ops       JSONB DEFAULT '{}',
  snapshot_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ── SCHEDULES / CALENDAR EVENTS ──────────────────────────────
CREATE TABLE IF NOT EXISTS calendar_events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  location    TEXT,
  start_time  TIMESTAMPTZ NOT NULL,
  end_time    TIMESTAMPTZ,
  attendees   INTEGER DEFAULT 1,
  color       TEXT DEFAULT '#1B3A6B',
  event_type  TEXT DEFAULT 'meeting',
  created_by  TEXT DEFAULT 'user',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── EMAILS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS emails (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_name   TEXT NOT NULL,
  from_email  TEXT,
  initials    TEXT,
  subject     TEXT NOT NULL,
  preview     TEXT,
  body        TEXT,
  priority    TEXT DEFAULT 'medium',
  is_unread   BOOLEAN DEFAULT TRUE,
  ai_summary  TEXT,
  received_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── SEARCH HISTORY ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_history (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  query       TEXT NOT NULL,
  agent_id    TEXT DEFAULT 'knowledge',
  results     JSONB,
  latency_ms  INTEGER,
  searched_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── SYSTEM LOGS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  level       TEXT DEFAULT 'INFO' CHECK (level IN ('INFO','OK','WARN','ERR')),
  agent       TEXT NOT NULL,
  message     TEXT NOT NULL,
  metadata    JSONB DEFAULT '{}',
  logged_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── INDEXES FOR PERFORMANCE ──────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON chat_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_created ON tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_workflows_status ON workflows(status);
CREATE INDEX IF NOT EXISTS idx_chunks_doc ON knowledge_chunks(doc_id);
CREATE INDEX IF NOT EXISTS idx_logs_level ON system_logs(level);
CREATE INDEX IF NOT EXISTS idx_logs_logged ON system_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_at ON search_history(searched_at DESC);

-- ── ROW LEVEL SECURITY (open for demo) ───────────────────────
ALTER TABLE chat_sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages       ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_docs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_chunks    ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets             ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows           ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history      ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events     ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails              ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics_snapshots   ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_step_logs  ENABLE ROW LEVEL SECURITY;

-- Allow all access via service role key (our backend uses this)
CREATE POLICY "allow_all" ON chat_sessions       FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON chat_messages       FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON knowledge_docs      FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON knowledge_chunks    FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON tickets             FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON workflows           FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON system_logs         FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON search_history      FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON calendar_events     FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON emails              FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON metrics_snapshots   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow_all" ON workflow_step_logs  FOR ALL USING (true) WITH CHECK (true);

-- ── SEED DATA ────────────────────────────────────────────────

-- Sample tickets
INSERT INTO tickets (ticket_number, title, from_name, department, priority, status, description) VALUES
  ('TK-4822', 'Password Reset Request',    'Rohan Verma',  'Finance',      'low',    'open',        'Unable to reset password via email link'),
  ('TK-4821', 'IT Access for New System',  'Priya Sharma', 'Engineering',  'high',   'in-progress', 'Need admin access to prod deployment pipeline'),
  ('TK-4820', 'Meeting Room Booking',      'Anil Kumar',   'HR',           'low',    'resolved',    'Need to book board room for Q4 review'),
  ('TK-4819', 'Budget Approval Q1 2026',   'Meera Nair',   'Finance',      'high',   'escalated',   'Q1 2026 budget requires CTO sign-off'),
  ('TK-4818', 'VPN Configuration Issue',   'James Wilson', 'Engineering',  'medium', 'open',        'VPN disconnects every 30 minutes on home network')
ON CONFLICT DO NOTHING;

-- Sample calendar events
INSERT INTO calendar_events (title, location, start_time, end_time, attendees, color) VALUES
  ('All-Hands Meeting',  'Board Room A', NOW() + INTERVAL '1 hour',  NOW() + INTERVAL '2 hours',  45, '#1B3A6B'),
  ('1:1 with CTO',       'Zoom',         NOW() + INTERVAL '3 hours', NOW() + INTERVAL '3.5 hours', 2, '#8B5CF6'),
  ('Product Review',     'Demo Room',    NOW() + INTERVAL '5 hours', NOW() + INTERVAL '6 hours',   8, '#C9960C'),
  ('Investor Briefing',  'Virtual',      NOW() + INTERVAL '8 hours', NOW() + INTERVAL '9 hours',  12, '#E8402A')
ON CONFLICT DO NOTHING;

-- Sample emails
INSERT INTO emails (from_name, from_email, initials, subject, preview, priority, is_unread) VALUES
  ('Meera Nair',     'meera@corp.com',  'MN', 'Budget Approval Needed',  'Please review the attached Q1 2026 budget proposal...', 'high',   true),
  ('James Walsh',    'james@corp.com',  'JW', 'Partnership Proposal',    'We would like to explore a strategic partnership...', 'medium', true),
  ('Priya Sharma',   'priya@corp.com',  'PS', 'Engineering Roadmap',     'Sharing the updated technical roadmap for Q1 2026...', 'low',   false),
  ('Board Secretary','board@corp.com',  'BS', 'Board Meeting Agenda',    'Please find the agenda for next weeks board meeting...', 'high', false)
ON CONFLICT DO NOTHING;

-- Sample knowledge docs
INSERT INTO knowledge_docs (title, content, file_type, tags) VALUES
  ('Q3 2025 Operations Report',
   'EXECUTIVE SUMMARY: Q3 2025 showed strong growth across all key metrics. Revenue increased 18% QoQ to $4.2M, driven primarily by APAC expansion. Agent deployment reduced task resolution time by 64%. Employee adoption of AI tools reached 78%, up from 31% in Q2. APAC region grew 34% with Singapore and Bangalore as key drivers. EMEA shows 22% longer sales cycles requiring pipeline acceleration. Customer satisfaction score 4.2/5. NPS improved to 72 from 64. Infrastructure uptime maintained at 99.97%.',
   'pdf', ARRAY['operations','revenue','Q3','2025']),
  ('Enterprise AI Security Policy v2.1',
   'POLICY OVERVIEW: All AI agent deployments must comply with ISO 27001 security framework. Zero-trust architecture mandates mTLS for all service-to-service communication. PII masking enforced at data ingestion layer. Agent outputs undergo automated compliance scanning before delivery. Data retention: conversation logs purged after 90 days. Model outputs audited weekly. Access control: role-based permissions enforced across all 14 agents. Incident response: any data breach must be reported within 72 hours per GDPR Article 33.',
   'markdown', ARRAY['security','policy','GDPR','compliance']),
  ('Employee Handbook 2025',
   'LEAVE POLICY: Full-time employees receive 18 days paid leave annually, plus 12 public holidays. Sick leave: 10 days per year, no carry-forward. Parental leave: 26 weeks primary, 4 weeks secondary carer. Remote work: up to 3 days per week with manager approval. BENEFITS: Health insurance covers employee and dependents. Annual learning budget $2,000 per employee. Gym membership reimbursement up to $500/year. PERFORMANCE REVIEWS: Bi-annual reviews in June and December. OKRs set quarterly.',
   'pdf', ARRAY['HR','leave','benefits','policy']),
  ('2026 Product Roadmap',
   'Q1 2026: Launch AXON Voice 2.0 with multilingual support. Integrate with SAP ERP for automated invoice processing. Deploy Compliance Agent across EMEA region. Q2 2026: Release Knowledge Agent v3 with pgvector semantic search. Add real-time translation to 20 languages. Launch mobile SDK. Q3 2026: AXON Marketplace for third-party agent plugins. Enterprise SSO integration. SOC2 Type II recertification. Q4 2026: AXON Autonomous Mode - agents self-orchestrate without human triggers. IPO readiness audit.',
   'markdown', ARRAY['roadmap','product','2026'])
ON CONFLICT DO NOTHING;

-- System log samples
INSERT INTO system_logs (level, agent, message) VALUES
  ('OK',   'ORCHESTRATOR', 'System initialized — 14 agents online'),
  ('INFO', 'KNOWLEDGE',    'Vector index loaded — 312K chunks ready'),
  ('OK',   'VOICE',        'STT engine warmed up — Whisper v3 active'),
  ('INFO', 'WORKFLOW',     'Workflow templates loaded — 3 active'),
  ('OK',   'RECEPTIONIST', 'Ticket queue synced — 5 open tickets');
