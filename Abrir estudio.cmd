@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Instala Node.js 22.12 o superior para continuar.
 pause
 exit /b 1
)
if not exist node_modules\vite\bin\vite.js (
 call npm ci
 if errorlevel 1 (
 pause
 exit /b 1
 )
)
curl.exe --silent --fail --max-time 2 http://127.0.0.1:5173/__studio/data >nul
if not errorlevel 1 (
 start "" http://127.0.0.1:5173/studio.html
 exit /b 0
)
call npm run studio
if errorlevel 1 pause
