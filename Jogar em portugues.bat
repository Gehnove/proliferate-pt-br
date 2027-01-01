@echo off
rem Abre o Proliferate em portugues e cuida da traducao:
rem   1. baixa a traducao nova do GitHub, se houver;
rem   2. recoloca a traducao, caso o jogo tenha se atualizado;
rem   3. abre o jogo e fica de olho: se ele se atualizar aberto, a traducao volta sozinha.
rem Codigo: https://github.com/Gehnove/proliferate-pt-br
setlocal
set "S32=%SystemRoot%\System32"
if "%~1"=="rodando" goto roda
rem roda a partir de uma copia, porque este arquivo tambem pode ser atualizado
set "ORIGEM=%~dp0"
set "COPIA=%TEMP%\proliferate-ptbr-jogar-%RANDOM%.bat"
copy /y "%~f0" "%COPIA%" >nul
if errorlevel 1 goto semcopia
"%COPIA%" rodando
:semcopia
echo Nao consegui preparar o arquivo temporario.
pause
exit /b 1

:roda
title Proliferate em portugues - pode minimizar
cd /d "%TEMP%"
set "RAIZ="
for %%D in ("%ORIGEM%." "%ORIGEM%.." "%ORIGEM%..\.." "%ORIGEM%..\..\..") do if not defined RAIZ if exist "%%~fD\Proliferate.exe" set "RAIZ=%%~fD"
if not defined RAIZ goto semjogo
set "SILENCIO=1"
call :novidade
call "%ORIGEM%Instalar.bat"
if errorlevel 1 goto fim
start "" /d "%RAIZ%" "%RAIZ%\Proliferate.exe"
if defined TESTE_SEM_VIGIA goto fim
echo.
echo Pode minimizar esta janela. Ela recoloca a traducao se o jogo se atualizar
echo e fecha sozinha uns minutos depois que voce sair do Proliferate.

set /a PARADO=0
:vigia
"%S32%\ping.exe" -n 4 127.0.0.1 >nul
if exist "%RAIZ%\.update-journal" goto mexendo
if not exist "%RAIZ%\home\web\app\index.html" goto mexendo
if not exist "%RAIZ%\home\web\app\ptbr\ptbr.js" call :recoloca
"%S32%\tasklist.exe" /fi "imagename eq Proliferate.exe" 2>nul | "%S32%\find.exe" /i "Proliferate.exe" >nul
if not errorlevel 1 goto mexendo
set /a PARADO+=1
if %PARADO% geq 60 goto fim
goto vigia
:mexendo
set /a PARADO=0
goto vigia

:recoloca
echo O jogo se atualizou: recolocando a traducao...
call :novidade
call "%ORIGEM%Instalar.bat"
exit /b

:novidade
rem compara a versao daqui com a do GitHub; sem internet, segue com a que ja tem
if not exist "%S32%\curl.exe" exit /b
if not exist "%S32%\tar.exe" exit /b
set "AQUIV="
set "NOVAV="
for /f "usebackq delims=" %%V in ("%ORIGEM%versao.txt") do if not defined AQUIV set "AQUIV=%%V"
set "T=%TEMP%\proliferate-ptbr-%RANDOM%%RANDOM%"
mkdir "%T%" 2>nul
"%S32%\curl.exe" -L --fail --silent --max-time 8 -o "%T%\versao.txt" https://raw.githubusercontent.com/Gehnove/proliferate-pt-br/main/versao.txt
if errorlevel 1 goto limpa
for /f "usebackq delims=" %%V in ("%T%\versao.txt") do if not defined NOVAV set "NOVAV=%%V"
"%S32%\findstr.exe" /r /b "[0-9][0-9]/[0-9][0-9]/[0-9][0-9][0-9][0-9]" "%T%\versao.txt" >nul
if errorlevel 1 goto limpa
if not defined NOVAV goto limpa
if "%NOVAV%"=="%AQUIV%" goto limpa
echo Baixando a traducao nova...
"%S32%\curl.exe" -L --fail --silent --show-error --max-time 120 -o "%T%\t.zip" https://github.com/Gehnove/proliferate-pt-br/archive/refs/heads/main.zip
if errorlevel 1 goto limpa
mkdir "%T%\x"
"%S32%\tar.exe" -xf "%T%\t.zip" -C "%T%\x"
if errorlevel 1 goto limpa
if not exist "%T%\x\proliferate-pt-br-main\ptbr\cartas.json" goto limpa
if not exist "%T%\x\proliferate-pt-br-main\Instalar.bat" goto limpa
"%S32%\xcopy.exe" "%T%\x\proliferate-pt-br-main" "%ORIGEM%." /e /i /y /q >nul
:limpa
rmdir /s /q "%T%" 2>nul
exit /b

:semjogo
echo Nao encontrei o Proliferate.exe aqui.
echo Coloque esta pasta dentro da pasta onde esta o Proliferate.exe e rode de novo.
pause
:fim
(goto) 2>nul & del "%~f0"
