@echo off
setlocal EnableExtensions
cd /d "%~dp0" || exit /b 1
set "PYTHONUTF8=1"
set "SCRIPTPY=.venv\Scripts\python.exe"
if not exist "app.py" goto :unzip
if not exist "outputs\scored_orders.csv" goto :unzip
if exist "%SCRIPTPY%" goto :deps
echo Dang tao moi truong Python 3.12 rieng cho ShipSense...
py -3.12 -m venv .venv
if not errorlevel 1 goto :deps
python -c "import sys;sys.exit(0 if sys.version_info[:2]==(3,12) else 1)"
if errorlevel 1 goto :needpy
python -m venv .venv
if errorlevel 1 goto :problem
:deps
if exist ".venv\shipsense-ready.txt" goto :start
echo Dang cai thu vien. Lan dau can Internet.
"%SCRIPTPY%" -m pip install --disable-pip-version-check -r requirements.txt
if errorlevel 1 goto :problem
"%SCRIPTPY%" -m pip check
if errorlevel 1 goto :problem
echo OK>.venv\shipsense-ready.txt
:start
echo Mo dia chi hien ben duoi trong trinh duyet. Nhan Ctrl+C de dung.
"%SCRIPTPY%" -m streamlit run app.py --server.address=127.0.0.1 --browser.serverAddress=127.0.0.1
if errorlevel 1 goto :problem
exit /b 0
:unzip
echo Hay giai nen day du thu muc ShipSense truoc khi chay.
goto :problem
:needpy
echo Hay cai Python 3.12 64 bit tu python.org va chon Add Python to PATH.
:problem
echo Xem README.md va docs\Huong_dan_ung_dung.md de xu ly su co.
pause
exit /b 1
