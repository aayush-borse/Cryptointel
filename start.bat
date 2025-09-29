@echo off
REM CryptoIntel Application Startup Script for Windows
REM Production-ready startup with error handling

echo 🚀 Starting CryptoIntel Application...
echo ==================================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8 or higher.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18 or higher.
    pause
    exit /b 1
)

echo ✅ Python and Node.js detected

REM Setup backend
echo 🔧 Setting up backend environment...
cd backend

REM Create virtual environment if it doesn't exist
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo Installing Python dependencies...
pip install --upgrade pip
pip install -r requirements.txt

echo ✅ Backend setup complete

REM Setup frontend
echo 🔧 Setting up frontend environment...
cd ..\frontend

REM Install Node.js dependencies
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    npm install
) else (
    echo Node.js dependencies already installed
)

echo ✅ Frontend setup complete

REM Start backend
echo 🚀 Starting backend server...
cd ..\backend
call venv\Scripts\activate.bat
start "CryptoIntel Backend" python app.py

REM Wait for backend to start
timeout /t 5 /nobreak >nul

REM Start frontend
echo 🚀 Starting frontend server...
cd ..\frontend
start "CryptoIntel Frontend" npm run dev

REM Wait for frontend to start
timeout /t 10 /nobreak >nul

echo.
echo 🎉 CryptoIntel Application Started Successfully!
echo ==============================================
echo.
echo 📊 Frontend Dashboard: http://localhost:3000
echo 🔧 Backend API:       http://localhost:5000
echo 📚 API Health Check:  http://localhost:5000/health
echo.
echo 🔐 Default Admin Credentials:
echo    Check the backend console window for generated credentials
echo.
echo ⏹️  To stop the application:
echo    Close both console windows or press Ctrl+C in each
echo.

pause
