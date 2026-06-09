@echo off
cd backend
echo Building Vaibhav.Tech Backend...
javac -cp ".;libs/*" ContactServer.java
if %errorlevel% neq 0 (
    echo [ERROR] Compilation failed!
    pause
    exit /b
)
echo Server starting on http://localhost:8080/api/contact
echo Keep this window open while testing your contact form.
java -cp ".;libs/*" ContactServer
pause
