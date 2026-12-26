# Bachat AI

### Smart AI-Powered Personal Finance and Savings Assistant

<p align="center">
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-TypeScript-3178C6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Build-Vite-646CFF?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge" />
</p>

<p align="center">
  <strong>Spend Smarter. Save Better. Manage Your Money Wisely.</strong>
</p>

<p align="center">
  <a href="https://ai.studio">Live Application</a> |
  <a href="https://ai.studio">Google AI Studio</a> |
  <a href="https://github.com">Report an Issue</a>
</p>

---

## About Bachat AI

**Bachat AI** is an intelligent, AI-powered personal finance assistant designed to help users manage their money, understand spending habits, and make smarter financial decisions.

Powered by **Google Gemini AI**, Bachat AI transforms financial information into meaningful insights, personalized savings recommendations, and practical budgeting guidance.

Whether you want to understand your expenses, improve your budgeting habits, or develop better saving strategies, Bachat AI aims to make personal finance simpler and more accessible.

### Our Mission

To make financial management easier and more accessible through artificial intelligence, helping people develop smarter money-management habits.

---

## Key Features

| Feature | Description |
|---|---|
| AI Financial Insights | Get intelligent financial insights powered by Google Gemini. |
| Smart Savings Suggestions | Discover practical ways to improve your savings habits. |
| Budget Analysis | Understand your budget and financial patterns. |
| Fast Performance | Experience responsive performance powered by Vite. |
| Secure API Handling | Keep sensitive API credentials on the backend using environment variables. |
| Full-Stack Architecture | Organized frontend and backend architecture. |

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | TypeScript, HTML5, CSS3 |
| Build Tool | Vite |
| Backend | Node.js / Bun |
| AI Integration | Google Gemini API |
| Package Manager | Bun / npm |
| Configuration | Environment Variables |

---

## Project Structure

```text
bachat-ai/
│
├── .aistudio/             # AI Studio configurations
├── src/                   # Frontend source code
│   ├── components/        # UI components
│   └── ...                # Application logic
│
├── .env.example           # Environment variables template
├── index.html             # Main HTML entry point
├── metadata.json          # Application metadata
├── package.json           # Dependencies and scripts
├── server.ts              # Backend API server
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite configuration
```

---

## Getting Started

Follow these instructions to run Bachat AI locally.

### Prerequisites

Make sure you have the following installed:

- Node.js (v18 or later) or Bun
- npm or Bun package manager
- Google Gemini API Key

Get your API key from [Google AI Studio](https://aistudio.google.com/).

### Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd bachat-ai
```

### Install Dependencies

Using npm:

```bash
npm install
```

Or using Bun:

```bash
bun install
```

### Configure Environment Variables

Create a `.env.local` file in your project's root directory.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

**Important:** Never expose your API key in frontend code or upload your `.env.local` file to GitHub.

### Run the Application

Using npm:

```bash
npm run dev
```

Or using Bun:

```bash
bun run dev
```

Open the local URL displayed in your terminal.

Default Vite development address:

```text
http://localhost:5173
```

---

## Live Demo

<p align="center">
  <a href="https://ai.studio">
    <img src="https://img.shields.io/badge/Launch-Bachat_AI-16A34A?style=for-the-badge" />
  </a>
</p>

Experience AI-powered financial assistance directly in your browser.

---

## Security and Privacy

Security is an important part of Bachat AI.

- API credentials should remain on the server.
- Environment variables are used for sensitive configuration.
- Never commit private API keys to a public repository.
- Financial information should be handled responsibly.

---

## Future Improvements

Potential features for future development:

- [ ] Personal expense tracking
- [ ] Monthly budget planning
- [ ] Interactive financial dashboards
- [ ] Income and expense visualization
- [ ] AI-powered spending analysis
- [ ] Personalized savings goals
- [ ] Monthly financial reports
- [ ] Multi-currency support
- [ ] User authentication and secure profiles

---

## Contributing

Contributions are welcome.

If you have ideas to improve Bachat AI, feel free to:

1. Fork this repository.
2. Create a new feature branch.
3. Make your changes.
4. Submit a Pull Request.

For bugs and suggestions, please open an issue.

---

## Support the Project

If you find Bachat AI interesting or useful, consider giving this repository a star on GitHub.

Your support helps encourage further development.

---

<p align="center">
  <strong>Bachat AI</strong>
  <br/>
  Spend Smarter. Save Better. Think Financially.
  <br/><br/>
  Made with care and artificial intelligence.
</p>
