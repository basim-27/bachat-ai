<div align="center">

# 💸 Bachat AI
### *Smart AI-Powered Savings & Personal Finance Assistant*

[![Built with Gemini](https://shields.io)](https://ai.studio)
[![TypeScript](https://shields.io)](https://typescriptlang.org)
[![Vite](https://shields.io)](https://vitejs.dev)
[![Bun / Node.js](https://shields.io)](https://nodejs.org)

[✨ Live Preview in Google AI Studio](https://ai.studio) · [🐛 Report Bug](https://github.com) · [💡 Request Feature](https://github.com)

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

## 🌐 Try Online

Don't want to set it up locally? Test and interact with the app directly in **Google AI Studio**:  
👉 **[Open Bachat AI in Google AI Studio](https://ai.studio)**

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com) or submit a pull request.

---

<div align="center">
  Made with ❤️ by <a href="https://github.com">Basim</a>
</div>
