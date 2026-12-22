# PRJ_138 Phase 1 update: level progression and question variation

## Changes in this update
- Added separate `max unlocked level` persistence per learner and game.
- Levels above the unlocked limit are visually disabled and cannot be selected until the preceding challenge is completed.
- Existing saved selected-level progress remains separate by game.
- Added 12 deterministic local fallback challenge variants for coding, science, vocabulary, and logic. These are used when the educational quest API generates a local fallback (for example, without a Gemini key).
- The math fallback already varies the numerical challenge by level.

## Important scope note
This is a first milestone, not the complete 90% project. Several game modes (for example, video lessons, wheel, sound activities, and parts of the code maze) have their own interactions and do not yet have 12 fully designed, verified unique stages. Browser testing is still required. The local build could not be completed in the packaging environment because dependency installation timed out; run `npm run lint` and `npm run build` on the target Windows machine.


## Level-locking correction (v2 unlock storage)
The level unlock store now uses a versioned localStorage key (`curiosity_game_unlocked_v2_...`) so stale values from earlier testing cannot leave every stage unlocked. New progress starts with Level 1 unlocked per learner and game. Completing a correct challenge advances and unlocks the next level. This change has been applied in the source; run `npm run lint` and `npm run build` in the target environment to verify.
