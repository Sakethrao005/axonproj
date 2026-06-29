# 🚀 AXON AI — Deploy Backend to Google Cloud Run (Always-Free, Fast Wake)

Cloud Run scales to zero when idle (free) but wakes in ~1-2 seconds
(vs ~30s on Render). Free tier: 2M requests/month, 360K GB-seconds —
more than enough for friend reviews and demos forever.

═══════════════════════════════════════════════════
PREREQUISITES
═══════════════════════════════════════════════════

1. Google account (any Gmail works)
2. Credit card for verification ONLY — Cloud Run free tier
   will NOT charge you unless you exceed limits (very hard to do
   with a demo app). Google gives $300 free credit too.


═══════════════════════════════════════════════════
OPTION A — Deploy via Browser (No CLI, Easiest)
═══════════════════════════════════════════════════

1. Go to https://console.cloud.google.com
   Sign in, create a new project (e.g. "axon-ai")

2. Enable billing (required even for free tier) —
   Console will prompt you, takes 1 min

3. Go to "Cloud Run" in the left menu (search if needed)

4. Click "Create Service"

5. Choose "Continuously deploy from a repository"
   → Connect your GitHub repo
   → Set source folder to `backend/`
   → Cloud Run auto-detects the Dockerfile

6. Configure:
   - Region: choose closest to you (e.g. us-central1, asia-south1)
   - Authentication: "Allow unauthenticated invocations" ✅
   - Container port: 8080 (matches Dockerfile)

7. Expand "Variables & Secrets" → Add environment variable:
   - Name:  GROQ_API_KEY
   - Value: gsk_your_groq_key_here

8. Click "Create" — wait ~2-3 min for build & deploy

9. Copy your service URL, e.g.:
   https://axon-ai-backend-xxxxx.run.app


═══════════════════════════════════════════════════
OPTION B — Deploy via gcloud CLI (Faster, More Control)
═══════════════════════════════════════════════════

Install gcloud CLI: https://cloud.google.com/sdk/docs/install

Then run from the `backend/` folder:

  gcloud auth login
  gcloud config set project YOUR_PROJECT_ID

  gcloud run deploy axon-ai-backend \
    --source . \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars GROQ_API_KEY=gsk_your_groq_key_here

This builds the Docker image, pushes it, and deploys — all in
one command. Takes ~3 min. Outputs your live URL at the end.


═══════════════════════════════════════════════════
STEP 2 — Connect Frontend (same as before)
═══════════════════════════════════════════════════

Edit: stitch_lumina_enterprise_ecosystem/axon-config.js

  window.AXON_API_URL = 'https://axon-ai-backend-xxxxx.run.app';


═══════════════════════════════════════════════════
STEP 3 — Frontend on Vercel / Netlify (unchanged)
═══════════════════════════════════════════════════

Same as before — drag stitch_lumina_enterprise_ecosystem/
into Netlify Drop, or deploy to Vercel.


═══════════════════════════════════════════════════
WHY THIS IS BETTER THAN RENDER
═══════════════════════════════════════════════════

| | Render Free | Cloud Run Free |
|---|---|---|
| Sleep after idle | Yes, 15 min | Yes, but instant |
| Cold start time | ~30s | ~1-2s |
| Monthly free requests | Limited hours | 2M requests |
| Credit card needed | No | Yes (won't charge) |
| Always-on possible | No (free tier) | No (free tier), but
  min-instances=1 costs ~$5-8/mo if you ever want zero cold starts |


═══════════════════════════════════════════════════
TROUBLESHOOTING
═══════════════════════════════════════════════════

Build fails on Cloud Run:
→ Make sure Dockerfile, requirements.txt, main.py are all
  in the `backend/` folder you pointed Cloud Run to

"Container failed to start":
→ Check PORT env var usage — our Dockerfile already handles
  Cloud Run's dynamic $PORT correctly

GROQ errors:
→ Double check the env var name is exactly GROQ_API_KEY
  in Cloud Run's "Variables & Secrets" tab
