@echo off
echo Killing Node processes...
taskkill /F /IM node.exe >nul 2>&1

echo Waiting for processes to release locks...
timeout /t 3 /nobreak >nul

echo Removing node_modules (this may take a moment)...
rmdir /s /q node_modules
if exist node_modules (
    echo Retry removing node_modules...
    timeout /t 2 /nobreak >nul
    rmdir /s /q node_modules
)

echo Removing package-lock.json...
del package-lock.json

echo Cleaning npm cache...
call npm cache clean --force

echo Installing dependencies...
call npm install

echo Done! Run 'npm run dev' to start.
pause
