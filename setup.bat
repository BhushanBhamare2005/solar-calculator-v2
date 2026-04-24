@echo off
REM Advanced Solar Calculator - Windows Setup Script

echo.
echo ========================================
echo  Advanced Solar Calculator Setup
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo [1/4] Python found!

REM Create virtual environment
cd backend
if not exist venv (
    echo [2/4] Creating virtual environment...
    python -m venv venv
) else (
    echo [2/4] Virtual environment already exists
)

REM Activate virtual environment
echo [3/4] Installing dependencies...
call venv\Scripts\activate.bat
pip install -r requirements.txt

echo [4/4] Setup complete!
echo.
echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo To start the application:
echo 1. Run backend: python app.py
echo 2. Open frontend: index.html in your browser
echo.
pause
