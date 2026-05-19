# Nebula Chat - Quickstart Guide

## Prerequisites
- Node.js 20+
- Docker & Docker Compose (for Postgres and Redis)
- Git

## Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd chatter
   ```

2. **Start Infrastructure Services**
   ```bash
   # Starts PostgreSQL and Redis
   docker-compose up -d
   ```

3. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env # Ensure DATABASE_URL is set to postgresql://postgres:postgres@localhost:5432/nebula
   npx prisma generate
   npx prisma db push
   npm run start:dev
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp .env.example .env # Ensure VITE_API_URL and VITE_WS_URL point to localhost:3000
   npm run dev
   ```

5. **Access Application**
   Open `http://localhost:5173` in your browser.
