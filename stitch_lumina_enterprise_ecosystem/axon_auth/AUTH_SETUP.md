# AXON AI — Authentication Setup Guide

## What you get
- Login / Signup page (cream theme, matches the site)
- Magic link login (passwordless)
- Role system: Admin / Manager / Viewer
- JWT validation on every API call
- User avatar + dropdown in top nav
- Auto-redirect unauthenticated users to login
- Sign out from any page

---

## Step 1 — Get your Supabase keys

In your Supabase project:
1. Settings → API Keys
2. Copy **Project URL** → `https://nbwlqfenopchfwfioqye.supabase.co`
3. Copy **Publishable key** (sb_publishable_...)
4. Settings → JWT Keys → copy **JWT Secret**

---

## Step 2 — Edit axon-config.js

Open `auth/axon-config.js` and paste your values:

```js
window.SUPABASE_URL      = 'https://nbwlqfenopchfwfioqye.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_your_key_here';
window.AXON_API_URL      = 'http://localhost:8000';
```

---

## Step 3 — Add to your backend .env

```
SUPABASE_JWT_SECRET=your-jwt-secret-from-supabase
SKIP_AUTH=true    # Set to false in production
```

---

## Step 4 — Inject auth into every dashboard page

Add these 3 lines before `</body>` in every dashboard page:

```html
<script src="../auth/axon-config.js"></script>
<script src="../axon-api.js"></script>
<script src="../auth/axon-auth-guard.js"></script>
```

The guard automatically:
- Redirects to login if not authenticated
- Adds user avatar + dropdown to top nav
- Attaches JWT token to every API call

---

## Step 5 — Configure Supabase Auth settings

In Supabase → Authentication → URL Configuration:
- Site URL: `http://localhost:8080` (local) or your Vercel URL

In Supabase → Authentication → Sign In / Providers:
- Email: Enabled ✅
- Confirm email: Optional (disable for faster testing)

---

## Step 6 — Test it

1. Start backend: `./start.sh`
2. Open: `auth/login.html`
3. Click "Create Account" → sign up
4. You're redirected to Command Center
5. Top nav shows your avatar with dropdown
6. Click avatar → Sign Out → back to login

---

## File structure

```
stitch_lumina_enterprise_ecosystem/
├── auth/
│   ├── login.html          ← Login + Signup page
│   ├── axon-config.js      ← Your Supabase keys (edit this)
│   └── axon-auth-guard.js  ← Injected into every page
├── axon-api.js
├── axon-theme.css
├── command_center/
├── agent_chat/
└── ...
```

---

## Role permissions (implement as needed)

| Role    | Can do |
|---------|--------|
| admin   | Everything — create tickets, run workflows, upload docs |
| manager | Chat, search, view dashboards, create tickets |
| viewer  | Read-only — view dashboards and logs only |
