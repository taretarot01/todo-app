@echo off
echo [장보기 앱] 프론트엔드 시작 중...
cd /d "%~dp0frontend"
call npm install
echo.
echo 프론트엔드 서버 실행: http://localhost:5173
echo 종료하려면 Ctrl+C 를 누르세요.
echo.
npm run dev
pause
