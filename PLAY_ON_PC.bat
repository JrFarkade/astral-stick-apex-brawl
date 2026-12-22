@echo off
title Astral Stick: Apex Brawl - Local Test Server
echo Starting local web server at http://127.0.0.1:8080 ...
python "%~dp0serve.py" --open
pause
