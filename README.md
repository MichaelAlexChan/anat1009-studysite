# StudyDeck ANAT1009 — v9 Blueprint Ready

This revision audits the existing practice bank against all 14 uploaded ANAT1009 lecture slide decks.

## What changed
- Reduced repeated or near-identical questions.
- Added 62 retained questions targeting important lecture material that was underrepresented in the previous bank, followed by 20 additional cardiovascular questions in the v9 update.
- Preserved the site's existing practice modes, question navigation, difficulty filters, flashcards, progress tracking, and concise correct-answer/core-concept feedback.
- Corrected the renal blood-pressure question: renin is the kidney hormone involved in the blood-pressure pathway; erythropoietin stimulates red blood cell production.
- Added a progress cleanup step so removed question IDs do not inflate saved completion statistics. Progress for questions that remain is retained.

## Run locally
Open `index.html` in a modern browser. For local hosting, serve this folder with any static web server.

## Publish with GitHub Pages
Upload/commit the extracted contents to the repository's publishing branch and folder. Keep the folder structure intact, especially `content/courses.json` and `content/anat1009/questions.json`.

See `AUDIT.md` for the audit summary, cardiovascular additions, and exam blueprint details.


## 110-question exam simulation

Open **Practice** and choose **Start 110-question exam** to generate a mixed simulation using the supplied course blueprint. This mode hides feedback until submission and provides a category breakdown plus answer review. The custom practice builder remains available for immediate-feedback study.
