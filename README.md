# ChatBuddy Pro

A modern, premium AI chatbot web application built with the MERN/PERN stack principles (React frontend, Node.js + SQLite backend).

## Features

- **Premium UI**: Dark mode + gradient theme similar to top-tier AI applications.
- **Chat Interface**: Interactive chat with conversational history and message bubbles.
- **Voice Support**: Integrated speech-to-text for interacting with the AI.
- **History Tracking**: Robust user session management with an SQLite persistent database.
- **Authentication**: JWT-based secure Login & Signup system (Bcrypt-secured passwords).
- **Backend API Abstraction**: Frontend calls local backend to hide AI API keys completely.

## Quick Start

Follow these instructions to run the application immediately:

1. \`npm install\`  
   *(This will run standard install commands for both client and server automatically via the postinstall script.)*

2. **Add `.env` file**  
   Create a `.env` file inside the `server/` directory and include the following variables (you can copy \`server/.env.example\`):
   \`\`\`env
   PORT=5000
   API_KEY=your_openai_or_openrouter_api_key
   API_URL=https://openrouter.ai/api/v1/chat/completions
   JWT_SECRET=super_secret_jwt_key
   \`\`\`

3. \`npm run dev\`  
   *(This simultaneously starts both the Vite React Development server on port 5173 and the Express server with Nodemon on port 5000.)*

## Architecture

- **/client**: Contains the Vite React frontend with Tailwind CSS and Framer Motion.
- **/server**: Contains the Express server handling security, database initialization (SQLite), rate-limiting, and the abstraction layer for AI integration.

Enjoy using ChatBuddy Pro!
