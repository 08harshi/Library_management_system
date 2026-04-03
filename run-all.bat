@echo off
echo Starting Library Management System...

echo Launching Backend (Spring Boot)...
start "Backend" cmd /k "cd backend && .\mvnw.cmd spring-boot:run"

echo Launching Frontend (React/Vite)...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo Both services are being launched in separate windows.
echo Backend: http://localhost:8081
echo Frontend: http://localhost:5173
pause
