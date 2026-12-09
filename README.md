# StudyDeck — ANAT1009

StudyDeck is a browser-based ANAT1009 practice platform with a slide-aligned 350-question bank.

## Question bank
- 350 questions across 14 lecture categories.
- 62 Easy, 147 Medium and 141 Hard questions.
- 140 slide-aligned Hard questions added to the original 210-question bank.
- Every question includes an option-by-option rationale for each answer choice.
- New hard questions retain their lecture PDF filename and page reference.

## Study features
- Build practice sessions by lecture, difficulty and question count.
- Immediate marking and detailed option-by-option feedback.
- Question navigator: green for correct, red for incorrect, grey for unanswered; flagged questions show a flag.
- Flag questions for later review and retry incorrect or flagged questions.
- Analytics for overall accuracy, accuracy by difficulty, lecture-level performance and recent sessions.
- Export and import local progress backups.

## Run
Serve this folder with a static HTTP server or publish it with GitHub Pages. For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Progress storage
Progress is saved in the browser's local storage on the current device/browser. Export a backup before clearing browser data or moving to another device. Progress is not automatically synced between devices or GitHub accounts.
