# Run AXON AI Locally

## Step 1 — Get Free Groq API Key
1. Go to https://console.groq.com
2. Sign up free (takes 30 seconds)
3. Click "API Keys" → "Create API Key"
4. Copy the key (starts with gsk_...)

## Step 2 — Create .env file
Inside the `backend/` folder, create a file called `.env`:
```
GROQ_API_KEY=gsk_your_key_here
```

## Step 3 — Start Backend
**Mac/Linux** — open Terminal in the backend/ folder:
```bash
./start.sh
```
**Windows** — double-click:
```
start.bat
```
Backend runs at → http://localhost:8000

## Step 4 — Open Frontend
Open in browser:
```
stitch_lumina_enterprise_ecosystem/index.html
```

## You're live!
- 🟢 Green dot in nav = backend connected
- 🔴 Red dot = start the backend first
- All 7 agents use Llama 3.3 70B via Groq (free, fast)
- 14,400 free requests/day
