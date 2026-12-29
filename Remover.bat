@echo off
setlocal
set "AQUI=%~dp0"
set "APP="
for %%D in ("%AQUI%." "%AQUI%.." "%AQUI%..\.." "%AQUI%..\..\..") do if not defined APP if exist "%%~fD\home\web\app\index.html" set "APP=%%~fD\home\web\app"
if not defined APP (
  echo Nao encontrei o Proliferate aqui.
  echo Coloque esta pasta dentro da pasta onde esta o Proliferate.exe e rode de novo.
  pause
  exit /b 1
)
find "ptbr/ptbr.js" "%APP%\index.html" >nul
if errorlevel 1 goto arquivos
rem O Instalar.bat guarda a pagina original logo antes de acrescentar a linha
if not exist "%APP%\index.html.original" goto erro
find "</html>" "%APP%\index.html.original" >nul
if errorlevel 1 goto erro
copy /y "%APP%\index.html.original" "%APP%\index.html" >nul
find "ptbr/ptbr.js" "%APP%\index.html" >nul
if not errorlevel 1 goto erro
del "%APP%\index.html.original"
:arquivos
if exist "%APP%\ptbr" rmdir /s /q "%APP%\ptbr"
echo Traducao removida. Feche e abra o Proliferate.
pause
exit /b 0
:erro
echo Nao consegui remover a traducao. Feche o Proliferate e tente de novo.
pause
exit /b 1
