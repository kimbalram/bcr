---
description: "BCR: research a technical topic for the project (algorithms, hardware, protocols, standards, vendors) into .bcr/research/"
argument-hint: "<topic or question>"
---

<objective>
Answer a project-level technical question with sourced findings, options and pitfalls.
</objective>

<context>
Topic: $ARGUMENTS

@{{BCR_HOME}}/references/orchestration.md
</context>

<process>
1. If the topic is broad, split it into 2–4 focused questions and spawn one
   `bcr-project-researcher` per question in parallel; otherwise spawn one.
   Output paths: `.bcr/research/<topic-slug>.md`.
2. Summarise the findings for the user in ≤ 10 lines with the decisions they imply.
3. Offer to record confirmed decisions in `PROJECT.md` (Key decisions) or
   `STANDARDS.md` (only items the user confirms).
4. `node {{BCR_HOME}}/bin/bcr-tools.js state log "/bcr-research" "<topic>"`.
</process>
