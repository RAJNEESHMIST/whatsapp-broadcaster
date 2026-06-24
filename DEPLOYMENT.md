# Free Deployment Guide

This guide describes how to deploy the entire **WhatsApp Broadcaster** platform in the cloud using 100% free hosting tiers.

---

## Architecture Overview

```mermaid
graph TD
    User([User Browser]) -->|Loads App| Vercel[Vercel: React Frontend]
    User -->|Interacts| Render[Render: Node.js Backend API]
    Render -->|Stores Session & Campaigns| MongoDB[MongoDB Atlas Free Tier]
    Render -->|Schedules Dispatch Jobs| Upstash[Upstash Redis Free Tier]
    Render -->|Simulates WhatsApp Web| Puppeteer[Headless Chrome / Puppeteer]
```

---

## Step 1: Database Setup (MongoDB Atlas)

MongoDB Atlas offers a permanent **Shared Free Tier (M0)** cluster (512MB storage), which is perfect for this project.

1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a new project and select **Create a Database** -> **M0 (Free)**.
3. Choose your preferred cloud provider and region (closest to your users).
4. Under **Database Access**, create a database user and password. Keep these secure.
5. Under **Network Access**, click **Add IP Address** and set it to **Allow Access from Anywhere (`0.0.0.0/0`)**. This is required so Render can connect to your database.
6. Retrieve your MongoDB Connection String:
   - Click **Connect** -> **Drivers** -> Copy the `mongodb+srv://...` URI.
   - Replace `<password>` with your database user's password.

---

## Step 2: Queue Setup (Upstash Redis)

Upstash offers serverless Redis with a free tier of **10,000 requests per day**, which matches BullMQ's needs.

1. Go to [upstash.com](https://upstash.com) and log in with GitHub/Google.
2. Click **Create Database**.
3. Name it `whatsapp-broadcaster-redis` and select a region close to your backend database.
4. Once created, copy the connection details from the **Redis Connect** section:
   - Copy the host name (e.g. `redis://default:xxxx@your-db.upstash.io:6379`).
   - Extract the host, port, username (`default`), and password.

---

## Step 3: Backend Deployment (Render.com via Docker)

Since the backend executes Puppeteer (headless Chrome) for WhatsApp Web authentication, standard free Node.js hosting fails due to missing Linux GUI libraries. We bypass this limitation by using **Docker** on **Render's Free Web Service Tier**.

1. Push your repository to GitHub or GitLab.
2. Sign up or log into [Render.com](https://render.com).
3. Click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. Configure the Web Service:
   - **Name**: `whatsapp-broadcaster-backend`
   - **Environment**: Select **Docker** (Render will automatically read our `backend/Dockerfile`).
   - **Branch**: `main` or your current branch.
   - **Region**: Same region as your database.
   - **Instance Type**: Select **Free**.
6. Click **Advanced** and add the following **Environment Variables**:
   - `PORT`: `5000`
   - `MONGODB_URI`: `<Your MongoDB Atlas connection URI>`
   - `REDIS_HOST`: `<Your Upstash Redis host name>`
   - `REDIS_PORT`: `<Your Upstash Redis port (usually 6379)>`
   - `REDIS_USERNAME`: `default`
   - `REDIS_PASSWORD`: `<Your Upstash Redis password>`
   - `JWT_SECRET`: `<A random secure text for authentication token signing>`
   - `PUPPETEER_HEADLESS`: `true`
   - `PUPPETEER_EXECUTABLE_PATH`: `/usr/bin/google-chrome-stable` (Already configured in Docker env, but good to define)
7. Click **Create Web Service**. Render will build the Docker container and launch the server. Note down your backend URL (e.g. `https://whatsapp-broadcaster-backend.onrender.com`).

---

## Step 4: Frontend Deployment (Vercel)

Vercel provides optimized static hosting with a free tier. Vite proxies are only for local development; in production, Vercel will forward API requests to our Render URL.

1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. Select the `frontend` directory as the root folder.
5. In **Build & Development Settings**, configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
6. Under **Environment Variables**, add the API endpoint:
   - `VITE_API_URL`: `<Your Render Backend API URL, e.g. https://whatsapp-broadcaster-backend.onrender.com>`
7. Click **Deploy**. Vercel will build the React build outputs and deploy your application.

---

## Step 5: Post-Deployment Production Routing

To handle API proxy routing in production on Vercel without changing React code, create a file named `vercel.json` inside your `frontend` directory with the following content:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://<your-render-backend-url>/api/$1" },
    { "source": "/uploads/(.*)", "destination": "https://<your-render-backend-url>/uploads/$1" },
    { "source": "/socket.io/(.*)", "destination": "https://<your-render-backend-url>/socket.io/$1" }
  ]
}
```
Replace `<your-render-backend-url>` with your actual Render service domain.
This routes all your React `/api/*` and `/socket.io/*` traffic seamlessly to the Render backend!
