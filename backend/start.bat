@echo off
echo Starting AXON AI Backend...
cd /d "%~dp0"

python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Install from https://python.org
    pause
    exit /b 1
)

if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt -q

if not exist ".env" (
    echo.
    echo ════════════════════════════════════════
    echo   Create a .env file with:
    echo   GROQ_API_KEY=sk-ant-your-key
    echo ════════════════════════════════════════
    pause
    exit /b 1
)

echo.
echo ════════════════════════════════════════
echo   AXON AI Backend running at:
echo   http://localhost:8000
echo   API docs: http://localhost:8000/docs
echo ════════════════════════════════════════
echo.

for /f "delims=" %%i in (.env) do set %%i
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
