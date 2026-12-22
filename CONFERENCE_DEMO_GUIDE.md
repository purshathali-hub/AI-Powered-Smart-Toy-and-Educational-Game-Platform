# PRJ_138 — Conference Demo Guide

## Project
AI Powered Smart Toy and Educational Game Platform (Curiosity Kingdom)

## 1. Requirements
- Windows 10/11
- Node.js 20 or newer (Node.js 22 recommended)
- MySQL 8.x (optional for the learner experience; required for MySQL persistence)
- Gemini API key (optional; local fallback questions are available)

## 2. First-time setup
1. Extract the ZIP to a folder such as `C:\PRJ_138`.
2. Open PowerShell in the extracted project folder.
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Copy the environment template:
   ```powershell
   Copy-Item .env.example .env
   ```
5. Edit `.env` and add your own Gemini key and MySQL credentials. Never share this file.
6. If using MySQL, create the database and tables using `database/schema.sql`, and confirm that the MySQL service and configured port are running.

## 3. Start the application
```powershell
npm run dev
```
Open the local URL printed by Vite (normally `http://localhost:3000`). The Vite development server mounts the Express API routes through the configured Vite plugin.

## 4. Suggested live demonstration
1. Register a learner account using a demo email and password (do not use a personal password).
2. Complete the 10-question initial learning assessment.
3. Click **Start Personalized Learning**. The learner hub should open without refreshing.
4. Open a Math Adventure, answer a question, and click **Next Math Adventure**. Questions should vary between requests, including when the local fallback is used.
5. Demonstrate the available games, level progression, rewards, companion, story, progress and simulated IoT screens.
6. Log out. Choose **Parent Login** beside Register and sign in with the same demo account credentials to show the parent dashboard.
7. If MySQL is configured, show learner and activity records in the `smart_toy_platform` database.

## 5. Useful verification commands
```powershell
npm run lint
npm run build
```
Both commands should be run on the presentation laptop after `npm install`. A successful TypeScript check or production build is not a substitute for manually testing each screen.

## 6. Prototype limitations to disclose accurately
- Authentication is browser-local prototype authentication. The Parent Login entry uses the same stored credentials and opens the parent dashboard; there is not yet a server-enforced parent/learner role model. Do not present it as production-secure authentication.
- Learner activity is saved locally first and MySQL activity synchronization is attempted in the background. If MySQL is unavailable, the browser-local learning experience continues; verify the database before claiming a record was persisted remotely.
- AI quest generation requires a valid Gemini key and successful API access. Local fallback questions are provided if AI generation is unavailable.
- Topic mastery and recommendations are prototype calculations/rules, not a clinically or academically validated model.
- The IoT interface is a simulator. It does not establish that a physical smart toy is connected.
- Do not claim ChromaDB/RAG, a validated ML recommender, real hardware integration, or production authentication unless separately implemented and tested.

## 7. Presentation backup plan
Before the conference, run the app once on the actual presentation laptop, complete a sample learner flow, and keep the browser open. If the network or Gemini service is unavailable, the local fallback questions should allow the core learning demo to continue. Keep MySQL running if you plan to demonstrate database persistence.
