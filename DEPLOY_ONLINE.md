# 🚀 AXON AI — Go Live (Share with Friends)

Two services, both 100% free. Takes ~15 minutes total.

═══════════════════════════════════════════════════
STEP 1 — Deploy Backend to Render (10 min)
═══════════════════════════════════════════════════

1. Push the `backend/` folder to a GitHub repo
   (or use Render's "Deploy from public Git" with any repo URL)

2. Go to https://render.com → Sign up free (GitHub login is easiest)

3. Click "New +" → "Web Service"

4. Connect your repo, select the `backend` folder as root

5. Render auto-detects Python. Set:
   - Build Command:  pip install -r requirements.txt
   - Start Command:  uvicorn main:app --host 0.0.0.0 --port $PORT

6. Add Environment Variable:
   - Key:   GROQ_API_KEY
   - Value: gsk_your_groq_key_here

7. Click "Create Web Service" — wait ~3 min for build

8. Copy your live URL, e.g.:
   https://axon-ai-backend.onrender.com

   ⚠️ Free tier sleeps after 15 min idle — first request after
   sleep takes ~30s to wake up. Totally fine for friend reviews.


═══════════════════════════════════════════════════
STEP 2 — Connect Frontend to Backend (1 min)
═══════════════════════════════════════════════════

Open: stitch_lumina_enterprise_ecosystem/axon-config.js

Change:
  window.AXON_API_URL = 'http://localhost:8000';

To your Render URL:
  window.AXON_API_URL = 'https://axon-ai-backend.onrender.com';

Save the file. This is the ONLY file you ever need to edit.


═══════════════════════════════════════════════════
STEP 3 — Deploy Frontend to Vercel (3 min)
═══════════════════════════════════════════════════

1. Go to https://vercel.com → Sign up free (GitHub login easiest)

2. Click "Add New" → "Project"

3. Upload/import the `stitch_lumina_enterprise_ecosystem/` folder
   (drag the whole folder, or connect via GitHub repo)

4. Framework Preset: "Other" (it's static HTML)

5. Click "Deploy" — done in ~30 seconds

6. Your site is live at:
   https://your-project.vercel.app

   This is the link you share with friends! 🎉


═══════════════════════════════════════════════════
ALTERNATIVE — Even Faster Frontend (Netlify Drop)
═══════════════════════════════════════════════════

If you don't want GitHub at all:

1. Go to https://app.netlify.com/drop
2. Drag the entire `stitch_lumina_enterprise_ecosystem/` folder
   into the browser window
3. Done — instant live URL, no signup required
   (signup recommended to keep the link permanent)


═══════════════════════════════════════════════════
SHARE
═══════════════════════════════════════════════════

Send your friends the Vercel/Netlify URL.
The landing page loads first → "DASHBOARD" button →
all 10 pages, all 7 agents, live Groq AI responses.

🟢 green dot in nav = backend connected
🔴 red dot = backend asleep (Render free tier) — 
   first click wakes it up in ~30s, then it's fast


═══════════════════════════════════════════════════
TROUBLESHOOTING
═══════════════════════════════════════════════════

"Backend offline" / red dot that won't turn green:
→ Check axon-config.js has the correct Render URL
→ Make sure Render URL has NO trailing slash
→ Visit your Render URL + "/health" directly in browser
  to confirm backend is awake (https://xxx.onrender.com/health)

CORS errors in browser console:
→ Backend already has CORS open to all origins (`*`),
  should not happen. If it does, redeploy backend.

Chat not responding:
→ Check GROQ_API_KEY is set correctly in Render env vars
→ Free Groq tier = 14,400 requests/day, very unlikely to hit limit
