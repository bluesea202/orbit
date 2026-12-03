@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "& ([scriptblock]::Create((Get-Content -LiteralPath './data/update.ps1' -Raw -Encoding UTF8)))"
pause
