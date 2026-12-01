@echo off
rem BCR (Battery CodeR) installer for Windows.
rem Double-click this file (not install.js): it runs install.js with Node.js.
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

echo.
echo  BCR (Battery CodeR) installer
echo  -----------------------------
echo   1. Install into a project folder (recommended)
echo   2. Install for all projects (%USERPROFILE%\.claude)
echo   3. Uninstall from a project folder
echo.
set "CHOICE="
set /p "CHOICE=Choose 1, 2 or 3: "
if "%CHOICE%"=="2" goto global
if "%CHOICE%"=="3" goto uninstall

:project
echo.
set "PROJ="
set /p "PROJ=Paste the project folder path: "
set "PROJ=%PROJ:"=%"
if "%PROJ%"=="" goto project
if not exist "%PROJ%\" (
  echo Folder not found: %PROJ%
  goto project
)
node install.js --dir "%PROJ%"
goto done

:global
node install.js --global
goto done

:uninstall
echo.
set "PROJ="
set /p "PROJ=Paste the project folder path: "
set "PROJ=%PROJ:"=%"
if "%PROJ%"=="" goto uninstall
node install.js --uninstall --dir "%PROJ%"
goto done

:nonode
echo.
echo  Node.js 18 or later is required but was not found.
echo  Install the LTS version from https://nodejs.org, then run install.cmd again.
echo.
pause
exit /b 1

:done
echo.
pause
