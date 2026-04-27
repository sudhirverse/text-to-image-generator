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


