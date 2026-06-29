@echo off
echo Starting AXON AI v2.0 Backend...
cd /d "%~dp0"

python --version >nul 2>&1
if errorlevel 1 ( echo ERROR: Python not found. Get it from python.org & pause & exit /b 1 )

if not exist "venv" ( echo Creating virtual environment... & python -m venv venv )
call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt -q

if not exist ".env" (
  echo.
  echo ════════════════════════════════════════════════════
  echo   Create a .env file with:
  echo.
  echo   GROQ_API_KEY=gsk_your_key_here
  echo   SUPABASE_URL=https://xxx.supabase.co
  echo   SUPABASE_SERVICE_KEY=your_service_role_key
  echo.
  echo   Get Groq key free at: console.groq.com
  echo   Get Supabase free at: supabase.com
  echo   Run schema.sql in Supabase SQL editor first!
  echo ════════════════════════════════════════════════════
  pause & exit /b 1
)

echo.
echo ════════════════════════════════════════════════════
echo   AXON AI v2.0 Backend starting at:
echo   http://localhost:8000
echo   API docs: http://localhost:8000/docs
echo ════════════════════════════════════════════════════
echo.

for /f "delims=" %%i in (.env) do set %%i
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
