@echo off
cd /d "%~dp0"
node scripts/dev.mjs > "%~dp0codex-dev.log" 2>&1
