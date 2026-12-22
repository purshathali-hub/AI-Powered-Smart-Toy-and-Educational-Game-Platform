import express, { Request, Response } from 'express';
import { checkDatabaseConnection, getDatabasePool, isDatabaseConfigured } from './database';
import {
  generateToyCompanionResponse,
  generateStoryChapter,
  generateEducationalQuest,
  generateParentAnalytics
} from './gemini';

export const apiRouter = express.Router();

apiRouter.use(express.json());


// MySQL integration endpoints. These use parameterized queries and the least-privilege toy_app account.
apiRouter.get('/database/health', async (_req: Request, res: Response) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({ connected: false, configured: false, message: 'Set DB_* values in your local .env file.' });
  }
  try {
    const info = await checkDatabaseConnection();
    return res.json({ connected: true, configured: true, ...info });
  } catch (err: any) {
    console.error('Database health check failed:', err.message);
    return res.status(503).json({ connected: false, configured: true, message: 'Unable to connect to the configured database.' });
  }
});

apiRouter.post('/database/learners', async (req: Request, res: Response) => {
  try {
    const { learnerKey, displayName, age, ageGroup, totalXp, currentLevel, currentStage } = req.body || {};
    if (typeof learnerKey !== 'string' || !learnerKey.trim() || typeof displayName !== 'string' || !displayName.trim()) {
      return res.status(400).json({ error: 'learnerKey and displayName are required strings.' });
    }
    const db = getDatabasePool();
    await db.execute(
      `INSERT INTO learner_profiles (learner_key, display_name, age, age_group, total_xp, current_level, current_stage)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), age = VALUES(age), age_group = VALUES(age_group),
       total_xp = VALUES(total_xp), current_level = VALUES(current_level), current_stage = VALUES(current_stage)`,
      [learnerKey.trim().slice(0, 100), displayName.trim().slice(0, 100), Number.isInteger(age) && age >= 0 && age <= 120 ? age : null,
       typeof ageGroup === 'string' ? ageGroup.slice(0, 50) : null, Math.max(0, Number(totalXp) || 0),
       Math.max(1, Number(currentLevel) || 1), typeof currentStage === 'string' ? currentStage.slice(0, 100) : 'Launch Pad']
    );
    const [rows] = await db.execute('SELECT id, learner_key AS learnerKey, display_name AS displayName, age, age_group AS ageGroup, total_xp AS totalXp, current_level AS currentLevel, current_stage AS currentStage FROM learner_profiles WHERE learner_key = ?', [learnerKey.trim().slice(0, 100)]);
    return res.status(200).json({ learner: (rows as any[])[0] });
  } catch (err: any) {
    console.error('Database learner save failed:', err.message);
    return res.status(503).json({ error: 'Could not save learner profile. Check database configuration and server logs.' });
  }
});

