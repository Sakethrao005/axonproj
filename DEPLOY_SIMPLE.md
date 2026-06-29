# 🚀 AXON AI — Simplest Free Deployment (GitHub + Render + Vercel)

No credit card. No Docker. No CLI. Just GitHub, click-click-click.
Total time: ~10 minutes.

═══════════════════════════════════════════════════
STEP 1 — Put your project on GitHub (5 min)
═══════════════════════════════════════════════════

1. Go to https://github.com → sign in (or sign up, it's free)

2. Click the "+" icon top-right → "New repository"

3. Name it: axon-ai  
   Set to "Public" → Click "Create repository"

4. On the new repo page, click "uploading an existing file"

5. Drag in your ENTIRE project folder contents:
   - the `backend/` folder
   - the `stitch_lumina_enterprise_ecosystem/` folder

   (GitHub web upload supports drag-and-drop folders)

6. Scroll down → click "Commit changes"

Your repo now has everything. That's it for GitHub.


═══════════════════════════════════════════════════
STEP 2 — Deploy Backend on Render (5 min, no card)
═══════════════════════════════════════════════════

1. Go to https://render.com → "Get Started" → 
   sign up with your GitHub account (1 click)

2. Click "New +" → "Web Service"

3. Click "Connect" next to your `axon-ai` repo
   (Render asks permission to access GitHub — approve it)

4. Fill in:
   - Name: axon-ai-backend
   - Root Directory: backend
   - Runtime: Python 3
   - Build Command: pip install -r requirements.txt
   - Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   - Instance Type: Free

5. Scroll to "Environment Variables" → click "Add Environment Variable"
   - Key:   GROQ_API_KEY
   - Value: gsk_your_groq_key_here
   (get a free key at https://console.groq.com if you don't have one)

6. Click "Create Web Service"

7. Wait ~2-3 minutes — Render builds and deploys automatically

8. At the top of the page, copy your URL — looks like:
   https://axon-ai-backend.onrender.com

   Test it: open that URL + "/health" in your browser
   → should show {"status":"operational",...}


═══════════════════════════════════════════════════
STEP 3 — Connect Frontend to Backend (1 min)
═══════════════════════════════════════════════════

1. Go back to your GitHub repo

2. Open the file:
   stitch_lumina_enterprise_ecosystem/axon-config.js

3. Click the pencil ✏️ icon (Edit this file)

4. Change this line:
   window.AXON_API_URL = 'http://localhost:8000';

   To your Render URL:
   window.AXON_API_URL = 'https://axon-ai-backend.onrender.com';

5. Scroll down → "Commit changes"


═══════════════════════════════════════════════════
STEP 4 — Deploy Frontend on Vercel (2 min)
═══════════════════════════════════════════════════

1. Go to https://vercel.com → "Sign Up" →
   sign in with GitHub (1 click)

2. Click "Add New" → "Project"

3. Find your `axon-ai` repo in the list → click "Import"

4. IMPORTANT — set Root Directory:
   Click "Edit" next to Root Directory →
   select `stitch_lumina_enterprise_ecosystem`

5. Framework Preset: "Other"

6. Click "Deploy"

7. Wait ~30 seconds — done!

8. Click "Visit" — your live site, e.g.:
   https://axon-ai-yourname.vercel.app


═══════════════════════════════════════════════════
SHARE WITH FRIENDS 🎉
═══════════════════════════════════════════════════

Send them: https://axon-ai-yourname.vercel.app

That's the whole app. The "DASHBOARD" button on the landing
page opens the full system — all 10 pages, all 7 AI agents.


═══════════════════════════════════════════════════
HOW TO TELL IT'S WORKING
═══════════════════════════════════════════════════

Look at the top nav bar on any dashboard page:
🟢 Green pulsing dot + live number = backend connected
🔴 Red dot = backend is asleep

Render's free tier sleeps after 15 min of no traffic.
First visit after sleeping takes ~20-30 seconds to wake up
(the page will just look like it's loading). After that,
it's fast for everyone until it sleeps again. This is
completely normal and fine for sharing with friends.


═══════════════════════════════════════════════════
MAKING CHANGES LATER
═══════════════════════════════════════════════════

Both Render and Vercel auto-redeploy whenever you push
changes to GitHub. So to update your site:

1. Edit files directly on GitHub.com (pencil icon)
   or push from your computer with git
2. Commit changes
3. Render + Vercel automatically rebuild in ~1-2 min
4. Refresh your live site — changes are live


═══════════════════════════════════════════════════
TROUBLESHOOTING
═══════════════════════════════════════════════════

"Backend offline" forever:
→ Visit https://your-backend.onrender.com/health directly
→ If it loads, but the site still shows offline, double-check
  axon-config.js has the EXACT URL with no typos/trailing slash

Render build fails:
→ Check Root Directory is set to "backend" (not blank)
→ Check requirements.txt is inside the backend folder

Vercel shows 404:
→ Check Root Directory is set to "stitch_lumina_enterprise_ecosystem"
→ Check index.html exists in that folder

Chat agents not responding:
→ GROQ_API_KEY might be wrong — recheck in Render's
  Environment tab, redeploy if you change it
