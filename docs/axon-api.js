// AXON AI — Shared API Client
// Points to localhost for local dev
// Change BASE_URL to your Railway URL when deploying online

const AXON = {
  BASE_URL: window.AXON_API_URL || 'http://localhost:8000',

  async get(path) {
    try {
      const res = await fetch(this.BASE_URL + path);
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    } catch(e) {
      console.warn('AXON API:', e.message, '— is backend running on localhost:8000?');
      throw e;
    }
  },

  async post(path, body) {
    try {
      const res = await fetch(this.BASE_URL + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`${res.status}`);
      return res.json();
    } catch(e) {
      console.warn('AXON API:', e.message);
      throw e;
    }
  },

  async chat(agentId, messages) {
    return this.post('/chat', { agent_id: agentId, messages });
  },

  async chatStream(agentId, messages, onToken, onDone) {
    const res = await fetch(this.BASE_URL + '/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent_id: agentId, messages, stream: true })
    });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = decoder.decode(value).split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.token) onToken(data.token);
            if (data.done) onDone();
          } catch {}
        }
      }
    }
  },

  async metrics()                   { return this.get('/metrics'); },
  async agents()                    { return this.get('/agents'); },
  async tickets()                   { return this.get('/tickets'); },
  async schedule()                  { return this.get('/schedule'); },
  async emails()                    { return this.get('/emails'); },
  async logs(limit = 50)            { return this.get(`/logs?limit=${limit}`); },
  async routingTable()              { return this.get('/orchestration/routing'); },
  async searchKnowledge(query)      { return this.post('/knowledge/search', { query }); },
  async runWorkflow(type, params)   { return this.post('/workflow/run', { workflow_type: type, parameters: params }); },
  async createTicket(data)          { return this.post('/tickets', data); },
  async generateDoc(type, content)  { return this.post('/generate', { type, content }); },
};

