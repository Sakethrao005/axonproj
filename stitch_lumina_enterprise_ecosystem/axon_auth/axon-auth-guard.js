// ═══════════════════════════════════════════════════════
// AXON AI — Auth Guard
// Inject into every dashboard page before </body>
// Redirects unauthenticated users to login
// ═══════════════════════════════════════════════════════

(async function() {
  // Load Supabase if not already loaded
  if (!window.supabase) {
    await new Promise(resolve => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = resolve;
      document.head.appendChild(s);
    });
  }

  const SUPABASE_URL      = window.SUPABASE_URL      || 'https://your-project.supabase.co';
  const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY || 'your-anon-key';
  const LOGIN_URL         = '../auth/login.html';
  const LANDING_URL       = '../axon_ai_real_time_global_intelligence/code.html';

  const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Check session
  const { data: { session } } = await sb.auth.getSession();

  if (!session) {
    // Not logged in — redirect to login
    window.location.href = LOGIN_URL;
    return;
  }

  // Store user info globally for all pages to use
  window.AXON_USER = {
    id:    session.user.id,
    email: session.user.email,
    name:  session.user.user_metadata?.full_name || session.user.email.split('@')[0],
    role:  session.user.user_metadata?.role || 'viewer',
    avatar: (session.user.user_metadata?.full_name || 'A')[0].toUpperCase(),
  };

  window.AXON_SESSION = session;
  window.AXON_TOKEN   = session.access_token;

  // Inject user info into top nav if present
  function injectUserNav() {
    const nav = document.getElementById('axon-topnav');
    if (!nav) return;

    const userEl = document.createElement('div');
    userEl.style.cssText = 'margin-left:8px;display:flex;align-items:center;gap:8px;flex-shrink:0;position:relative;';
    userEl.innerHTML = `
      <div style="width:26px;height:26px;border-radius:2px;background:rgba(27,58,107,0.3);
        display:flex;align-items:center;justify-content:center;
        font-family:JetBrains Mono,monospace;font-size:10px;font-weight:700;
        color:#F5F0E8;cursor:pointer;letter-spacing:0;flex-shrink:0;"
        id="user-avatar-btn" title="${window.AXON_USER.email}">
        ${window.AXON_USER.avatar}
      </div>
      <div id="user-dropdown" style="display:none;position:absolute;top:34px;right:0;
        background:#0D0C0A;border:1px solid rgba(201,184,154,0.2);
        width:200px;z-index:10001;padding:8px 0;">
        <div style="padding:10px 14px;border-bottom:1px solid rgba(201,184,154,0.1);">
          <div style="font-family:JetBrains Mono,monospace;font-size:10px;color:#F5F0E8;font-weight:600;">${window.AXON_USER.name}</div>
          <div style="font-family:JetBrains Mono,monospace;font-size:8.5px;color:rgba(201,184,154,0.4);margin-top:2px;">${window.AXON_USER.email}</div>
          <div style="margin-top:4px;"><span style="background:rgba(27,58,107,0.3);color:#7DA3D9;font-family:JetBrains Mono,monospace;font-size:8px;padding:2px 7px;letter-spacing:0.1em;">${window.AXON_USER.role.toUpperCase()}</span></div>
        </div>
        <a href="../command_center/code.html" style="display:block;padding:9px 14px;font-family:JetBrains Mono,monospace;font-size:10px;color:rgba(201,184,154,0.6);text-decoration:none;letter-spacing:0.1em;transition:color 0.2s;"
          onmouseover="this.style.color='#F5F0E8'" onmouseout="this.style.color='rgba(201,184,154,0.6)'">◈ DASHBOARD</a>
        <a href="../system_logs/code.html" style="display:block;padding:9px 14px;font-family:JetBrains Mono,monospace;font-size:10px;color:rgba(201,184,154,0.6);text-decoration:none;letter-spacing:0.1em;transition:color 0.2s;"
          onmouseover="this.style.color='#F5F0E8'" onmouseout="this.style.color='rgba(201,184,154,0.6)'">▸ SYSTEM LOGS</a>
        <div style="border-top:1px solid rgba(201,184,154,0.1);margin:4px 0;"></div>
        <button onclick="signOut()" style="display:block;width:100%;padding:9px 14px;
          font-family:JetBrains Mono,monospace;font-size:10px;color:rgba(232,64,42,0.7);
          background:none;border:none;cursor:pointer;text-align:left;letter-spacing:0.1em;
          transition:color 0.2s;"
          onmouseover="this.style.color='#E8402A'" onmouseout="this.style.color='rgba(232,64,42,0.7)'">
          ↩ SIGN OUT
        </button>
      </div>`;

    // Toggle dropdown
    userEl.querySelector('#user-avatar-btn').onclick = (e) => {
      e.stopPropagation();
      const dd = document.getElementById('user-dropdown');
      dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
    };
    document.addEventListener('click', () => {
      const dd = document.getElementById('user-dropdown');
      if (dd) dd.style.display = 'none';
    });

    // Find the status span and insert before it
    const statusEl = nav.querySelector('#axon-status')?.parentElement;
    if (statusEl) {
      nav.insertBefore(userEl, statusEl);
    } else {
      nav.appendChild(userEl);
    }
  }

  // Sign out function
  window.signOut = async function() {
    await sb.auth.signOut();
    window.location.href = '../auth/login.html';
  };

  // Wait for nav to be injected then add user
  const navObserver = new MutationObserver(() => {
    if (document.getElementById('axon-topnav')) {
      injectUserNav();
      navObserver.disconnect();
    }
  });
  navObserver.observe(document.body, { childList: true, subtree: true });

  // Also try immediately in case nav already exists
  if (document.getElementById('axon-topnav')) injectUserNav();

  // Attach token to all AXON API calls
  if (window.AXON) {
    const origGet  = window.AXON.get.bind(window.AXON);
    const origPost = window.AXON.post.bind(window.AXON);
    window.AXON.get = (path) => {
      return fetch(window.AXON.BASE_URL + path, {
        headers: { 'Authorization': `Bearer ${window.AXON_TOKEN}` }
      }).then(r => { if(!r.ok) throw new Error(`API ${r.status}`); return r.json(); });
    };
    window.AXON.post = (path, body) => {
      return fetch(window.AXON.BASE_URL + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${window.AXON_TOKEN}` },
        body: JSON.stringify(body)
      }).then(r => { if(!r.ok) throw new Error(`API ${r.status}`); return r.json(); });
    };
  }

  // Listen for auth changes (token refresh / sign out)
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') window.location.href = '../auth/login.html';
    if (session) window.AXON_TOKEN = session.access_token;
  });

  console.log(`✅ AXON Auth: ${window.AXON_USER.name} (${window.AXON_USER.role})`);
})();
