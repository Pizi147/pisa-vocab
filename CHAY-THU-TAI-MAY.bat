@echo off
chcp 65001 >nul
title Chay thu web hoc tu vung tai may
cd /d "%~dp0vocab-app"

echo.
echo  ============================================
echo   CHAY THU WEB TAI MAY
echo   (khong anh huong ban dang chay tren Netlify)
echo  ============================================
echo.

rem ------------------------------------------------------------
rem  Cach 1: mo THANG bang trinh duyet - luon chay duoc.
rem  Du dung file:// nhung web van noi duoc toi Supabase binh thuong.
rem ------------------------------------------------------------
echo  Dang mo trang dang nhap...
start "" "dang-nhap.html"

echo.
echo  Neu trinh duyet da mo - XONG, cu chay thu binh thuong.
echo.
echo  ------------------------------------------------------------
echo  Neu muon chay qua may chu noi bo (giong that hon, cai duoc PWA),
echo  bam phim bat ky de thu. Khong can thi cu dong cua so nay.
echo  ------------------------------------------------------------
pause >nul

rem --- Kiem tra Python THAT (khong phai ban gia cua Microsoft Store) ---
python -c "print(1)" >nul 2>nul
if %errorlevel%==0 (
  echo.
  echo  Dang khoi dong may chu Python tai http://localhost:8000
  echo  Doi 2 giay roi trinh duyet se tu mo...
  start "" /min cmd /c "timeout /t 2 >nul & start http://localhost:8000/dang-nhap.html"
  echo  De DUNG: bam Ctrl+C hoac dong cua so den nay.
  echo.
  python -m http.server 8000
  goto :eof
)

rem --- Thu Node ---
node -e "process.exit(0)" >nul 2>nul
if %errorlevel%==0 (
  echo.
  echo  Dang khoi dong may chu Node tai http://localhost:8000
  echo  Lan dau co the mat 30-60 giay de tai cong cu, cu doi.
  start "" /min cmd /c "timeout /t 8 >nul & start http://localhost:8000/dang-nhap.html"
  echo  De DUNG: bam Ctrl+C hoac dong cua so den nay.
  echo.
  npx --yes http-server -p 8000 -c-1
  goto :eof
)

echo.
echo  May chua cai Python/Node that.
echo  Khong sao - cach mo thang bang trinh duyet o tren van kiem tra duoc het.
echo.
pause
