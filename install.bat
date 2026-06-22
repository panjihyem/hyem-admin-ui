@echo off
set PATH=C:\Program Files\nodejs;%PATH%
cd /d %~dp0
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json
npm install
