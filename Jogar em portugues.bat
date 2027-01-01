@echo off
rem Reinstala a traducao (caso o jogo tenha se atualizado) e abre o Proliferate.
setlocal
set "AQUI=%~dp0"
set "RAIZ="
for %%D in ("%AQUI%." "%AQUI%.." "%AQUI%..\.." "%AQUI%..\..\..") do if not defined RAIZ if exist "%%~fD\Proliferate.exe" set "RAIZ=%%~fD"
if not defined RAIZ (
  echo Nao encontrei o Proliferate.exe aqui.
  echo Coloque esta pasta dentro da pasta onde esta o Proliferate.exe e rode de novo.
  pause
  exit /b 1
)
set "SILENCIO=1"
call "%AQUI%Instalar.bat"
if errorlevel 1 exit /b 1
start "" /d "%RAIZ%" "%RAIZ%\Proliferate.exe"
exit /b 0
