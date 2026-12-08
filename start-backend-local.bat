@echo off
setlocal
cd /d "%~dp0"

echo Starting E-Commerce Microservices locally...
echo Services are configured to connect to TiDB Cloud (user_db, product_db, card_db, order_db).
echo.

start "Users Service - 8090" cmd /k "cd /d ""%~dp0Backend\Users"" && mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul
start "Product Service - 8099" cmd /k "cd /d ""%~dp0Backend\Product"" && mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul
start "Cart Service - 8083" cmd /k "cd /d ""%~dp0Backend\Cart"" && mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul
start "Order Service - 8091" cmd /k "cd /d ""%~dp0Backend\Order"" && mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul
start "API Gateway - 8000" cmd /k "cd /d ""%~dp0Backend\Gateway"" && mvnw.cmd spring-boot:run"

echo.
echo Backend launch commands submitted.
echo Wait until all services finish starting, then run Frontend\run-frontend.bat.
echo Gateway: http://localhost:8000
endlocal
