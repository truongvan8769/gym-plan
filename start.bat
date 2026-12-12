@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  Gym Plan dang chay. Mo tren may tinh: http://localhost:8080
echo  Tren dien thoai (cung wifi), mo mot trong cac dia chi sau:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /C:"IPv4"') do echo     http://%%a:8080
echo.
echo  Dong cua so nay de tat.
python -m http.server 8080 --bind 0.0.0.0
