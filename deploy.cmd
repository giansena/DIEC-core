@echo off
setlocal enabledelayedexpansion

REM Definir variables
set DEPLOYMENT_SOURCE=%CD%
set DEPLOYMENT_TARGET=%DEPLOYMENT_SOURCE%

echo Deployment source: %DEPLOYMENT_SOURCE%
echo Deployment target: %DEPLOYMENT_TARGET%

REM Node Modules Setup
set NPM_CMD=call npm

echo.
echo Installing npm dependencies...
%NPM_CMD% install --production
if !ERRORLEVEL! NEQ 0 goto error

echo.
echo Building application...
%NPM_CMD% run build
if !ERRORLEVEL! NEQ 0 goto error

echo.
echo Deployment completed successfully
goto end

:error
echo An error occurred during deployment.
exit /b 1

:end