apiRouter.post('/database/activities', async (req: Request, res: Response) => {
  try {
    const b = req.body || {};

    if (
      typeof b.learnerKey !== 'string' || !b.learnerKey.trim() ||
      typeof b.activityName !== 'string' || !b.activityName.trim()
    ) {
      return res.status(400).json({ error: 'learnerKey and activityName are required.' });
    }

    const db = getDatabasePool();
    const learnerKey = b.learnerKey.trim().slice(0, 100);
    const [learners] = await db.execute(
      'SELECT id FROM learner_profiles WHERE learner_key = ?',
      [learnerKey]
    );
    const learner = (learners as any[])[0];
    if (!learner) {
      return res.status(404).json({ error: 'Learner not found. Save the learner profile first.' });
    }

    const activityType = ['quiz', 'game', 'lesson', 'practice'].includes(b.activityType)
      ? b.activityType
      : 'practice';
    const topic = typeof b.topic === 'string' && b.topic.trim()
      ? b.topic.trim().slice(0, 100)
      : null;
    const score = b.score == null ? null : Math.max(0, Number(b.score) || 0);
    const maxScore = b.maxScore == null
      ? (score == null ? null : 100)
      : Math.max(0, Number(b.maxScore) || 0);
    const responseTime = b.responseTimeSec == null
      ? null
      : Math.max(0, Math.floor(Number(b.responseTimeSec) || 0));

    // Accept both property names so existing callers do not lose duration data.
    const durationValue = b.durationSec ?? b.durationSeconds;
    const duration = durationValue == null
      ? null
      : Math.max(0, Math.floor(Number(durationValue) || 0));

    const completed = b.completed === true;
    const activityName = b.activityName.trim().slice(0, 150);
    const masteryPercent = score == null || maxScore == null || maxScore <= 0
      ? 0
      : Math.round(Math.min(100, (score / maxScore) * 100));

    const [result] = await db.execute(
      `INSERT INTO learning_activities
        (learner_id, activity_type, activity_name, topic, score, max_score,
         response_time_sec, duration_sec, completed, activity_data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        learner.id, activityType, activityName, topic, score, maxScore,
        responseTime, duration, completed ? 1 : 0,
        b.activityData && typeof b.activityData === 'object'
          ? JSON.stringify(b.activityData)
          : null
      ]
    );

    if (activityType === 'quiz') {
      await db.execute(
        `INSERT INTO quiz_results
          (learner_id, quiz_name, topic, score, max_score, attempts,
           correct_answers, total_questions, time_taken_sec)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          learner.id, activityName, topic, score ?? 0, maxScore ?? 0,
          Math.max(1, Math.floor(Number(b.attempts) || 1)),
          Math.max(0, Math.floor(Number(b.correctAnswers) || 0)),
          Math.max(0, Math.floor(Number(b.totalQuestions) || 0)),
          responseTime ?? duration
        ]
      );
    }

    if (topic) {
      const gamesCompleted = activityType === 'game' && completed ? 1 : 0;
      const quizzesCompleted = activityType === 'quiz' && completed ? 1 : 0;

      await db.execute(
        `INSERT INTO learning_progress
          (learner_id, topic, mastery_percent, activities_completed,
           games_completed, quizzes_completed, last_activity_at)
         VALUES (?, ?, ?, 1, ?, ?, CURRENT_TIMESTAMP)
         ON DUPLICATE KEY UPDATE
           mastery_percent = GREATEST(mastery_percent, VALUES(mastery_percent)),
           activities_completed = activities_completed + 1,
           games_completed = games_completed + VALUES(games_completed),
           quizzes_completed = quizzes_completed + VALUES(quizzes_completed),
           last_activity_at = CURRENT_TIMESTAMP`,
        [learner.id, topic, masteryPercent, gamesCompleted, quizzesCompleted]
      );
    }

    return res.status(201).json({
      saved: true,
      activityId: (result as any).insertId,
      activityType,
      completed,
      masteryPercent: topic ? masteryPercent : null,
      durationSec: duration
    });
  } catch (err: any) {
    console.error('Database activity save failed:', err.message);
    return res.status(503).json({
      error: 'Could not save learning activity. Check database configuration and server logs.'
    });
  }
});

apiRouter.get('/database/progress/:learnerKey', async (req: Request, res: Response) => {
  try {
    const learnerKey = String(req.params.learnerKey || '').slice(0, 100);
    const db = getDatabasePool();
    const [learners] = await db.execute('SELECT id, learner_key AS learnerKey, display_name AS displayName, age, age_group AS ageGroup, total_xp AS totalXp, current_level AS currentLevel, current_stage AS currentStage FROM learner_profiles WHERE learner_key = ?', [learnerKey]);
    const learner = (learners as any[])[0];
    if (!learner) return res.status(404).json({ error: 'Learner not found.' });
    const [progress] = await db.execute('SELECT topic, mastery_percent AS masteryPercent, activities_completed AS activitiesCompleted, games_completed AS gamesCompleted, quizzes_completed AS quizzesCompleted, last_activity_at AS lastActivityAt FROM learning_progress WHERE learner_id = ? ORDER BY topic', [learner.id]);
    const [activities] = await db.execute('SELECT id, activity_type AS activityType, activity_name AS activityName, topic, score, max_score AS maxScore, response_time_sec AS responseTimeSec, duration_sec AS durationSec, completed, created_at AS createdAt FROM learning_activities WHERE learner_id = ? ORDER BY created_at DESC LIMIT 50', [learner.id]);
    return res.json({ learner, progress, activities });
  } catch (err: any) {
    console.error('Database progress read failed:', err.message);
    return res.status(503).json({ error: 'Could not retrieve learner progress. Check database configuration and server logs.' });
  }
});

