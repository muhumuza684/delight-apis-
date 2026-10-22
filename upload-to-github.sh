#!/bin/bash
# Mac / Linux version of UPLOAD-TO-GITHUB.bat
cd "$(dirname "$0")"
echo "BEFORE YOU CONTINUE: set the GitHub repository to PRIVATE (Settings > Danger Zone > Change visibility)."
read -p "Press Enter to continue, Ctrl+C to stop "
command -v git >/dev/null || { echo "Install Git first: https://git-scm.com"; exit 1; }
[ -d .git ] || git init -b main
git config user.email >/dev/null || git config user.email "muhumuzabright26@gmail.com"
git config user.name >/dev/null || git config user.name "Bryt Ma Tech UG"
git add -A
git update-index --chmod=+x apis/*/START.command
git commit -m "DELIGHT APIs: 11 tested APIs" || true
git branch -M main
git remote remove origin 2>/dev/null
git remote add origin https://github.com/muhumuza684/delight-apis-.git
git push -u origin main && echo "Done: https://github.com/muhumuza684/delight-apis-"
