@echo off
chcp 65001 >nul

cd /d "%~dp0"

call npm run build

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] The build failed with an error!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/2] The build has been successfully completed! The ready files are located in the dist\ folder.
pause
