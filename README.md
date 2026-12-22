# 🎓 AI-Powered Smart Toy and Educational Game Platform

An AI-powered educational platform designed to make learning interactive, personalized, and engaging through educational games, intelligent assistance, and learner progress tracking.

## 🚀 Project Overview

The AI-Powered Smart Toy and Educational Game Platform combines Artificial Intelligence, educational activities, interactive games, and database-driven progress tracking to create an engaging learning environment.

The platform enables learners to participate in educational activities, interact with an AI-powered companion named **Lumi**, track their learning progress, and explore different topics through games and quizzes.

The system follows a learning cycle:

**Learn → Practice → Play → Analyze → Recommend → Improve**

## ✨ Key Features

- **Interactive Educational Games:** Engaging educational games and activities.
- **AI-Powered Smart Toy Companion:** Lumi provides AI-powered educational assistance.
- **Personalized Learning:** Age-based learning suitability and activity recommendations.
- **12-Level Game Progression:** Structured game progression with three correct answers required to unlock the next stage.
- **Learner Progress Tracking:** Tracks learning activities, scores, attempts, and performance.
- **Quiz Management:** Records quiz attempts, scores, and results.
- **MySQL Database Integration:** Stores learner profiles, activities, progress, and quiz results.
- **Learning Analytics:** Uses recorded learner activity and performance information to understand learning progress.

## 🧩 Learner Age Groups

The platform organizes learning activities into five age-suitability groups:

| Age Group | Age Range |
|---|---|
| Little Explorers | 3–5 years |
| Curious Adventurers | 6–8 years |
| Quest Masters | 9–12 years |
| Innovation League | 13–15 years |
| Future Innovators | 16–18 years |

These groups help determine activity suitability and do not represent an assessment of intelligence or ability.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Database Driver | mysql2 |
| AI Integration | Google Gemini API |
| UI Styling | Tailwind CSS |
| Animations | Motion |
| Icons | Lucide React |
| Development Tools | VS Code, Git, GitHub |
| API Communication | REST API |

## 🏗️ Project Architecture

The application follows a frontend, backend, database, and AI integration architecture.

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
├── api/                     # Backend API and services
├── database/                # MySQL database schema
│   └── schema.sql
├── src/                     # Frontend application source code
├── .vscode/                 # Development environment settings
├── .env.example             # Environment configuration template
├── .gitignore
├── project-architecture.png # System architecture diagram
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

Create a `.env` file in the project root using `.env.example` as the template.

Configure the following variables with your own local credentials:

```env
GEMINI_API_KEY=your_gemini_api_key

DB_HOST=localhost
DB_PORT=3307
DB_USER=toy_app
DB_PASSWORD=your_mysql_password
DB_NAME=smart_toy_platform
```

**Important:** Never upload your actual `.env` file, database passwords, or API keys to GitHub.

### Step 5: Configure MySQL

1. Start your MySQL Server.
2. Create the `smart_toy_platform` database.
3. Configure the database user and connection details.
4. For a fresh database, use `database/schema.sql` to create the required tables.
5. Verify that the application can connect to MySQL.

The database contains four main tables:

- `learner_profiles`
- `learning_activities`
- `learning_progress`
- `quiz_results`

### Step 6: Start the application

For development:

```bash
npm run dev
```

Open the local URL displayed in the terminal. The default Vite development port is 3000.

For production-server execution after building:

```bash
npm run build
npm start
```

## 🗄️ Database Integration

The platform uses MySQL for persistent storage of learner and learning-related information.

The backend communicates with MySQL through application API endpoints.

The database supports:

- Learner profile management.
- Learning activity records.
- Quiz results and performance.
- Topic-based learning progress.
- Learner activity and progress analysis.

Learner and activity information is synchronized with the database through the application's backend integration.

## 🔍 Development and Verification

The following commands are available:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` | Run TypeScript checks |
| `npm run build` | Build the production frontend |
| `npm start` | Start the Express production server |
| `npm run preview` | Preview the production frontend build |

## ⚠️ Current Prototype Limitations

- Learning recommendations are rules-based and are not a validated machine-learning model.
- Topic mastery is an estimate based on recorded learning activity, not an IQ measurement.
- Prototype account storage is not production-grade authentication. Do not use real passwords.
- IoT controls are simulated; generated firmware does not demonstrate physical hardware connectivity.
- Production deployment requires additional security, authentication, authorization, and privacy controls.

## 🔮 Future Enhancements

- Additional educational games and learning activities.
- Improved personalized learning recommendations.
- Enhanced learning analytics and visual reports.
- Further improvements to AI-powered learner assistance.
- Additional testing and performance improvements.
- More advanced adaptive learning capabilities.

## 👨‍💻 Development

Developed as a B.Tech Computer Science and Engineering mini-project with a specialization in Artificial Intelligence and Machine Learning.

**GitHub:** [purshathali-hub](https://github.com/purshathali-hub)

**Repository:** [AI-Powered Smart Toy and Educational Game Platform](https://github.com/purshathali-hub/AI-Powered-Smart-Toy-and-Educational-Game-Platform)
