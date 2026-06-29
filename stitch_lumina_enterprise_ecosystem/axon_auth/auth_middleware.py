# ═══════════════════════════════════════════════════════════
# AXON AI — JWT Auth Middleware (add to backend/main.py)
# ═══════════════════════════════════════════════════════════
# Add these imports at the top of main.py:
#
#   from fastapi import Depends, HTTPException, status
#   from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
#   import jwt  # pip install PyJWT
#
# Then add this code block after your client setup:
# ═══════════════════════════════════════════════════════════

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt as pyjwt

security = HTTPBearer(auto_error=False)

SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Validates Supabase JWT token.
    Returns user dict if valid, raises 401 if not.
    Set SKIP_AUTH=true in .env to disable for local dev.
    """
    # Skip auth in local dev if desired
    if os.environ.get("SKIP_AUTH", "false").lower() == "true":
        return {"id": "dev-user", "email": "dev@axon.ai", "role": "admin"}

    if not credentials:
        raise HTTPException(status_code=401, detail="Authentication required")

    token = credentials.credentials
    if not SUPABASE_JWT_SECRET:
        # If no secret set, just decode without verification (dev mode)
        try:
            payload = pyjwt.decode(token, options={"verify_signature": False})
            return {
                "id":    payload.get("sub"),
                "email": payload.get("email"),
                "role":  payload.get("user_metadata", {}).get("role", "viewer")
            }
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid token")

    try:
        payload = pyjwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated"
        )
        return {
            "id":    payload.get("sub"),
            "email": payload.get("email"),
            "role":  payload.get("user_metadata", {}).get("role", "viewer")
        }
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ═══════════════════════════════════════════════════════════
# HOW TO USE — add user: dict = Depends(get_current_user)
# to any route you want to protect:
#
# @app.post("/chat")
# async def chat(req: ChatRequest, user: dict = Depends(get_current_user)):
#     # user["email"], user["role"], user["id"] available here
#     ...
#
# ═══════════════════════════════════════════════════════════
# .env additions needed:
#
# SUPABASE_JWT_SECRET=your-jwt-secret   # Settings → JWT Keys in Supabase
# SKIP_AUTH=true                         # Set false in production
# ═══════════════════════════════════════════════════════════
