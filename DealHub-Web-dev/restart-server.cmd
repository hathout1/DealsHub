@echo off
REM DealHub - Restart Development Server with Proxy (Windows CMD version)

echo.
echo ================================
echo  DealHub Server Restart
echo ================================
echo.

echo [*] Stopping existing server on port 4200...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":4200" ^| find "LISTENING"') do (
    echo [+] Killing process %%a
    taskkill /F /PID %%a >nul 2>&1
)

timeout /t 2 /nobreak >nul

echo.
echo [*] Starting server with proxy configuration...
echo [i] Proxy: /api -^> https://localhost:7068/api
echo.

npm start
