<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/9ae85809-b6ae-4f8c-a5f3-8597296732f3

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## Learner adaptation and current prototype limits

- The learner profile uses five age-suitability bands: Little Explorers (3–5), Curious Adventurers (6–8), Quest Masters (9–12), Innovation League (13–15), and Future Innovators (16–18). Age controls suitability, not a claim about ability or intelligence.
- Activity history is stored in the current browser's local storage (up to 500 entries per learner). It is not synchronized between browsers or devices.
- Topic mastery is a transparent estimate based on up to 12 recent recorded scores, with recent scores weighted slightly more heavily. It is not a validated machine-learning model or IQ measure.
- Next-step recommendations use simple rules and available activity history. They are not an evaluated production recommender.
- Authentication in this prototype stores account records locally; do not use real passwords or deploy it as production authentication without replacing it with a secure server-side identity system.
- The IoT area is a simulator; generated firmware is example output and does not prove that physical hardware is connected or tested.
- MySQL persistence, a validated adaptive ML model, and ChromaDB/RAG are not included in this ZIP unless separately configured and implemented.

## Development checks

Run `npm install`, then `npm run lint`, `npm run build`, and `npm start` from the project root. A successful build checks compilation/bundling but does not replace browser-based feature testing.


## Level progression note

The updated prototype stores progress separately for each learner and game. New v3 progression starts each game at Level 1, and three correct activities are required to unlock the next stage. Progress is browser-local and is not shared across devices. This is prototype progression, not a validated adaptive-learning model.


## Phase 3: Learner progress dashboard live refresh

- The Learner Progress screen now listens for the app's `curiosity-learner-data-updated` event and refreshes activity history, topic mastery, and recommendations when the active learner's activity is saved.
- It also listens for matching browser `storage` events so changes made in another tab can be reflected.
- This remains browser-local persistence; it does not add server-side or MySQL storage.

### Verification
Run `npm install`, `npm run lint`, and `npm run build` from the project root. Then record a game activity and verify the Learner Progress screen updates the activity count, score summary, topic mastery, and recommendations.
