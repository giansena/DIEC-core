@echo off

REM Install npm dependencies
call npm install

REM Build the application
call npm run build

REM Copy web.config to dist if exists
if exist "public\web.config" (
    copy public\web.config dist\web.config
)

REM Copy server.js to dist
if exist "server.js" (
    copy server.js dist\server.js
)

echo Deployment completed successfully
