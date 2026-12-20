@echo off
setlocal
pushd "%~dp0"
py -3 -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>&1
if not errorlevel 1 (
    py -3 preview.py
    goto done
)
python -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>&1
if not errorlevel 1 (
    python preview.py
    goto done
)
echo Install Python 3.8 or later from https://www.python.org/downloads/
echo Then run Start-Windows.cmd again. See START-HERE.txt for alternatives.
pause
:done
popd
endlocal
