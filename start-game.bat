@echo off
setlocal
start "" "%~dp0index.html"
if errorlevel 1 (
  echo Oyunu acmaq ucun index.html faylini brauzerde acin.
  pause
)
endlocal
