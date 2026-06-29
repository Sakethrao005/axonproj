// AXON AI v2.0 — Full Stack API Client
const AXON = {
  BASE_URL: window.AXON_API_URL || 'http://localhost:8000',

  async get(path) {
    const res = await fetch(this.BASE_URL + path);
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  },

  async post(path, body) {
    const res = await fetch(this.BASE_URL + path, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  },

  async patch(path, body) {
    const res = await fetch(this.BASE_URL + path, {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  },

  async del(path) {
    const res = await fetch(this.BASE_URL + path, {method:'DELETE'});
    if (!res.ok) throw new Error(`API ${res.status}`);
    return res.json();
  },

  // CHAT
  async chat(agentId, message, sessionId=null, contextDocs=null) {
    return this.post('/chat', {agent_id:agentId, message, session_id:sessionId, context_docs:contextDocs});
  },

  async chatStream(agentId, message, sessionId, onToken, onDone) {
    const res = await fetch(this.BASE_URL + '/chat/stream', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({agent_id:agentId, message, session_id:sessionId})
    });
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while(true) {
      const {done,value} = await reader.read();
      if(done) break;
      for(const line of decoder.decode(value).split('\n')) {
        if(line.startsWith('data: ')) {
          try {
            const d = JSON.parse(line.slice(6));
            if(d.token) onToken(d.token);
            if(d.done) onDone(d.full||'');
          } catch {}
        }
      }
    }
  },

  async getSessions(agentId=null) { return this.get('/chat/sessions'+(agentId?`?agent_id=${agentId}`:'')); },
  async getSessionMessages(id) { return this.get(`/chat/sessions/${id}/messages`); },

  // KNOWLEDGE
  async uploadDoc(file) {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(this.BASE_URL+'/knowledge/upload', {method:'POST',body:form});
    if(!res.ok) throw new Error(`Upload failed ${res.status}`);
    return res.json();
  },
  async searchKnowledge(query, topK=5) { return this.post('/knowledge/search',{query,top_k:topK}); },
  async getDocs()     { return this.get('/knowledge/docs'); },
  async deleteDoc(id) { return this.del(`/knowledge/docs/${id}`); },

  // TICKETS
  async getTickets(status=null)   { return this.get('/tickets'+(status?`?status=${status}`:'')); },
  async createTicket(data)        { return this.post('/tickets',data); },
  async updateTicket(id,updates)  { return this.patch(`/tickets/${id}`,updates); },
  async ticketStats()             { return this.get('/tickets/stats'); },

  // WORKFLOWS
  async runWorkflow(type,params={}) { return this.post('/workflow/run',{workflow_type:type,parameters:params}); },
  async workflowStatus(wfId)       { return this.get(`/workflow/status/${wfId}`); },
  async workflowHistory()          { return this.get('/workflow/history'); },

  // DOCS & DATA
  async generateDoc(type,content)  { return this.post('/generate',{type,content}); },
  async metrics()    { return this.get('/metrics'); },
  async agents()     { return this.get('/agents'); },
  async schedule()   { return this.get('/schedule'); },
  async emails()     { return this.get('/emails'); },
  async logs(limit=50,level=null) { return this.get(`/logs?limit=${limit}`+(level?`&level=${level}`:'')); },
  async routingTable() { return this.get('/orchestration/routing'); },
};

function injectNav(activePage) {
  const pages = [
    {id:'command_center',      label:'COMMAND',     href:'../command_center/code.html'},
    {id:'agent_chat',          label:'CHAT',        href:'../agent_chat/code.html'},
    {id:'knowledge_base',      label:'KNOWLEDGE',   href:'../knowledge_base/code.html'},
    {id:'voice_copilot',       label:'VOICE',       href:'../voice_copilot/code.html'},
    {id:'workflow_engine',     label:'WORKFLOW',    href:'../workflow_engine/code.html'},
    {id:'executive_assistant', label:'EXEC',        href:'../executive_assistant/code.html'},
    {id:'ai_receptionist',     label:'RECEPTION',   href:'../ai_receptionist/code.html'},
    {id:'productivity_suite',  label:'PRODUCTIVITY',href:'../productivity_suite/code.html'},
    {id:'data_analyst',        label:'ANALYST',     href:'../data_analyst/code.html'},
    {id:'compliance_risk',     label:'COMPLIANCE',  href:'../compliance_risk/code.html'},
    {id:'sales_crm',           label:'SALES',       href:'../sales_crm/code.html'},
    {id:'it_support',          label:'IT',          href:'../it_support/code.html'},
    {id:'hr_onboarding',       label:'HR',          href:'../hr_onboarding/code.html'},
    {id:'translator',          label:'TRANSLATE',   href:'../translator/code.html'},
    {id:'finance_forecasting', label:'FINANCE',     href:'../finance_forecasting/code.html'},
    {id:'orchestration_view',  label:'ORCHESTRATE', href:'../orchestration_view/code.html'},
    {id:'system_logs',         label:'LOGS',        href:'../system_logs/code.html'},
  ];

  if(!document.querySelector('link[href*="JetBrains"]')) {
    const l=document.createElement('link');
    l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap';
    document.head.appendChild(l);
  }

  const nav=document.createElement('div');
  nav.id='axon-topnav';
  nav.style.cssText='position:fixed;top:0;left:0;right:0;height:38px;z-index:10000;background:#0D0C0A;display:flex;align-items:center;padding:0 16px;gap:0;overflow-x:auto;border-bottom:1px solid rgba(201,184,154,0.15);font-family:JetBrains Mono,monospace;scrollbar-width:none;';

  const logo=document.createElement('a');
  logo.href='../axon_ai_real_time_global_intelligence/code.html';
  logo.style.cssText='color:#C9960C;font-size:12px;font-weight:700;letter-spacing:0.12em;text-decoration:none;margin-right:12px;white-space:nowrap;flex-shrink:0;';
  logo.textContent='AXON';
  nav.appendChild(logo);

  const div=document.createElement('div');
  div.style.cssText='width:1px;height:16px;background:rgba(201,184,154,0.2);margin-right:8px;flex-shrink:0;';
  nav.appendChild(div);

  pages.forEach(p=>{
    const a=document.createElement('a');
    a.href=p.href;
    const active=activePage===p.id;
    a.textContent=p.label;
    a.style.cssText=`font-size:9px;letter-spacing:0.12em;padding:0 8px;height:38px;display:flex;align-items:center;text-decoration:none;white-space:nowrap;flex-shrink:0;transition:all 0.18s;color:${active?'#F5F0E8':'rgba(201,184,154,0.45)'};border-bottom:${active?'2px solid #C9960C':'2px solid transparent'};background:${active?'rgba(201,184,154,0.06)':'transparent'};`;
    a.onmouseover=()=>{if(!active){a.style.color='#F5F0E8';a.style.background='rgba(201,184,154,0.04)';}};
    a.onmouseout=()=>{if(!active){a.style.color='rgba(201,184,154,0.45)';a.style.background='transparent';}};
    nav.appendChild(a);
  });

  const status=document.createElement('div');
  status.style.cssText='margin-left:auto;display:flex;align-items:center;gap:6px;flex-shrink:0;padding-left:12px;';
  status.innerHTML='<span id="axon-dot" style="width:5px;height:5px;border-radius:50%;background:#6B6355;display:inline-block;"></span><span id="axon-status" style="font-size:8.5px;color:rgba(201,184,154,0.4);letter-spacing:0.1em;">CONNECTING</span>';
  nav.appendChild(status);

  const style=document.createElement('style');
  style.textContent='body{padding-top:38px!important;}#axon-topnav::-webkit-scrollbar{display:none;}@keyframes axPulse{0%,100%{opacity:1}50%{opacity:0.3}}';
  document.head.appendChild(style);
  document.body.insertBefore(nav,document.body.firstChild);

  async function ping(){
    try{
      const m=await AXON.metrics();
      document.getElementById('axon-dot').style.cssText='width:5px;height:5px;border-radius:50%;background:#2D6A4F;display:inline-block;animation:axPulse 2s infinite;';
      document.getElementById('axon-status').textContent=m.queries_today.toLocaleString()+' OPS';
    }catch{
      document.getElementById('axon-dot').style.background='#E8402A';
      document.getElementById('axon-status').textContent='BACKEND OFFLINE';
    }
  }
  ping();setInterval(ping,8000);
}

function showToast(msg,type='info'){
  const colors={info:'#1B3A6B',ok:'#2D6A4F',warn:'#C9960C',err:'#E8402A'};
  const t=document.createElement('div');
  t.style.cssText=`position:fixed;bottom:20px;right:20px;z-index:99999;background:${colors[type]||colors.info};color:#F5F0E8;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:0.1em;padding:10px 18px;border-radius:2px;opacity:0;transition:opacity 0.25s;max-width:300px;box-shadow:0 4px 20px rgba(0,0,0,0.35);`;
  t.textContent=msg;document.body.appendChild(t);
  requestAnimationFrame(()=>t.style.opacity='1');
  setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.remove(),300);},3500);
}

function countUp(el,target,duration=1200){
  if(!el)return;
  const start=parseInt((el.textContent||'0').replace(/[^0-9]/g,''))||0;
  const t0=performance.now();
  const tick=now=>{
    const p=Math.min((now-t0)/duration,1);
    const ease=1-Math.pow(1-p,3);
    el.textContent=Math.floor(start+(target-start)*ease).toLocaleString();
    if(p<1)requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function mdToHtml(text){
  return text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/^### (.*$)/gim,'<h4 style="font-size:13px;font-weight:700;margin:10px 0 4px;">$1</h4>')
    .replace(/^## (.*$)/gim,'<h3 style="font-size:14px;font-weight:700;margin:12px 0 6px;">$1</h3>')
    .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,'<em>$1</em>')
    .replace(/`(.*?)`/g,'<code style="background:rgba(27,58,107,0.1);padding:1px 5px;font-family:JetBrains Mono,monospace;font-size:11px;">$1</code>')
    .replace(/^- (.*$)/gim,'<div style="padding:2px 0 2px 12px;">• $1</div>')
    .replace(/\n\n/g,'<br/><br/>')
    .replace(/\n/g,'<br/>');
}
