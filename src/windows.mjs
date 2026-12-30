import fs from 'node:fs';
import {order,frameCount} from './roles.mjs';
const home='dist/Windows/';
const store='NaBaoPointers-v1';
const files=order.map(r=>r+(frameCount(r)===1?'.cur':'.ani'));
const which=files.map(n=>'%dst%\\'+n).join(',');
const additional=['AppStarting.cur','Wait.cur'];
let script=String.raw`@echo off
setlocal EnableExtensions DisableDelayedExpansion
title NaBao Cursor Set
rem Local per-user scheme registration. No elevation or downloads.
if not defined LOCALAPPDATA goto :fail
set "root=%LOCALAPPDATA%\NABAO_DIR"
set "key=HKCU\Control Panel\Cursors\Schemes"
set "regtool=%SystemRoot%\System32\reg.exe"
if not "%root:,=%"=="%root%" goto :badpath
for %%T in (Rose Mint) do (
  for %%I in (LIST_OF_FILES) do if not exist "%~dp0%%T\%%I" goto :incomplete
)
echo NaBao - Rose and NaBao - Mint
echo Add two schemes to your account. Your active pointer stays unchanged.
echo.
call :install Rose
if errorlevel 1 goto :fail
call :install Mint
if errorlevel 1 goto :fail
echo Ready. Select NaBao - Rose or NaBao - Mint in the Pointers tab and click Apply.
start "" "%SystemRoot%\System32\control.exe" main.cpl,,1
exit /b 0

:install
set "dst=%root%\%~1"
if not exist "%dst%\" mkdir "%dst%"
if not exist "%dst%\" exit /b 1
for %%I in (LIST_OF_FILES) do (
  copy /y /b "%~dp0%~1\%%I" "%dst%\%%I" >nul
  if errorlevel 1 exit /b 1
)
"%regtool%" add "%key%" /v "NaBao - %~1" /t REG_SZ /d "SCHEME" /f >nul
if errorlevel 1 exit /b 1
"%regtool%" query "%key%" /v "NaBao - %~1" >nul
if errorlevel 1 exit /b 1
exit /b 0

:incomplete
echo Extract the full Windows folder before running Install.cmd.
pause
exit /b 1
:badpath
echo A comma in your profile path prevents automatic registration.
echo Use Browse in the Windows Pointers tab to select Arrow.cur manually.
pause
exit /b 1
:fail
echo Setup did not finish. Use the manual instructions in the readme.
pause
exit /b 1
`;
script=script.replaceAll('LIST_OF_FILES',files.concat(additional).join(' ')).replace('"SCHEME"','"'+which+'"').replace('NABAO_DIR',store);
fs.writeFileSync(home+'Install.cmd',script.replace(/\n/g,'\r\n'),'ascii');
