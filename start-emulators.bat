@echo off
echo Starting Firebase Emulators for Chinese Learning App...
echo.
echo Make sure Firebase CLI is installed: npm install -g firebase-tools
echo Make sure you are logged in: firebase login
echo.
echo Press any key to start emulators...
pause > nul

firebase emulators:start --only auth,database --import=./firebase-data --export-on-exit=./firebase-data