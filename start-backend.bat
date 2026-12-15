@echo off
echo [장보기 앱] 백엔드 시작 중...
cd /d "%~dp0backend"
pip install -r requirements.txt --quiet
echo.
echo 백엔드 서버 실행: http://localhost:8000
echo 종료하려면 Ctrl+C 를 누르세요.
echo.
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
