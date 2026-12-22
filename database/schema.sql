-- Reference schema for PRJ_138. The four tables were created manually during setup.
-- Run only if you need to recreate the schema in a fresh database.
CREATE TABLE IF NOT EXISTS learner_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  learner_key VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  age TINYINT UNSIGNED,
  age_group VARCHAR(50),
  total_xp INT UNSIGNED NOT NULL DEFAULT 0,
  current_level INT UNSIGNED NOT NULL DEFAULT 1,
  current_stage VARCHAR(100) DEFAULT 'Launch Pad',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS learning_activities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  learner_id BIGINT UNSIGNED NOT NULL,
  activity_type VARCHAR(50) NOT NULL,
  activity_name VARCHAR(150) NOT NULL,
  topic VARCHAR(100),
  score DECIMAL(6,2),
  max_score DECIMAL(6,2),
  response_time_sec INT UNSIGNED,
  duration_sec INT UNSIGNED,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  activity_data JSON,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_learner_date (learner_id, created_at),
  CONSTRAINT fk_activity_learner FOREIGN KEY (learner_id) REFERENCES learner_profiles(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS quiz_results (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  learner_id BIGINT UNSIGNED NOT NULL,
  quiz_name VARCHAR(150) NOT NULL,
  topic VARCHAR(100),
  score DECIMAL(6,2) NOT NULL DEFAULT 0,
  max_score DECIMAL(6,2) NOT NULL DEFAULT 0,
  attempts INT UNSIGNED NOT NULL DEFAULT 1,
  correct_answers INT UNSIGNED NOT NULL DEFAULT 0,
  total_questions INT UNSIGNED NOT NULL DEFAULT 0,
  time_taken_sec INT UNSIGNED,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_quiz_learner_date (learner_id, created_at),
  CONSTRAINT fk_quiz_learner FOREIGN KEY (learner_id) REFERENCES learner_profiles(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS learning_progress (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  learner_id BIGINT UNSIGNED NOT NULL,
  topic VARCHAR(100) NOT NULL,
  mastery_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
  activities_completed INT UNSIGNED NOT NULL DEFAULT 0,
  games_completed INT UNSIGNED NOT NULL DEFAULT 0,
  quizzes_completed INT UNSIGNED NOT NULL DEFAULT 0,
  last_activity_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_learner_topic (learner_id, topic),
  CONSTRAINT fk_progress_learner FOREIGN KEY (learner_id) REFERENCES learner_profiles(id) ON DELETE CASCADE
);
