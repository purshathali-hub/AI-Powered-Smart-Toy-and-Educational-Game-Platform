# PRJ_138 — Phase 4 MySQL integration

This phase adds server-side MySQL connection helpers and database API endpoints. It does not yet automatically sync every frontend localStorage event; frontend wiring and end-to-end testing are the next step.

## 1. Configure the local environment

1. In the project root, copy `.env.example` to `.env`.
2. Set `DB_PASSWORD` to the password you chose for the MySQL `toy_app` user. Do not commit or share `.env`.
3. Keep `DB_HOST=localhost`, `DB_PORT=3307`, `DB_USER=toy_app`, and `DB_NAME=smart_toy_platform` for the current local setup.

## 2. Install dependencies and start

```powershell
npm install
npm run lint
npm run dev
```

The Vite dev server mounts the existing API routes. For the production server, build first and then run `npm start`.

## 3. Check the database connection

Open `http://localhost:3000/api/toy/database/health` in a browser. With valid `.env` values and MySQL running, expect JSON with `"connected": true`. If not configured, it returns a 503 response without exposing credentials.

## 4. Test profile and activity endpoints (PowerShell)

Use a temporary learner key and sample data only. Replace the values as appropriate; do not send passwords in API requests.

```powershell
$profile = @{
  learnerKey = "phase4-test-learner"
  displayName = "Demo Learner"
  age = 9
  ageGroup = "quest_masters"
  totalXp = 20
  currentLevel = 1
  currentStage = "Launch Pad"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/toy/database/learners" -ContentType "application/json" -Body $profile

$activity = @{
  learnerKey = "phase4-test-learner"
  activityType = "quiz"
  activityName = "Sample Math Quiz"
  topic = "math"
  score = 80
  maxScore = 100
  responseTimeSec = 35
  completed = $true
  attempts = 1
  correctAnswers = 4
  totalQuestions = 5
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/toy/database/activities" -ContentType "application/json" -Body $activity

Invoke-RestMethod -Uri "http://localhost:3000/api/toy/database/progress/phase4-test-learner"
```

Check MySQL directly if needed:

```sql
SELECT * FROM learner_profiles WHERE learner_key = 'phase4-test-learner';
SELECT * FROM learning_activities ORDER BY id DESC LIMIT 5;
SELECT * FROM quiz_results ORDER BY id DESC LIMIT 5;
SELECT * FROM learning_progress ORDER BY id DESC LIMIT 5;
```

Remove the test learner and its child records after testing, if desired:

```sql
DELETE FROM learner_profiles WHERE learner_key = 'phase4-test-learner';
```

The foreign keys cascade deletion to that learner's activities, quizzes, and topic progress.

## Current scope and limitations

- Database access is server-side only and uses parameterized SQL.
- The API uses the `toy_app` account; never put the MySQL password in frontend code.
- The existing UI still uses localStorage as its learner-data source. This phase adds API endpoints, but full UI synchronization requires a subsequent integration and browser test.
- These endpoints are for a local academic prototype. Before real deployment, add authentication/authorization, input-rate limits, and privacy controls; never expose learner records publicly.
