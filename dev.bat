@echo off
setlocal

echo ========================================
echo   Fullstack App Development Server
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo [WARNING] Dependencies not found. Installing...
    echo.
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies
        exit /b 1
    )
)

REM Check if backend .env exists
if not exist "packages\backend\.env" (
    echo [WARNING] Backend .env not found. Creating from example...
    if exist "packages\backend\.env.example" (
        copy packages\backend\.env.example packages\backend\.env
        echo [SUCCESS] Created .env file
        echo [INFO] Remember to update JWT_SECRET in packages\backend\.env
        echo.
    ) else (
        echo [ERROR] .env.example not found
        exit /b 1
    )
)

REM Check if database exists
if not exist "data\app.db" (
    echo [WARNING] Database not found. Setting up...
    echo.

    REM Create data directory if it doesn't exist
    if not exist "data\" mkdir data

    cd packages\backend

    REM Generate and run migrations
    echo Generating migrations...
    call npm run db:generate

    echo Running migrations...
    call npm run db:migrate

    cd ..\..

    if errorlevel 1 (
        echo [ERROR] Database setup failed
        exit /b 1
    ) else (
        echo [SUCCESS] Database setup complete
        echo.
    )
)

echo ========================================
echo   Starting Development Servers...
echo ========================================
echo.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3000
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Start both servers
call npm run dev
