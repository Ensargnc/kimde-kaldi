@echo off
chcp 65001 >nul
title Kimde Kaldi
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. Claude ye bu yaziyi gonder.
  pause
  exit /b 1
)
if not exist "node_modules\@supabase\supabase-js" (
  echo Gerekli dosyalar iniyor, biraz bekle...
  call npm install
  if errorlevel 1 (
    echo Kurulum olmadi. Bu ekranin fotografini Claude ye gonder.
    pause
    exit /b 1
  )
)
echo Site aciliyor. Bu pencereyi kapatirsan site de kapanir.
call npm run dev -- --open
pause
