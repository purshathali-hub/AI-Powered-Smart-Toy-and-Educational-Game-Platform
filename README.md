# 🎓 AI-Powered Smart Toy and Educational Game Platform

An AI-powered educational platform designed to make learning interactive, personalized, and engaging through educational games, intelligent assistance, and learner progress tracking.

## 🚀 Project Overview

The AI-Powered Smart Toy and Educational Game Platform combines Artificial Intelligence, educational activities, interactive games, and database-driven progress tracking to create an engaging learning environment.

The platform allows learners to participate in educational activities, interact with an AI-powered companion, track their learning progress, and explore different topics through games and quizzes.

## ✨ Key Features

- **Interactive Educational Games:** Learning through engaging activities and games.
- **AI-Powered Smart Toy Companion:** AI-based assistance to support learners and answer educational questions.
- **Personalized Learning:** Learning activities designed around learner profiles and progress.
- **Learner Progress Tracking:** Records learning activities, scores, attempts, and performance.
- **Quiz Management:** Supports quizzes and stores quiz results.
- **MySQL Database Integration:** Stores learner profiles, learning activities, progress information, and quiz results.
- **Learning Analytics:** Uses learner activity and performance information to understand learning progress.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| AI Integration | Google Gemini API |
| Development Tools | VS Code, Git, GitHub |
| API Communication | REST API |

## 🏗️ Project Architecture

The application follows a frontend, backend, and database architecture.

1. **Frontend:** Provides the user interface, educational games, and learner interactions.
2. **Backend:** Handles API requests, application logic, and communication with the database and AI service.
3. **MySQL Database:** Stores learner information, activities, progress, and quiz results.
4. **AI Integration:** Supports the smart toy companion with AI-powered educational responses.

### Architecture Diagram

![AI Smart Toy Platform Architecture](project-architecture.png)
## 📂 Project Structure

```text
AI-Powered-Smart-Toy-and-Educational-Game-Platform/
│
├── api/                 # Backend API and application services
├── database/            # Database-related files
├── src/                 # Frontend application source code
├── .vscode/             # Development environment settings
├── .env.example         # Environment configuration template
├── .gitignore
├── README.md
└── package.json
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MySQL Server
- Google Gemini API key
- Visual Studio Code (recommended)

### Step 1: Clone the repository

```bash
git clone https://github.com/purshathali-hub/AI-Powered-Smart-Toy-and-Educational-Game-Platform.git
```

### Step 2: Open the project directory

```bash
cd AI-Powered-Smart-Toy-and-Educational-Game-Platform
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure environment variables

Create a `.env` file using `.env.example` as the template.

Add the required database configuration and Gemini API key using your own local credentials.

**Important:** Never upload your actual `.env` file, database passwords, or API keys to GitHub.

### Step 5: Configure MySQL

- Start your MySQL Server.
- Create and configure the project database.
- Apply the database setup files provided in the `database/` directory.
- Verify the database connection using the configured application settings.

### Step 6: Start the application

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

## 🗄️ Database Integration

The platform uses MySQL for persistent storage of application data, including:

- Learner profiles
- Learning activities
- Learning progress
- Quiz results

The backend communicates with MySQL through application API endpoints, supporting data persistence during learner interactions.

## 🎯 Project Objective

The primary objective is to make education more interactive by combining AI assistance, educational games, personalized learning experiences, and learner progress analysis in a single platform.

## 🔮 Future Enhancements

- Additional educational games and learning activities.
- Improved personalized learning recommendations.
- Enhanced learning analytics and visual reports.
- Further improvements to AI-powered learner assistance.
- Additional testing and performance improvements.

## 👨‍💻 Development

Developed as a B.Tech Computer Science and Engineering mini-project with a specialization in Artificial Intelligence and Machine Learning.

**GitHub:** [purshathali-hub](https://github.com/purshathali-hub)

---

⭐ If you find this project interesting, feel free to explore the repository!
