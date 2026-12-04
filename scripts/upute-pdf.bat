@echo off
REM Obnavlja PDF-ove u mapi upute\ iz istoimenih .html datoteka.
REM Pokrenuti nakon svake izmjene uputa.
setlocal
pushd "%~dp0.."
set "BROWSER=C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist "%BROWSER%" set "BROWSER=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if not exist "%BROWSER%" (
  echo Chrome ili Edge nije pronadjen. Prekidam.
  popd
  exit /b 1
)
for %%F in (upute-za-uredjivanje infrastruktura) do (
  "%BROWSER%" --headless=new --disable-gpu --no-pdf-header-footer --run-all-compositor-stages-before-draw --virtual-time-budget=8000 --print-to-pdf="%CD%\upute\%%F.pdf" "file:///%CD:\=/%/upute/%%F.html"
  echo Gotovo: upute\%%F.pdf
)
popd
endlocal
