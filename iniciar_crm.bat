@echo off
title CRM Multiplataforma
cd /d "%~dp0"

echo [1/2] Iniciando Backend C++...
start "" /B "%~dp0backend\build\crm_backend.exe"

timeout /t 1 /nobreak >nul

echo [2/2] Abriendo App de Escritorio...
npx electron packaging/electron/main.cjs
