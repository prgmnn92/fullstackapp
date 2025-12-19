#!/bin/bash

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Fullstack App Development Server${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️  Dependencies not found. Installing...${NC}\n"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install dependencies${NC}"
        exit 1
    fi
fi

# Check if backend .env exists
if [ ! -f "packages/backend/.env" ]; then
    echo -e "${YELLOW}⚠️  Backend .env not found. Creating from example...${NC}"
    if [ -f "packages/backend/.env.example" ]; then
        cp packages/backend/.env.example packages/backend/.env
        echo -e "${GREEN}✓ Created .env file${NC}"
        echo -e "${YELLOW}  Remember to update JWT_SECRET in packages/backend/.env${NC}\n"
    else
        echo -e "${RED}❌ .env.example not found${NC}"
        exit 1
    fi
fi

# Check if database exists
if [ ! -f "data/app.db" ]; then
    echo -e "${YELLOW}⚠️  Database not found. Setting up...${NC}\n"

    # Create data directory if it doesn't exist
    mkdir -p data

    cd packages/backend

    # Generate and run migrations
    echo -e "${BLUE}Generating migrations...${NC}"
    npm run db:generate

    echo -e "${BLUE}Running migrations...${NC}"
    npm run db:migrate

    cd ../..

    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database setup complete${NC}\n"
    else
        echo -e "${RED}❌ Database setup failed${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Starting Development Servers...${NC}"
echo -e "${GREEN}========================================${NC}\n"
echo -e "${BLUE}Frontend:${NC} http://localhost:5173"
echo -e "${BLUE}Backend:${NC}  http://localhost:3000\n"
echo -e "${YELLOW}Press Ctrl+C to stop both servers${NC}\n"

# Start both servers using npm workspace commands
npm run dev