apiRouter.post('/chat', async (req: Request, res: Response) => {
  try {
    const { childName, age, message, history, toyPersonality, learningFocus } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await generateToyCompanionResponse({
      childName,
      age: Number(age) || 7,
      message,
      history,
      toyPersonality,
      learningFocus
    });

    res.json(response);
  } catch (err: any) {
    console.error('API /chat error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

apiRouter.post('/story', async (req: Request, res: Response) => {
  try {
    const { childName, age, theme, hero, companion, choiceHistory, currentChapter } = req.body;
    const response = await generateStoryChapter({
      childName,
      age: Number(age) || 7,
      theme: theme || 'Enchanted Starlight Forest',
      hero: hero || 'Young Explorer',
      companion: companion || 'Lumi the Smart Robot',
      choiceHistory: choiceHistory || [],
      currentChapter: Number(currentChapter) || 1
    });

    res.json(response);
  } catch (err: any) {
    console.error('API /story error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

apiRouter.post('/quest', async (req: Request, res: Response) => {
  try {
    const { subject, difficulty, childAge, specificTopic, level, questNonce, previousQuestion } = req.body;
    const response = await generateEducationalQuest({
      subject: subject || 'math',
      difficulty: difficulty || 'beginner',
      childAge: Number(childAge) || 7,
      specificTopic,
      level: Number(level) || 1,
      questNonce: typeof questNonce === 'string' ? questNonce.slice(0, 100) : undefined,
      previousQuestion: typeof previousQuestion === 'string' ? previousQuestion.slice(0, 1000) : undefined
    });

    res.json(response);
  } catch (err: any) {
    console.error('API /quest error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

apiRouter.post('/parent-report', async (req: Request, res: Response) => {
  try {
    const { childName, age, sessionStats } = req.body;
    const response = await generateParentAnalytics({
      childName: childName || 'Alex',
      age: Number(age) || 7,
      sessionStats: sessionStats || {
        totalPlayMinutes: 0,
        completedQuests: 0,
        mathScore: null,
        scienceScore: null,
        languageScore: null,
        codingScore: null,
        logicScore: null,
        averageScore: null,
        questionsAskedCount: 0,
        recentTopics: []
      }
    });

    res.json(response);
  } catch (err: any) {
    console.error('API /parent-report error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

apiRouter.post('/python-firmware', async (req: Request, res: Response) => {
  try {
    const { deviceType, features, wifiSSID, serverEndpoint } = req.body;
    const device = deviceType || 'esp32_micropython'; // 'esp32_micropython', 'raspberry_pi_pico', 'raspberry_pi_python'

    let code = '';

    if (device === 'esp32_micropython' || device === 'raspberry_pi_pico') {
      code = `# ==========================================================
# CuriosityKingdom.OS MicroPython Edge Firmware (v2.4)
# Target: ESP32-S3 / Raspberry Pi Pico W
# Features: ${features ? features.join(', ') : 'RGB NeoPixels, OLED Display, Touch Sensors, Servo Motors, I2S Audio'}
# ==========================================================
import machine
import neopixel
import time
import ujson
import network
import urequests

# Hardware Pin Definitions
PIN_NEOPIXEL = 4
NUM_LEDS = 12
PIN_SERVO_LEFT_EAR = 13
PIN_SERVO_RIGHT_EAR = 14
PIN_TOUCH_SENSOR = 15
PIN_BUZZER = 18

# Initialize RGB Halo NeoPixels
np = neopixel.NeoPixel(machine.Pin(PIN_NEOPIXEL), NUM_LEDS)

# Initialize Servos (PWM 50Hz)
servo_left = machine.PWM(machine.Pin(PIN_SERVO_LEFT_EAR), freq=50)
servo_right = machine.PWM(machine.Pin(PIN_SERVO_RIGHT_EAR), freq=50)

# Connect to Safe Home Wi-Fi
def connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    if not wlan.isconnected():
        print("Connecting to secure Wi-Fi...")
        wlan.connect("${wifiSSID || 'Home-KidSafe-WiFi'}", "SecurePassword123")
        while not wlan.isconnected():
            set_led_ring((255, 100, 0)) # Amber pulse
            time.sleep(0.3)
            set_led_ring((0, 0, 0))
            time.sleep(0.2)
    print("Connected! IP:", wlan.ifconfig()[0])
    set_led_ring((0, 255, 0)) # Green success

def set_led_ring(rgb_tuple):
    for i in range(NUM_LEDS):
        np[i] = rgb_tuple
    np.write()

def move_ears(angle_left, angle_right):
    # Map 0-180 degrees to duty 26-128
    duty_l = int(26 + (angle_left / 180.0) * 102)
    duty_r = int(26 + (angle_right / 180.0) * 102)
    servo_left.duty(duty_l)
    servo_right.duty(duty_r)

def play_chime():
    buzzer = machine.PWM(machine.Pin(PIN_BUZZER))
    tones = [523, 659, 784, 1046] # C5, E5, G5, C6
    for t in tones:
        buzzer.freq(t)
        buzzer.duty(512)
        time.sleep(0.12)
    buzzer.duty(0)

# Main Toy Interaction Loop
def send_telemetry_to_cloud(event_type, payload):
    url = "${serverEndpoint || 'https://your-curiosity-kingdom-platform.com/api/toy/chat'}"
    headers = {'Content-Type': 'application/json'}
    data = {
        'device_id': 'CURIOSITY_KINGDOM_LUMI_01',
        'event': event_type,
        'payload': payload,
        'battery_mv': 3950
    }
    try:
        res = urequests.post(url, data=ujson.dumps(data), headers=headers)
        response_json = res.json()
        res.close()
        return response_json
    except Exception as e:
        print("Telemetry error:", e)
        return None

def main():
    connect_wifi()
    set_led_ring((0, 180, 255)) # Lumi Cyan
    move_ears(90, 90)
    play_chime()
    print("CuriosityKingdom.OS is ready for child interaction!")

    touch_pin = machine.Pin(PIN_TOUCH_SENSOR, machine.Pin.IN, machine.Pin.PULL_DOWN)

    while True:
        if touch_pin.value() == 1:
            print("Hug or head tap detected!")
            set_led_ring((255, 105, 180)) # Warm Pink
            move_ears(45, 135) # Happy ear wiggle
            time.sleep(0.2)
            move_ears(135, 45)
            time.sleep(0.2)
            move_ears(90, 90)

            # Request conversational prompt from AI Cloud
            reply = send_telemetry_to_cloud('touch', {'action': 'head_tap'})
            if reply and 'reply' in reply:
                print("Lumi says:", reply['reply'])
            time.sleep(1.0)
        time.sleep(0.05)

if __name__ == '__main__':
    main()
`;
    } else {
      code = `# ==========================================================
# Curiosity Kingdom Companion Python SDK (Raspberry Pi / Linux Companion)
# Package: curiosity_kingdom_core (CuriosityKingdom.OS)
# Real-time Voice Recognition, Text-To-Speech & Gemini Cloud Sync
# ==========================================================
import os
import sys
import time
import requests
import json
import speech_recognition as sr
import pyttsx3

class CuriosityKingdomCompanion:
    def __init__(self, name="Lumi", child_name="Alex", child_age=7):
        self.name = name
        self.child_name = child_name
        self.child_age = child_age
        self.api_endpoint = "${serverEndpoint || 'https://your-curiosity-kingdom-platform.com/api/toy/chat'}"

        # Audio Synthesizer
        self.tts = pyttsx3.init()
        self.tts.setProperty('rate', 150) # Gentle kid pace
        self.recognizer = sr.Recognizer()
        print(f"[*] Curiosity Kingdom Companion '{self.name}' initialized for {self.child_name} (Age {self.child_age})")

    def speak(self, text):
        print(f"[{self.name}]: {text}")
        self.tts.say(text)
        self.tts.runAndWait()

    def listen_to_child(self):
        with sr.Microphone() as source:
            print(f"[*] Listening for {self.child_name}'s voice...")
            self.recognizer.adjust_for_ambient_noise(source, duration=0.6)
            audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=10)
            try:
                text = self.recognizer.recognize_google(audio)
                print(f"[{self.child_name}]: {text}")
                return text
            except Exception as e:
                print("Could not understand audio:", e)
                return None

    def send_to_ai_brain(self, message):
        payload = {
            "childName": self.child_name,
            "age": self.child_age,
            "message": message,
            "toyPersonality": f"{self.name} (Curious, playful, supportive robot companion)"
        }
        try:
            res = requests.post(self.api_endpoint, json=payload, timeout=8)
            if res.status_code == 200:
                data = res.json()
                return data
        except Exception as e:
            print(f"[Error] AI Brain offline fallback: {e}")
        return {
            "reply": "Beep boop! You are a brilliant explorer! What should we try next?",
            "emotion": "happy",
            "toyAction": "nod"
        }

    def start_conversation_loop(self):
        self.speak(f"Hello {self.child_name}! I am {self.name}, your smart toy buddy! What would you like to explore today?")
        while True:
            child_speech = self.listen_to_child()
            if child_speech:
                if any(word in child_speech.lower() for word in ['goodbye', 'sleep', 'bye']):
                    self.speak("Goodbye for now, star explorer! Sweet dreams!")
                    break
                ai_response = self.send_to_ai_brain(child_speech)
                self.speak(ai_response.get("reply", "Beep boop!"))
                print(f"[Toy Action]: {ai_response.get('toyAction')} | [Emotion]: {ai_response.get('emotion')}")

if __name__ == '__main__':
    toy = SmartToyCompanion(name="Lumi", child_name="Explorer", child_age=7)
    toy.start_conversation_loop()
`;
    }

    res.json({
      deviceType: device,
      filename: device.includes('micropython') ? 'main.py' : 'smart_toy_companion.py',
      code
    });
  } catch (err: any) {
    console.error('API /python-firmware error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});
