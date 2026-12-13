# ANAT1009 StudyDeck — content audit

## Overall result

- Uploaded slide decks reviewed: **14**
- Original question bank: **350 questions**
- Repetitive/overlapping original questions removed: **53**
- New questions retained after a second deduplication pass: **62**
- Question bank after the v8 deduplication audit: **359 questions**
- Final bank contains no exact duplicate prompts within the same lecture section.
- Existing question IDs were retained where possible so progress for surviving questions remains associated with the same items.

The audit removed questions that tested the same answer or learning objective with only minor wording changes. It retained questions where the same topic was approached through a genuinely different mechanism, structure, or application.

## New or expanded slide coverage

- **Introduction** (26 questions): Anatomical cavities, directional terms, body planes, abdominal quadrants.
- **Cells & Tissues** (26 questions): Epithelial classification, connective tissue, apical surfaces, body membranes and epidermal layers.
- **Skeletal System** (25 questions): Long-bone regions, vertebral column, ribs, hyoid bone and intervertebral discs.
- **Muscular System** (25 questions): Muscle connective-tissue sheaths, myosin, ATP, neuromuscular junction and muscle organization.
- **Nervous System — Part 1** (26 questions): CNS/PNS neuroglia, myelin, ion movement during action potentials and resting membrane potential.
- **Nervous System — Part 2** (28 questions): Cerebral lobes and functional areas, hypothalamus, spinal roots and autonomic pathways.
- **Respiratory System** (26 questions): Alveolar cell types, pleura, internal respiration, larynx and lung volumes.
- **Endocrine System** (27 questions): Anterior/posterior pituitary hormones, parathyroid hormone, adrenal medulla and glucagon.
- **Cardiovascular System** (48 questions in v9): Blood composition, formed elements, cardiac anatomy and valves, cardiac cycle, coronary circulation, conduction, cardiac output, blood vessels, capillary exchange and blood-pressure relationships.
- **Lymphatic System** (24 questions): Lymphatic capillary structure, lymphatic ducts, lacteals, Peyer's patches and lymph-node regions.
- **Urinary System** (25 questions): Renal pelvis, filtration mechanism, ureters, bladder epithelium and micturition.
- **Acid-Base Balance** (25 questions): Metabolic acids, renal compensation, vomiting-related alkalosis and respiratory compensation.
- **Digestive System** (25 questions): Swallowing phases, gastric rugae, gastrin, liver lobules and hepatocytes.
- **Reproductive Systems** (23 questions): Sertoli cells, spermiogenesis, uterine tubes and phases of the female reproductive cycle.

## Quality and functionality changes

- Feedback remains concise: the correct answer and its core concept explanation.
- The existing website layout and study modes were preserved.
- A local-progress migration removes statistics and flags belonging to deleted question IDs while preserving progress for retained questions.
- Corrected one existing urinary-system answer: the kidney releases **renin** in the blood-pressure regulatory pathway; **erythropoietin** stimulates red blood cell production.

## Scope note

The revised bank is designed to improve coverage of the important concepts represented in the slides, not to create one question for every individual slide or diagram. Detailed anatomical labelling exercises and some diagram-only details may still require separate visual practice.


## Exam blueprint and simulation update

- Added a dedicated **110-question exam simulation** that follows the supplied blueprint exactly: Introduction 5; Tissues/Skin/Membranes 4; Skeletal + Muscular 6; Nervous 11; Respiratory + Acid-Base 9; Cardiovascular 21; Lymphatic 7; Endocrine 14; Digestive 13; Urinary 7; Reproductive 13.
- Questions are selected across the available lecture/topic pools, with topic buckets rotated before a second question is drawn from the same topic. The selected 110 are shuffled into a mixed exam.
- Exam simulation hides answer correctness and explanations until submission; students can navigate between questions, change responses, and flag questions. Results show an overall score, category breakdown, and answer review.
- Existing custom practice mode remains available with immediate feedback.
- Added 20 cardiovascular questions sourced to the uploaded Cardiovascular lecture, emphasizing previously thin coverage: heart structure/valves, cardiac cycle, coronary circulation, cardiac muscle, cardiac output, vessel flow, capillary exchange, and blood-pressure regulation.
- Final v9 question bank: **379 questions** (359 after the v8 audit + 20 cardiovascular additions).

