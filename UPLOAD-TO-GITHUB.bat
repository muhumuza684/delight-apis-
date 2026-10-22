@echo off
cd /d "%~dp0"
title Upload DELIGHT APIs to GitHub
echo.
echo BEFORE YOU CONTINUE: on github.com, open the repository, then
echo Settings, then Danger Zone, then Change visibility, then Make private.
echo It holds your full source code. Press Ctrl+C to stop, or any key to continue.
pause >nul
where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed yet. Opening the download page. Install it, then run this again.
  start https://git-scm.com/download/win
  pause
  exit /b
)
if not exist .git git init -b main
git config user.email >nul 2>nul || git config user.email "muhumuzabright26@gmail.com"
git config user.name >nul 2>nul || git config user.name "Bryt Ma Tech UG"
git add -A
for /d %%d in (apis\*) do git update-index --chmod=+x "apis/%%~nxd/START.command"
git commit -m "DELIGHT APIs: 11 tested APIs" 
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/muhumuza684/delight-apis-.git
git push -u origin main
if errorlevel 1 (
  echo.
  echo The upload did not finish. Common causes: the sign-in window was closed,
  echo or the repository is not empty. Fix that and run this file again.
  pause
  exit /b
)
echo.
echo Done. Opening your repository.
start https://github.com/muhumuza684/delight-apis-
pause