// ── SHARED NAV (injected into every page) ─────────────────────────────────
function injectNav(activePage) {
  const pages = [
    { id: 'command_center',      label: 'COMMAND',      href: '../command_center/code.html' },
    { id: 'agent_chat',          label: 'CHAT',         href: '../agent_chat/code.html' },
    { id: 'knowledge_base',      label: 'KNOWLEDGE',    href: '../knowledge_base/code.html' },
    { id: 'voice_copilot',       label: 'VOICE',        href: '../voice_copilot/code.html' },
    { id: 'workflow_engine',     label: 'WORKFLOW',     href: '../workflow_engine/code.html' },
    { id: 'executive_assistant', label: 'EXEC',         href: '../executive_assistant/code.html' },
    { id: 'ai_receptionist',     label: 'RECEPTION',    href: '../ai_receptionist/code.html' },
    { id: 'productivity_suite',  label: 'PRODUCTIVITY', href: '../productivity_suite/code.html' },
    { id: 'orchestration_view',  label: 'ORCHESTRATE',  href: '../orchestration_view/code.html' },
    { id: 'system_logs',         label: 'LOGS',         href: '../system_logs/code.html' },
  ];

  // Inject font if not loaded
  if (!document.querySelector('link[href*="JetBrains"]')) {
    const lnk = document.createElement('link');
    lnk.rel = 'stylesheet';
    lnk.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap';
    document.head.appendChild(lnk);
  }

  const nav = document.createElement('div');
  nav.id = 'axon-topnav';
  nav.style.cssText = `
    position:fixed;top:0;left:0;right:0;height:38px;z-index:10000;
    background:#0D0C0A;display:flex;align-items:center;
    padding:0 16px;gap:0;overflow-x:auto;
    border-bottom:1px solid rgba(201,184,154,0.15);
    font-family:'JetBrains Mono',monospace;
    scrollbar-width:none;
  `;

  // Logo → home
  const logo = document.createElement('a');
  logo.href = '../axon_ai_real_time_global_intelligence/code.html';
  logo.style.cssText = 'color:#C9960C;font-size:12px;font-weight:700;letter-spacing:0.12em;text-decoration:none;margin-right:16px;white-space:nowrap;flex-shrink:0;padding:0 4px;';
  logo.textContent = 'AXON';
  nav.appendChild(logo);

  // Divider
  const d = document.createElement('div');
  d.style.cssText = 'width:1px;height:16px;background:rgba(201,184,154,0.2);margin-right:12px;flex-shrink:0;';
  nav.appendChild(d);

  // Nav items
  pages.forEach(p => {
    const a = document.createElement('a');
    a.href = p.href;
    const isActive = activePage === p.id;
    a.textContent = p.label;
    a.style.cssText = `
      font-size:9px;letter-spacing:0.14em;padding:0 10px;height:38px;
      display:flex;align-items:center;
      text-decoration:none;white-space:nowrap;flex-shrink:0;
      transition:all 0.18s;
      color:${isActive ? '#F5F0E8' : 'rgba(201,184,154,0.45)'};
      border-bottom:${isActive ? '2px solid #C9960C' : '2px solid transparent'};
      background:${isActive ? 'rgba(201,184,154,0.06)' : 'transparent'};
    `;
    a.onmouseover = () => { if(!isActive){ a.style.color='#F5F0E8'; a.style.background='rgba(201,184,154,0.04)'; }};
    a.onmouseout  = () => { if(!isActive){ a.style.color='rgba(201,184,154,0.45)'; a.style.background='transparent'; }};
    nav.appendChild(a);
  });

  // Right side — live status
  const right = document.createElement('div');
  right.style.cssText = 'margin-left:auto;display:flex;align-items:center;gap:8px;flex-shrink:0;padding-left:16px;';
  right.innerHTML = `
    <span id="axon-nav-dot" style="width:5px;height:5px;border-radius:50%;background:#6B6355;display:inline-block;"></span>
    <span id="axon-nav-status" style="font-size:8.5px;color:rgba(201,184,154,0.4);letter-spacing:0.12em;">CONNECTING...</span>
  `;
  nav.appendChild(right);

  // Style injection
  const style = document.createElement('style');
  style.textContent = `
    body { padding-top:38px !important; }
    #axon-topnav::-webkit-scrollbar { display:none; }
    @keyframes axonPulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
  `;
  document.head.appendChild(style);
  document.body.insertBefore(nav, document.body.firstChild);

  // Check backend connection + live counter
  async function ping() {
    const dot  = document.getElementById('axon-nav-dot');
    const stat = document.getElementById('axon-nav-status');
    try {
      const m = await AXON.metrics();
      if (dot)  { dot.style.background = '#2D6A4F'; dot.style.animation = 'axonPulse 2s infinite'; }
      if (stat) stat.textContent = m.queries_today.toLocaleString() + ' OPS';
    } catch {
      if (dot)  dot.style.background = '#E8402A';
      if (stat) stat.textContent = 'BACKEND OFFLINE';
    }
  }
  ping();
  setInterval(ping, 6000);
}

// ── UTILITIES ─────────────────────────────────────────────────────────────

function showToast(msg, type = 'info') {
  const colors = { info:'#1B3A6B', ok:'#2D6A4F', warn:'#C9960C', err:'#E8402A' };
  const t = document.createElement('div');
  t.style.cssText = `
    position:fixed;bottom:20px;right:20px;z-index:99999;
    background:${colors[type]||colors.info};color:#F5F0E8;
    font-family:'JetBrains Mono',monospace;font-size:10px;
    letter-spacing:0.1em;padding:10px 18px;border-radius:2px;
    opacity:0;transition:opacity 0.25s;max-width:300px;
    box-shadow:0 4px 20px rgba(0,0,0,0.35);
    border-left:3px solid rgba(255,255,255,0.2);
  `;
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.style.opacity = '1');
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3500);
}

function countUp(el, target, duration = 1200) {
  if (!el) return;
  const start = parseInt((el.textContent || '0').replace(/[^0-9]/g,'')) || 0;
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min((now - t0) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(start + (target - start) * ease).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function fmtNum(n) {
  if (n >= 1e6) return (n/1e6).toFixed(1)+'M';
  if (n >= 1e3) return (n/1e3).toFixed(1)+'K';
  return String(n);
}
