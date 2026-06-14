#!/bin/bash
echo "Starting AXON AI Backend..."
cd "$(dirname "$0")"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python3 not found. Install from https://python.org"
    exit 1
fi

# Create venv if not exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate
source venv/bin/activate 2>/dev/null || . venv/Scripts/activate 2>/dev/null

# Install deps
echo "Installing dependencies..."
pip install -r requirements.txt -q

# Check API key
if [ ! -f ".env" ]; then
    if [ -z "$GROQ_API_KEY" ]; then
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "  GROQ_API_KEY not set!"
        echo "  Create a .env file with:"
        echo "  GROQ_API_KEY=sk-ant-your-key-here"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        exit 1
    fi
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  AXON AI Backend running at:"
echo "  http://localhost:8000"
echo "  API docs: http://localhost:8000/docs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Load .env if exists
if [ -f ".env" ]; then
    export $(cat .env | grep -v '#' | xargs)
fi

uvicorn main:app --reload --host 0.0.0.0 --port 8000
