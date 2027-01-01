@echo off
rem Instalador da traducao PT-BR do Proliferate. Acha o jogo, baixa a traducao do GitHub, instala e cria um atalho.
rem Codigo e explicacao: https://github.com/Gehnove/proliferate-pt-br
setlocal
title Proliferate em portugues
set "SITE=https://github.com/Gehnove/proliferate-pt-br/archive/refs/heads/main.zip"
set "TMPD=%TEMP%\proliferate-ptbr-%RANDOM%%RANDOM%"
set "PRIMEIRO="
set "FALHOU="
set "ACHOU="
echo.
echo  Proliferate em portugues - instalador
echo  -------------------------------------
echo.
set "S32=%SystemRoot%\System32"
if not exist "%S32%\curl.exe" goto antigo
if not exist "%S32%\tar.exe" goto antigo

echo  [1/3] Procurando o Proliferate neste computador...
mkdir "%TMPD%" 2>nul
if not exist "%TMPD%\" goto semtemp
type nul > "%TMPD%\lista.txt"
for %%D in ("%~dp0." "%~dp0.." "%~dp0..\..") do if exist "%%~fD\Proliferate.exe" echo %%~fD\Proliferate.exe>> "%TMPD%\lista.txt"
for %%P in ("%USERPROFILE%\Downloads" "%USERPROFILE%\Desktop" "%USERPROFILE%\Documents" "%USERPROFILE%\OneDrive" "%USERPROFILE%\Games" "%PUBLIC%") do if exist "%%~P\" dir /s /b /a-d "%%~P\Proliferate.exe" >> "%TMPD%\lista.txt" 2>nul
for %%L in (C D E F) do for /f "delims=" %%D in ('dir /b /ad %%L:\ 2^>nul') do (
  if exist "%%L:\%%D\Proliferate.exe" echo %%L:\%%D\Proliferate.exe>> "%TMPD%\lista.txt"
  if exist "%%L:\%%D\Proliferate\Proliferate.exe" echo %%L:\%%D\Proliferate\Proliferate.exe>> "%TMPD%\lista.txt"
)
for /f "usebackq delims=" %%F in ("%TMPD%\lista.txt") do call :confere "%%~dpF."
if defined ACHOU goto baixar

echo.
echo  Nao achei o Proliferate sozinho.
echo  Se voce ainda nao tem o jogo, baixe o ZIP em https://proliferatemtg.com/download/ e extraia.
echo  Se ja tem, arraste o arquivo Proliferate.exe para esta janela e aperte Enter.
echo.
set "ESCOLHA="
set /p "ESCOLHA=  Proliferate.exe: "
if not defined ESCOLHA goto semjogo
set ESCOLHA=%ESCOLHA:"=%
for %%F in ("%ESCOLHA%") do call :confere "%%~dpF."
if not defined ACHOU goto semjogo

:baixar
echo.
echo  [2/3] Baixando a traducao...
"%S32%\curl.exe" -L --fail --silent --show-error --retry 2 -o "%TMPD%\ptbr.zip" "%SITE%"
if errorlevel 1 goto semnet
mkdir "%TMPD%\x" 2>nul
"%S32%\tar.exe" -xf "%TMPD%\ptbr.zip" -C "%TMPD%\x"
if not exist "%TMPD%\x\proliferate-pt-br-main\ptbr\cartas.json" goto semnet

echo.
echo  [3/3] Instalando...
set "SILENCIO=1"
for /f "usebackq delims=" %%R in ("%TMPD%\jogos.txt") do call :instala "%%R"
if not defined PRIMEIRO goto erro
call :atalho
rmdir /s /q "%TMPD%" 2>nul
echo.
if defined FALHOU echo  ATENCAO: uma das copias do jogo nao pode ser atualizada. Feche o Proliferate e rode de novo.
echo  Tudo certo! Se o Proliferate estiver aberto, feche e abra de novo.
echo  Abra sempre pelo atalho "Proliferate em portugues" na Area de Trabalho:
echo  assim a traducao volta sozinha quando o jogo se atualizar.
echo.
pause
exit /b 0

:confere
rem so conta se for a pasta do jogo de verdade, e nunca a copia da versao anterior
set "R=%~f1"
if not exist "%R%\Proliferate.exe" exit /b
if not exist "%R%\home\web\app\index.html" exit /b
if not "%R:\previous-version=%"=="%R%" exit /b
set "REPETIDO="
if exist "%TMPD%\jogos.txt" for /f "usebackq delims=" %%J in ("%TMPD%\jogos.txt") do if /i "%%J"=="%R%" set "REPETIDO=1"
if defined REPETIDO exit /b
for %%Z in ("%R%") do (
  >> "%TMPD%\jogos.txt" echo %%~Z
  echo        %%~Z
)
set "ACHOU=1"
exit /b

:instala
set "DEST=%~1\proliferate-pt-br-main"
xcopy "%TMPD%\x\proliferate-pt-br-main" "%DEST%\" /e /i /y /q >nul
if errorlevel 1 goto instalaerro
call "%DEST%\Instalar.bat" <nul >nul
if errorlevel 1 goto instalaerro
for %%Z in ("%~1") do echo        Instalado em %%~Z
if not defined PRIMEIRO set "PRIMEIRO=%~1"
exit /b
:instalaerro
for %%Z in ("%~1") do echo        Nao consegui gravar em %%~Z
set "FALHOU=1"
exit /b

:atalho
set "ALVO=%PRIMEIRO%\proliferate-pt-br-main\Jogar em portugues.bat"
"%S32%\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -Command "$w=New-Object -ComObject WScript.Shell; $a=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Proliferate em portugues.lnk')); $a.TargetPath=$env:ALVO; $a.WorkingDirectory=$env:PRIMEIRO; $a.IconLocation=(Join-Path $env:PRIMEIRO 'Proliferate.exe')+',0'; $a.WindowStyle=7; $a.Save()" >nul 2>nul
if errorlevel 1 echo        Nao consegui criar o atalho. Abra pelo arquivo: "%ALVO%"
exit /b

:antigo
echo  Este Windows nao tem as ferramentas usadas pelo instalador (precisa do Windows 10 ou 11 atualizado).
echo  Siga a instalacao manual em https://github.com/Gehnove/proliferate-pt-br
goto fim
:semtemp
echo  Nao consegui criar uma pasta temporaria.
goto fim
:semjogo
echo.
echo  Essa nao parece ser a pasta do Proliferate (versao ZIP). Nada foi alterado.
goto fim
:semnet
echo.
echo  Nao consegui baixar a traducao. Veja a sua internet e tente de novo. Nada foi alterado.
goto fim
:erro
echo.
echo  Nao consegui instalar. Feche o Proliferate e tente de novo.
:fim
if exist "%TMPD%\" rmdir /s /q "%TMPD%" 2>nul
echo.
pause
exit /b 1
