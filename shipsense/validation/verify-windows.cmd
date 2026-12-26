@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set PYTHONUTF8=1
if not exist ".venv\Scripts\python.exe" (
  py -3.12 -m venv .venv || exit /b 1
)
set "PY=%CD%\.venv\Scripts\python.exe"
"%PY%" -m pip install numpy==2.3.5 pandas==2.2.3 pytest==9.0.2 playwright==1.62.0 || exit /b 1
"%PY%" -m playwright install chromium || exit /b 1
pushd "..\source" || exit /b 1
"%PY%" -m pytest -q tests/test_features.py tests/test_ranking.py
set "status=%errorlevel%"
popd
if not "%status%"=="0" exit /b %status%
"%PY%" check_demo.py || exit /b 1
echo ShipSense checks passed.
