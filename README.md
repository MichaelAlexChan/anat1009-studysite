# StudyDeck — AI Build, Edit & Reproduction Guide

> **Purpose:** This document is the source-of-truth handoff for an AI assistant or developer asked to maintain, extend, or recreate StudyDeck. Read this file before changing the project.

## 1. Project overview

StudyDeck is a reusable, static, browser-based practice-exam platform. The application engine is intentionally separated from course content:

- The **engine** provides navigation, course selection, practice exams with immediate per-question feedback, question browsing, flashcards, grading, answer review, and local progress tracking.
- **Course metadata** determines which courses appear in the course selector.
- **Question-bank JSON files** contain the actual learning content.

The initial course is **ANAT1009 — Anatomy & Physiology**. The architecture is intended to support additional courses without rewriting the exam engine.

### Design principles

1. Keep the site data-driven. Do not hardcode course names, lecture names, question text, or answer keys into the application when they belong in JSON.
2. Keep the existing visual design and interaction patterns unless the user specifically requests a redesign.
3. Prefer small, backward-compatible changes.
4. Preserve existing question IDs and progress compatibility when editing content.
5. Treat supplied lecture materials as the primary source for course questions. Do not silently add outside facts or “correct” lecture content without flagging the discrepancy.
6. Make every content change traceable to its source whenever possible.
7. Do not publish copyrighted, private, or restricted lecture PDFs unless the user has permission to distribute them.

## 2. Project structure

```text
anat1009_site/
├── index.html                 # Application shell and page structure
├── styles.css                 # Layout, colors, typography, responsive styling
├── app.js                     # Reusable application and exam logic
├── README.md                  # This AI/developer handoff guide
├── ADD_CONTENT.md             # Short, practical content-editing instructions
└── content/
    ├── courses.json           # Course catalogue and question-file locations
    └── anat1009/
        └── questions.json     # ANAT1009 question bank
```

### Which files should be edited?

| Task | File(s) to edit |
|---|---|
| Add/edit/remove questions | `content/<course-id>/questions.json` |
| Add another course | New course folder + `content/courses.json` |
| Change course title, code, description | `content/courses.json` |
| Change layout, colors, typography | `styles.css` |
| Change exam behavior, navigation, grading, features | `app.js` |
| Change page shell or static metadata | `index.html` |
| Learn the content-editing workflow | `ADD_CONTENT.md` |

**Do not modify `app.js` just to add ordinary questions or lectures.** The application reads the JSON content at runtime.

## 3. Runtime and hosting

This is a static front-end site. It uses HTML, CSS, and vanilla JavaScript; it does not require a database or application server.

The app loads JSON using `fetch()`, so run it through a local web server rather than opening `index.html` as a `file://` URL.

### Run locally

From the project directory:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in a browser.

### Deploy to GitHub Pages

1. Create a GitHub repository.
2. Upload the **contents** of this project directory to the repository root. `index.html` must be at the root.
3. In repository **Settings → Pages**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/(root)`; save.
5. Wait for deployment. The site URL will generally be `https://<username>.github.io/<repository>/`.
6. After updating files and committing/pushing them to the same branch, GitHub Pages republishes the site.

The published site and its JSON question banks are publicly accessible. Do not place confidential exam materials, personal data, or materials you do not have permission to distribute in a public repository.

## 4. Course catalogue schema

`content/courses.json` is a JSON array. Each object describes one course:

```json
{
  "id": "biol101",
  "name": "Introductory Biology",
  "code": "BIOL101",
  "description": "Practice questions organized by lecture and topic.",
  "questionFile": "content/biol101/questions.json",
  "color": "green"
}
```

Field rules:

- `id`: Required, stable, lowercase identifier; use letters/numbers/hyphens only where practical. It is also the key used for saved progress.
- `name`: Required display name.
- `code`: Required short course code.
- `description`: Short description shown in the course experience where applicable.
- `questionFile`: Required path, relative to the website root, to the course's question JSON file.
- `color`: Optional presentation hint. Existing course uses `blue`; retain supported styling conventions unless the CSS is extended.

To add a course:

