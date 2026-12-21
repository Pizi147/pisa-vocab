@echo off
chcp 65001 >nul
title Kiem thu tu dong
cd /d "%~dp0"
node -e "process.exit(0)" >nul 2>nul
if not %errorlevel%==0 (
  echo  Can cai Node.js truoc: https://nodejs.org
  pause & exit /b
)
if not exist node_modules\jsdom (
  echo  Lan dau chay - dang tai thu vien kiem thu, doi 30-60 giay...
  call npm install jsdom --silent
)
node chay-logic.js
echo.
pause
