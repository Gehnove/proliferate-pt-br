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
if not exist "%AQUI%ptbr\ptbr.js" (
  echo Faltam arquivos. Extraia o ZIP inteiro antes de rodar o Instalar.bat.
  pause
  exit /b 1
)
if not exist "%APP%\ptbr" mkdir "%APP%\ptbr"
for %%F in (ptbr.js balao.js imagens.js interface.js interface.txt cartas.json tipos.json) do (
  copy /y "%AQUI%ptbr\%%F" "%APP%\ptbr\%%F" >nul
  if errorlevel 1 goto erro
  if not exist "%APP%\ptbr\%%F" goto erro
)
find "ptbr/ptbr.js" "%APP%\index.html" >nul
if not errorlevel 1 goto ok
copy /y "%APP%\index.html" "%APP%\index.html.original" >nul
if not exist "%APP%\index.html.original" goto erro
>>"%APP%\index.html" echo.
>>"%APP%\index.html" echo ^<script type="module" src="ptbr/ptbr.js"^>^</script^>
find "ptbr/ptbr.js" "%APP%\index.html" >nul
if errorlevel 1 goto erro
:ok
echo Pronto. Feche e abra o Proliferate.
for /f "usebackq delims=" %%V in ("%AQUI%versao.txt") do echo Versao da traducao: %%V
if not defined SILENCIO pause
exit /b 0
:erro
echo Nao consegui gravar os arquivos. Feche o Proliferate e tente de novo.
pause
exit /b 1
