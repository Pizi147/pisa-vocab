@echo off
chcp 65001 >nul
title Chay thu PISA Vocab tai may
cd /d "%~dp0vocab-app"

echo.
echo  ============================================
echo   CHAY THU PISA VOCAB TAI MAY
echo   (khong anh huong ban dang chay tren Netlify)
echo  ============================================
echo.

rem ------------------------------------------------------------
rem  QUAN TRONG: PHAI chay qua may chu noi bo (http://localhost).
rem
rem  Mo thang file admin.html bang cach bam dup (file:///...) SE HONG:
rem  trinh duyet chan tai js/common.js va css/style.css vi ly do bao mat,
rem  nen giao dien mat het mau va bao loi kieu
rem  "requireAdmin is not defined".
rem
rem  Vi vay script nay uu tien may chu noi bo. Chi khi may khong co
rem  Python lan Node moi danh mo thang - va se canh bao truoc.
rem ------------------------------------------------------------

rem --- Uu tien 1: Python ---
python -c "print(1)" >nul 2>nul
if %errorlevel%==0 (
  echo  Dang khoi dong may chu Python tai http://localhost:8000
  echo  Doi 2 giay roi trinh duyet se tu mo...
  echo.
  start "" /min cmd /c "timeout /t 2 >nul & start http://localhost:8000/dang-nhap.html"
  echo  De DUNG: bam Ctrl+C hoac dong cua so den nay.
  echo.
  python -m http.server 8000
  goto :eof
)

rem --- Uu tien 2: Node ---
node -e "process.exit(0)" >nul 2>nul
if %errorlevel%==0 (
  echo  Dang khoi dong may chu Node tai http://localhost:8000
  echo  Lan dau co the mat 30-60 giay de tai cong cu, cu doi.
  echo.
  start "" /min cmd /c "timeout /t 8 >nul & start http://localhost:8000/dang-nhap.html"
  echo  De DUNG: bam Ctrl+C hoac dong cua so den nay.
  echo.
  npx --yes http-server -p 8000 -c-1
  goto :eof
)

rem --- Khong co gi: canh bao roi moi mo thang ---
echo  ============================================
echo   CANH BAO
echo  ============================================
echo.
echo  May chua cai Python hoac Node, nen khong chay duoc may chu noi bo.
echo.
echo  Se mo THANG bang trinh duyet (file:///...). Kieu nay:
echo    - Giao dien co the mat mau (CSS khong tai duoc)
echo    - Co the bao loi "requireAdmin is not defined"
echo    - KHONG phai loi cua web - chi la han che cua trinh duyet
echo.
echo  Muon chay thu dung cach, cai mot trong hai:
echo    Python : https://www.python.org/downloads/  (nho tick "Add to PATH")
echo    Node   : https://nodejs.org
echo.
echo  Bam phim bat ky de mo thang...
pause >nul
start "" "dang-nhap.html"
echo.
echo  Da mo. Dong cua so nay bat cu luc nao.
pause