1. Create `content/<new-course-id>/`.
2. Add `questions.json` containing a valid question array (it may initially be empty if the app's empty-bank behavior is checked).
3. Add the course object to `content/courses.json`.
4. Test the course selector and load the new course locally.

Do not reuse a course `id` for a different course. Changing an existing course ID causes the app to look under a new local-progress key.

## 5. Question-bank schema

Each course's question file is a JSON array. Every question is an object with this structure:

```json
{
  "id": "resp-001",
  "lecture": "Respiratory System",
  "topic": "Gas exchange",
  "type": "single",
  "difficulty": "Moderate",
  "prompt": "Which statement best describes the process?",
  "options": [
    "Option A",
    "Option B",
    "Option C",
    "Option D"
  ],
  "answer": 1,
  "explanation": "Explain why the correct option is supported by the source.",
  "optionExplanations": ["Why option A is incorrect.", "Why option B is correct.", "Why option C is incorrect.", "Why option D is incorrect."],
  "source": {
    "file": "ANAT1009 - Respiratory System",
    "page": 12
  }
}
```

### Required fields and rules

| Field | Type | Rules |
|---|---|---|
| `id` | string | Unique within its course. Keep existing IDs stable. Use a readable prefix and sequence, e.g. `resp-001`. |
| `lecture` | string | Display/group label. Use consistent spelling for questions from the same lecture. |
| `topic` | string | Specific concept or topic label. |
| `type` | string | Currently supported: `single` or `multi`. |
| `difficulty` | string | Use consistent labels: `Easy`, `Moderate`, or `Difficult`. |
| `prompt` | string | Clear, self-contained question stem. |
| `options` | string array | Answer choices. Use at least two; normally four for MCQ. |
| `answer` | number or number array | Zero-based index/indices into `options`. |
| `explanation` | string | Teaching explanation shown immediately after the learner submits an answer. |
| `optionExplanations` | optional string array | One rationale per option, in the same order as `options`. Use this to explain why each distractor is incorrect and why each correct option is correct. If omitted, the app still shows the main explanation and a general clarification for an incorrect selection. |
| `source` | object | Include source `file` and `page` where known. |

### Answer indexing

- `type: "single"`: `answer` is one zero-based option index. `0` means the first option (A), `1` the second (B), etc.
- `type: "multi"`: `answer` is an array of zero-based option indexes, e.g. `[0, 2, 3]`.
- The app grades SATA as exact-match: the selected set must contain all correct options and no incorrect options.
- The app currently supports only these two question types. Do not add true/false, matching, image-hotspot, or free-response question types without first updating and testing the application code.

### Source reference

Use the actual source filename and PDF page/slide number. If the PDF's printed slide number differs from its PDF page index, record the convention clearly and consistently. Never invent a page reference. If content is from a visual diagram, note the relevant figure/label in the explanation or an additional field only after confirming the app safely ignores unknown fields; otherwise keep the note in the question text or a companion editorial log.

## 6. AI workflow for creating questions from lecture files

When asked to create or expand a question bank from uploaded lecture PDFs, PowerPoints, or slide exports, follow this workflow:

### A. Inventory the sources

1. List every supplied file and identify its course/system/lecture from the filename and document contents.
2. Record page count and identify whether text, diagrams, tables, or image-only slides are present.
3. Preserve the lecture's own terminology, organization, and level of detail.
4. Do not assume the filename fully describes the contents; inspect the actual material.

### B. Extract and map learning content

1. Identify explicit learning objectives, headings, key terms, processes, structures, relationships, and clinical examples.
2. Build a coverage outline by lecture and topic before generating questions.
3. Distinguish information directly stated in the slides from background knowledge.
4. For image-heavy or unreadable slides, inspect the page image where possible. If a label or detail cannot be verified, do not guess; flag it for human review.
5. Avoid over-weighting introductory or text-rich slides while ignoring diagrams or later sections.

### C. Generate questions

1. Generate a balanced mix of `single` and `multi` questions, using `single` as the default unless SATA is clearly appropriate.
2. Include recall, comprehension, comparison, sequence/mechanism, and application questions where the slides support them.
3. Clinical scenarios may be used when they are grounded in lecture material. Do not add unsupported diagnoses, treatment recommendations, or clinical claims.
4. Make distractors plausible and clearly incorrect based on the supplied material.
5. Avoid trick wording, accidental clues, duplicate questions, and answer choices that overlap or are not mutually distinguishable.
6. Ensure exactly one best answer for `single` questions. For `multi`, ensure every correct choice is defensible from the source and no correct choice is omitted.
7. Write explanations that teach the concept and, where useful, explain why tempting distractors are incorrect.
8. Set difficulty consistently: `Easy` for direct recall, `Moderate` for interpretation or linking concepts, and `Difficult` for multi-step application supported by the lecture.

### D. Validate against the source

For every question:

1. Re-open/check the cited source page or slide.
2. Verify the stem, options, answer key, and explanation against the source.
3. Confirm the source filename and page number.
4. Flag ambiguous, contradictory, incomplete, or source-unsupported material rather than resolving it silently with outside knowledge.
5. Check that questions do not rely on content from another course unless the user explicitly requests cumulative cross-course questions.

### E. Validate the JSON and app behavior

Before delivering changes:

1. Parse every JSON file with a JSON parser.
2. Check required fields and valid types.
3. Check every question ID is unique within its course.
4. Check answer indexes are integers within the options array bounds; for `multi`, check the array is non-empty and has no duplicates.
5. Check `type` is exactly `single` or `multi`.
6. Check every question has a non-empty explanation and a source reference where the source provides one.
7. Check course `questionFile` paths resolve to existing files.
8. Run the site locally and test course selection, exam creation, single-answer grading, SATA grading, immediate feedback after Submit answer, locked checked answers, end-of-session review, flashcards, search/filtering, and progress display.
9. Check browser console/network errors and confirm all JSON files load successfully.
10. Summarize the number of questions added, coverage by lecture, and any source material that could not be reliably interpreted.

## 7. Content quality and academic integrity

- The lecture materials supplied by the user are the source of truth for course-specific question content.
- Do not silently supplement missing slide content with general textbook knowledge.
- If the user asks for enrichment or deeper clinical application, label which elements are extrapolations or external additions and obtain/identify suitable references as appropriate.
- Do not claim comprehensive slide coverage unless a coverage audit has been performed.
- Do not describe generated questions as official exam questions or predict the instructor's exam.
- Do not reproduce large portions of copyrighted slide text verbatim. Transform concepts into original questions and concise explanations.
- Preserve important qualifiers, exceptions, and terminology from the lecture.

## 8. Progress, browser storage, and privacy

The current app stores progress in browser `localStorage`, keyed by course ID. This means:

- Progress is local to that browser/device and does not sync across devices.
- There are no accounts, authentication, server-side records, or centralized student profiles.
- Clearing browser storage may erase saved progress.
- The current progress model tracks answered question correctness, attempt count, best score, and last score (see `app.js`).

If adding accounts, cross-device sync, private question banks, instructor dashboards, or shared class analytics, this is no longer a purely static-site change. Propose a suitable backend/database and discuss privacy, security, hosting costs, and access control before implementing it.

## 9. Compatibility and change-management rules for AI editors

Before editing:

1. Inspect the current project files; do not assume this README describes code that has not been checked.
2. Identify the requested change and the smallest files needed.
3. Preserve the existing project structure unless migration is necessary.
4. Keep existing question IDs stable so saved progress remains associated with the same questions.
5. Do not overwrite user-authored questions or explanations without explicit instruction.
6. If changing the schema, update the app, examples, documentation, and existing question files together.
7. If adding a feature, explain whether it requires code changes, data changes, or both.

After editing:

1. Validate JSON and JavaScript syntax.
2. Run the site locally where possible.
3. Test both existing ANAT1009 content and any new course/content.
4. Update `ADD_CONTENT.md` if the ordinary content-editing process changes.
5. Update this README if architecture, schema, supported question types, storage, or deployment changes.
6. Provide a concise change summary and list any limitations or manual checks still required.

### Reproducing this project for another course

To make a new course edition:

1. Copy the project folder (or fork the repository).
2. Keep `index.html`, `styles.css`, and `app.js` as the shared platform.
3. Replace or add course entries in `content/courses.json`.
4. Create a separate `content/<course-id>/questions.json` for each course.
5. Generate questions from the new course's own source files using the AI workflow in Section 6.
6. Validate and test the new content.
7. Deploy the project to a new GitHub repository or update the existing multi-course repository.

Do not mix two courses' questions in one bank unless the user explicitly requests a combined course or cumulative exam.

## 10. Current implementation limits

The current starter version includes:

- Course selector driven by `content/courses.json`.
- Question-bank loading from each course's `questionFile`.
- Single-answer MCQ and exact-match SATA.
- Randomized and lecture-filtered practice exams.
- Question bank browsing/search.
- Flashcards generated from the question bank.
- Immediate per-question answer feedback, correct-answer highlighting, explanations, and optional option-by-option rationales.
- End-of-session score and answer review with source references.
- Per-course progress saved in browser localStorage.

The current version does **not** include:

- User accounts or authentication.
- Cloud synchronization or cross-device progress.
- A web-based question editor or admin panel.
- Timed exams, matching questions, drag-and-drop, image hotspots, or free-text grading.
- Server-side protection of answer keys. Because the site is static, users can inspect the published JSON and see answers.

These can be added, but they require explicit design and testing rather than simply adding new fields to JSON.

---

## AI handoff prompt

When giving this project to another AI assistant, use the following instruction:

> You are maintaining StudyDeck, a reusable static practice-exam website. First read `README.md` and `ADD_CONTENT.md`, then inspect the actual source files before making changes. Preserve the separation between the shared application engine and course-specific JSON content. Use the supplied course materials as the source of truth; do not invent source details, slide references, or unsupported facts. Keep existing question IDs stable. The current schema supports only `single` and `multi` questions, with zero-based answer indexes. Validate all JSON, IDs, answer indexes, course paths, and app behavior after editing. Update documentation whenever the schema or workflow changes. Report what changed, what was validated, and what still needs human review.


## Question-bank expansion (December 2026)

The ANAT1009 bank now contains 210 questions: the original 70 plus 140 additional source-linked questions (10 added to each of the 14 lecture groups). The expansion prioritizes concepts explicitly emphasized in the supplied lecture PDFs: learning objectives, recurring mechanisms, system functions, key anatomical structures, physiological processes, and selected clinical interpretation. Each added question includes a lecture source and PDF page/slide reference.

The additional questions are primarily single-best-answer MCQs. They include recall, comprehension, and application items. Explanations are grounded in the lecture content; where a question uses a standard explanatory connection that is implicit in a slide, it is phrased conservatively. Review the source slide before treating any item as an authoritative exam key. The source references use PDF page order (the slide/page number in the exported PDF).
