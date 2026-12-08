# Adding content without changing the website

The application reads course metadata from `content/courses.json` and questions from each course's `questionFile` path.

## Add a question to ANAT1009

Open `content/anat1009/questions.json` and add another object to the array. Keep IDs unique.

```json
{
  "id": "resp-006",
  "lecture": "Respiratory System",
  "topic": "Gas exchange",
  "type": "single",
  "difficulty": "Moderate",
  "prompt": "Write the question here.",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 1,
  "explanation": "Explain why the correct answer is correct.",
  "source": {"file": "ANAT1009 - Respiratory", "page": 12}
}
```

- `type: "single"` means one correct option. `answer` is a zero-based option index (`0` = A, `1` = B, etc.).
- `type: "multi"` means select all that apply. `answer` is an array of zero-based indexes, for example `[0, 2, 3]`.
- `lecture` is the grouping label shown in the site. Reuse the same spelling to keep questions together.
- `source` records the lecture PDF name and slide/page number so you can trace the question back to the supplied material.
- Keep valid JSON: double quotes around keys and strings, commas between objects, and no trailing comma after the last object.

## Add a new lecture

You do not need to create a separate file for every lecture. Add questions to the existing course question file and give them a new `lecture` label. The dashboard, practice filters and question bank will automatically detect the new lecture label.

For larger banks, you can create one JSON file per lecture and later change the application to load a manifest; this starter build intentionally keeps one course in one editable question file to make the first edits straightforward.

## Add another course

1. Create a new folder under `content/`, for example `content/biol101/`.
2. Copy the JSON question-file structure into `content/biol101/questions.json` and give its questions unique IDs within that course.
3. Add an entry to `content/courses.json`:

```json
{
  "id": "biol101",
  "name": "Biology",
  "code": "BIOL101",
  "description": "Introductory biology practice questions.",
  "questionFile": "content/biol101/questions.json",
  "color": "green"
}
```

The course selector will show the new course automatically. The same exam engine, flashcards, question browser and progress view will be reused.

## Question-writing quality checklist

- Base each question on a specific slide or clearly supported lecture point.
- Make the stem unambiguous and avoid trick wording.
- Ensure one best answer for single-answer questions.
- Make every distractor plausible but clearly incorrect based on the lecture.
- Write an explanation that teaches the concept, not just repeats the answer.
- Verify the source slide/page and answer key before publishing.
- Mark uncertain, image-only or incomplete slide material for manual review rather than guessing.
