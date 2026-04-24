@echo off
REM Advanced Solar Calculator - Run Backend Server

title Advanced Solar Calculator Backend

REM Check if venv exists
if not exist venv (
    echo Virtual environment not found!
    echo Please run setup.bat first
    pause
    exit /b 1
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Start Flask server
echo.
echo ========================================
echo  Advanced Solar Calculator Backend
echo ========================================
echo.
echo Starting server...
echo Open frontend at: frontend/index.html
echo API Documentation: http://localhost:5000
echo.

python app.py

pause
