# Time Tracking Fix

## Changes
- Educational game activity recording now captures active, visible time since entering the current game or since the previous recorded activity.
- Time spent while the browser tab is hidden is excluded.
- Learner Progress displays seconds for short sessions, minutes and seconds for longer sessions, and per-activity durations in Recent Learning Activity.
- Existing historic activities that recorded `responseTimeSec: 0` cannot be retroactively timed; they remain zero until new activities are completed.

## Verification
Run `npm install`, `npm run lint`, and `npm run build` locally. Then open a game, spend at least 5–10 seconds before completing an activity, and inspect Learner Progress. Switch tabs during a later activity to confirm hidden-tab time is excluded.
