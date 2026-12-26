<div align="center">

# 💸 Bachat AI
### *Smart AI-Powered Savings & Personal Finance Assistant*

<p>
  <a href="https://ai.studio">
    <img src="https://shields.io" alt="Live Demo" />
  </a>
  <a href="https://ai.studio">
    <img src="https://shields.io" alt="Built with Gemini" />
  </a>
  <a href="https://typescriptlang.org">
    <img src="https://shields.io" alt="TypeScript" />
  </a>
  <a href="https://vitejs.dev">
    <img src="https://shields.io" alt="Vite" />
  </a>
  <a href="https://bun.sh">
    <img src="https://shields.io" alt="Bun" />
  </a>
</p>

<p>
  <a href="https://ai.studio">🌐 Launch Live App</a> •
  <a href="https://ai.studio">✨ Open in AI Studio</a> •
  <a href="https://github.com">🐛 Report Bug</a>
</p>

</div>

---

## 📖 Overview

**Bachat AI** is an intelligent, full-stack financial assistant designed to simplify budgeting, track expenses, and offer smart savings insights powered by **Google Gemini**. Built with a modern **TypeScript + Vite** frontend and a custom **TypeScript backend server**, it delivers fast, responsive, and actionable financial guidance.

---

## ✨ Key Features

- 🤖 **AI Financial Insights** — Personalized savings recommendations and budget analysis powered by the Gemini API.
- ⚡ **Blazing Fast Performance** — Built on Vite with TypeScript for instant hot-reloading and optimized production builds.
- 🔒 **Secure API Handling** — Environment-based configuration keeping your `GEMINI_API_KEY` safe on the backend.
- 🧩 **Full-Stack Architecture** — Clean separation between client UI (`src/`) and backend logic (`server.ts`).

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | TypeScript, HTML5, CSS, Vite |
| **Backend** | Node.js / Bun (`server.ts`) |
| **AI Engine** | Google Gemini API |
| **Package Manager** | Bun (`bun.lock`) / npm |

---

## 📂 Project Structure

```text
bachat-ai/
├── .aistudio/          # Google AI Studio project configurations
├── src/                # Frontend source code, components, and UI logic
├── .env.example        # Template for environment variables
├── index.html          # Application entry point
├── metadata.json       # App metadata and AI Studio settings
├── package.json        # Dependencies and scripts
├── server.ts           # Backend API server
├── tsconfig.json       # TypeScript compiler configuration
└── vite.config.ts      # Vite bundler configuration
```

---

## 🚀 Getting Started

Follow these steps to set up and run **Bachat AI** on your local machine.

### 1. Prerequisites
Make sure you have **Node.js** (v18+) or **Bun** installed on your system, along with a valid **Gemini API Key** from [Google AI Studio](https://google.com).

### 2. Clone the Repository
```bash
git clone https://github.com
cd bachat-ai
```

### 3. Install Dependencies
Using **npm**:
```bash
npm install
```
*(Or using **Bun**: `bun install`)*

### 4. Configure Environment Variables
Create a `.env.local` file in the root directory (or copy `.env.example`) and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 5. Run the Application
Start the local development server:
```bash
npm run dev
```
*(Or using **Bun**: `bun run dev`)*

Once running, open your browser and navigate to the local URL shown in your terminal (typically `http://localhost:5173` or `http://localhost:3000`).

---

## 🌐 Live Deployment

Try the live app directly in your browser without any setup:  
👉 **[bachatai.ai.studio](https://ai.studio)**

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com) or submit a pull request.

---

<div align="center">
  Made with ❤️ by <a href="https://github.com">Basim</a>
</div>

