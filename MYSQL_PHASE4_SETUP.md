# MySQL Integration — Setup and Verification

## 1. Overview

The AI-Powered Smart Toy and Educational Game Platform uses MySQL for storing learner information, learning activities, progress records, and quiz results.

The backend uses Node.js, Express.js, and the `mysql2` package to communicate with the MySQL database.

The frontend communicates with backend API endpoints to support learner and activity data synchronization.

## 2. Technology Requirements

- Node.js and npm
- MySQL Server 8.x
- MySQL database and user with appropriate permissions
- Visual Studio Code or another development environment
- Git

## 3. Environment Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the following variables:

```env
GEMINI_API_KEY=your_gemini_api_key
DB_HOST=localhost
DB_PORT=3307
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=smart_toy_platform
```

Replace the example values with your own local configuration.

**Important:** Never commit `.env` or expose database passwords and API keys in the public repository.

## 4. Database Structure

The application uses the following four main tables:

| Table | Purpose |
|---|---|
| `learner_profiles` | Stores learner profile information. |
| `learning_activities` | Stores completed learning activities and performance details. |
| `learning_progress` | Stores topic-wise learner progress. |
| `quiz_results` | Stores quiz performance and result information. |

The database schema reference is available at:

`database/schema.sql`

The schema file documents the table definitions and can be used as a reference when recreating the database.

## 5. Installation

Install project dependencies:

```bash
npm install
```

Configure the `.env` file before starting the application.

## 6. Running the Application

Start the development server:

```bash
npm run dev
```

The Vite development server uses:

`http://localhost:3000`

The backend API routes are available through the application server.

## 7. Database API Endpoints

The backend provides database-related endpoints under:

`/api/toy`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/toy/database/health` | Checks database connectivity. |
| POST | `/api/toy/database/learners` | Creates or synchronizes learner information. |
| POST | `/api/toy/database/activities` | Records learning activity information. |
| GET | `/api/toy/database/progress/:learnerKey` | Retrieves learner progress. |

These endpoints support communication between the application and the MySQL database.

## 8. Application Data Synchronization

The frontend activity workflow is integrated with backend database services.

During application usage, learner information and learning activity records are sent to the backend for database storage.

The database integration supports:

- Learner profile synchronization.
- Learning activity recording.
- Learner progress storage.
- Quiz result storage.
- Database connectivity checks.

Actual records can be verified using MySQL queries.

## 9. Database Verification

Connect to the configured MySQL database and run:

```sql
USE smart_toy_platform;

SHOW TABLES;

SELECT COUNT(*) FROM learner_profiles;

SELECT COUNT(*) FROM learning_activities;

SELECT COUNT(*) FROM learning_progress;

SELECT COUNT(*) FROM quiz_results;
```

To inspect recent learner records:

```sql
SELECT *
FROM learner_profiles
ORDER BY id DESC;
```

To inspect recent learning activities:

```sql
SELECT *
FROM learning_activities
ORDER BY id DESC
LIMIT 10;
```

To inspect quiz results:

```sql
SELECT *
FROM quiz_results
ORDER BY id DESC
LIMIT 10;
```

## 10. Development Commands

TypeScript verification:

```bash
npm run lint
```

Production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## 11. Troubleshooting

### Database connection failure

- Check whether MySQL Server is running.
- Verify the database host and port.
- Verify the database name and user credentials.
- Confirm that the database user has the required permissions.
- Check the backend terminal for connection errors.

### Missing environment variables

- Confirm that `.env` exists in the project root.
- Compare the variable names with `.env.example`.
- Restart the application after changing environment variables.

### Activity records not appearing

- Check the backend terminal for API errors.
- Verify that the activity workflow is calling the backend synchronization service.
- Check the database tables using the verification queries above.

## 12. Security Notes

- Keep `.env` private.
- Do not publish API keys or database credentials.
- Use appropriate database permissions.
- Add production-grade authentication and authorization before public deployment.
- Avoid using real user passwords in prototype authentication flows.

## 13. Integration Status

The project includes MySQL database connectivity and frontend-to-backend synchronization for learner and learning activity information.

The database stores learner profiles, activities, progress, and quiz results. The integration can be verified by using the application's learning workflows and checking the corresponding database records.

Production deployment and security hardening remain separate development considerations.
