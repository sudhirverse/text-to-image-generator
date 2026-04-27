# AI Creative Studio (SaaS Platform)

A full-stack, production-ready AI image and video generator built with React, Node.js, MongoDB, and Pollinations.ai.

## ✨ Advanced Features
- **Prompt Intelligence**: Automatically enhances simple prompts into highly detailed descriptions using AI.
- **Voice-to-Image**: Speak your ideas directly into the microphone to generate images (Web Speech API).
- **Image-to-Image Generation**: Provide a base image URL to guide the AI's generation style.
- **Text-to-Video Slideshow**: Automatically generates a sequence of images and stitches them into a downloadable WebM video directly in the browser!
- **SaaS Architecture**: 
  - Complete User Authentication (Signup/Login) with JWT.
  - Credit-based usage system (Users start with 10 credits).
  - Secure MongoDB database to store user profiles and generation history.

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, React Router, Framer Motion, Vanilla CSS (Glassmorphism Dark Theme).
- **Backend**: Node.js, Express, Mongoose, JSON Web Tokens (JWT), bcryptjs.
- **Database**: MongoDB (Local or Atlas).
- **AI Engine**: Pollinations.ai (Free Stable Diffusion and LLM APIs). *Note: We migrated to Pollinations because Hugging Face now requires credit card billing for Serverless Inference.*

## 🚀 Setup Instructions

### 1. Database Setup
1. Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Create a cluster and get your connection string (URI).
3. Open `backend/.env` and add:
   ```env
   PORT=5000
   JWT_SECRET=your_super_secret_key_here
   MONGODB_URI=your_mongodb_atlas_uri_here
   ```
*(Note: If `MONGODB_URI` is missing, the backend will run in "Mock Mode" so you can still test the UI, but progress won't be saved).*

### 2. Run Locally
**Terminal 1 (Backend):**
```bash
cd backend
npm install
node server.js
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm install
npm run dev
```

## 🌍 Deployment Guide

### Deploying the Backend (Render)
1. Push your code to a GitHub repository.
2. Go to [Render](https://render.com) and create a new **Web Service**.
3. Connect your GitHub repository and select the `backend` folder as the Root Directory.
4. Set Build Command: `npm install`
5. Set Start Command: `node server.js`
6. Add your Environment Variables (`MONGODB_URI`, `JWT_SECRET`).
7. Click Deploy!

### Deploying the Frontend (Vercel)
1. Go to [Vercel](https://vercel.com) and import your GitHub repository.
2. Set the Framework Preset to **Vite**.
3. Set the Root Directory to `frontend`.
4. In the `App.jsx` and `AuthContext.jsx` files, change all `http://localhost:5000` URLs to your new Render Backend URL before deploying!
5. Click Deploy!

## 🎓 Why this is Startup-Level
This project demonstrates modern full-stack decoupling, secure JWT authentication, state management via Context API, and integration of complex Browser APIs (MediaRecorder for video, SpeechRecognition for voice). It is a perfect showcase for final year projects and technical interviews.