### Coverage limitation

The blueprint simulation is a structured practice approximation based on the supplied category counts and the current question bank. It is not a guarantee of the exact questions or subtopic weighting on the actual exam. The question pool is sampled across lecture/topic labels; topic labels are not a substitute for a formal instructor-provided subtopic blueprint.


### Blueprint pool check

| Exam category | Required | Available question pool | Distinct lecture/topic labels |
|---|---:|---:|---:|
| Introduction | 5 | 26 | 10 |
| Tissues, skin & membranes | 4 | 26 | 10 |
| Skeletal + Muscular | 6 | 50 | 22 |
| Nervous | 11 | 54 | 25 |
| Respiratory + Acid-Base | 9 | 51 | 27 |
| Cardiovascular | 21 | 48 | 21 |
| Lymphatic | 7 | 24 | 16 |
| Endocrine | 14 | 27 | 16 |
| Digestive | 13 | 25 | 13 |
| Urinary | 7 | 25 | 15 |
| Reproductive | 13 | 23 | 14 |
| **Total** | **110** | **379** | — |

The simulation checks that every category has at least its required number before starting. It selects across lecture/topic labels first, then takes a second question from a label only if the category quota requires it. This improves topic spread, but the instructor's blueprint does not provide subtopic-level quotas; the simulation therefore cannot guarantee the exact internal distribution of the real exam.

### Validation performed

- JSON parsed successfully; 379 question IDs are unique.
- No repeated prompt within the same lecture section was detected.
- Every answer index is within the available option range.
- All questions include a source reference.
- The 11 blueprint category quotas sum to exactly 110 and every category has a sufficient pool.
- JavaScript syntax check passed. A full interactive browser test could not be completed in this environment, so test the deployed GitHub Pages version before relying on it for a timed mock exam.


## Mastery question-bank integration (v10)

- Imported source set: 100 questions across five body systems (20 each).
- Added after semantic deduplication: 90 questions.
- Excluded as substantially repetitive with existing questions: 10.
- Corrected repeated answer options: replaced duplicate correct-answer distractors with distinct distractors.
- Every imported question is categorized by body system and subtopic, with a source note identifying the user-provided mastery question bank.
- Imported question explanations use concise core-concept feedback. The original source did not include slide/page citations, so these questions identify the source document without inventing slide references.
- Existing 110-question exam blueprint and category quotas were not changed. The new questions expand the pools available to the relevant system categories.


## v10 updated bank and exam-pool validation

- Previous bank: 379 questions.
- Mastery set reviewed: 100 questions.
- Added: 90 questions.
- Excluded as semantically repetitive: 10 questions (listed in `MASTERY-IMPORT-REPORT.json`).
- Final bank: **469 questions**.
- Imported question distribution: Cardiovascular 15; Lymphatic 17; Urinary 20; Digestive 19; Reproductive 19.
- Repaired repeated answer choices in the imported source and checked all imported questions for four distinct options and valid answer indices.
- Corrected the Paneth-cell wording: Paneth cells secrete lysozyme and antimicrobial peptides; they are not phagocytes.
- Clarified the sperm-count item as a course-reference value rather than a universal current clinical diagnostic threshold.
- Existing exam blueprint remains 110 questions and its category quotas are unchanged. All categories have sufficient pools after import.

### Updated exam pool counts

| Exam category | Required | Available | Topic labels |
|---|---:|---:|---:|
| Introduction | 5 | 26 | 10 |
| Tissues, skin & membranes | 4 | 26 | 10 |
| Skeletal + Muscular | 6 | 50 | 22 |
| Nervous | 11 | 54 | 25 |
| Respiratory + Acid-Base | 9 | 51 | 27 |
| Cardiovascular | 21 | 63 | 29 |
| Lymphatic | 7 | 41 | 19 |
| Endocrine | 14 | 27 | 16 |
| Digestive | 13 | 44 | 25 |
| Urinary | 7 | 45 | 30 |
| Reproductive | 13 | 42 | 24 |
| **Total** | **110** | **469** | — |

Technical checks performed: JSON parsed; question IDs unique; imported questions have four distinct options and valid answer indices; exam quotas sum to 110 and all category pools meet their quotas; JavaScript syntax check passed. A full interactive browser test remains to be performed after deployment.
