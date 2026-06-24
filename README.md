# WhatsApp Broadcaster 🚀

A modern, full-stack WhatsApp Broadcasting application. It enables scheduling and dispatching bulk messages using a headless browser (Puppeteer) via `whatsapp-web.js`, backed by a robust queue system (BullMQ + Redis) and a beautiful React frontend.

---

## 🏗️ Architecture Overview

```mermaid
graph TD
    User([User Browser]) -->|Loads App| Frontend[React / Vite Frontend]
    User -->|Interacts| Backend[Node.js / Express Backend]
    Backend -->|Stores Sessions & Campaigns| MongoDB[(MongoDB)]
    Backend -->|Queue Management| Redis[(Redis / Upstash)]
    Backend -->|Simulates WhatsApp Web| Puppeteer[Headless Chrome / Puppeteer]
```

---

## ✨ Features

- **Authentication via QR Code**: Seamless QR code scanning to authenticate WhatsApp Web sessions.
- **Session Management**: Persistent sessions to avoid re-scanning.
- **Bulk Broadcasting**: Import contacts and send custom text, images, and documents.
- **Message Scheduling & Queuing**: Powered by BullMQ & Redis to handle rate limiting and queue retries.
- **Real-time Status Updates**: Socket.io updates for progress bar, sent/failed metrics, and session states.
- **Dockerized Backend**: Ready-to-go Docker configuration for production environments.

---

## 📁 Repository Structure

- `frontend/` - React frontend built with Vite, TypeScript, and styled components.
- `backend/` - Node.js Express server managing MongoDB, Redis (BullMQ), and Puppeteer session automation.
- `docker-compose.yml` - Docker compose configuration for running MongoDB and Redis locally.

---

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v18+)
- Docker (for database and queue containers)

### 1. Database & Queue Services
Run MongoDB and Redis using Docker Compose:
```bash
docker-compose up -d
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment template and fill in settings:
   ```bash
   cp .env.example .env
   ```
4. Start the backend developer server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 🚀 Cloud Deployment

See [DEPLOYMENT.md](file:///r:/Unique%20Project%20Resume/whatsapp-broadcaster/DEPLOYMENT.md) for a step-by-step guide to deploying the backend to **Render** (via Docker) and the frontend to **Vercel** completely free!
