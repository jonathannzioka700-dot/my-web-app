@echo off
REM Navigate to your project folder
cd "D:\Users\Jonathan\OneDrive\Documents\Dev\VSCode\Projects\web\my-web-app"

REM Stage all changes
git add .

REM Commit with timestamp
git commit -m "Auto backup %date% %time%"

REM Push to GitHub
git push origin main
