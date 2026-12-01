---
name: ai-workshop-resources-decision-log
description: Record repository-wide decisions for AI Workshop Resources.
metadata:
  schema: "pgs/document/v4"
  version: "26.12.1"
  update_summary: "Record the shared skill instruction convention"
  updated_at: "Tue 01 Dec 2026 at 02:06:48 pm AEDT (+11:00)"
  updated_by: "Adam Jaffrey"
  update_assisted_by_agent: "ChatGPT Codex"
---

# Decision Log

This log records decisions shared across AI Workshop Resources. The [website decision log](ai-workshop-resources-website/DECISION-LOG.md) holds the website’s design history.

## 2026-12-01 — Give Each Workshop Skill Local Agent Instructions

**Decision:** Give each of the five workshop skills its own AGENTS.md and adjacent CLAUDE.md and GEMINI.md imports.

**Rationale:** A local instruction file lets agents find the rules that apply to a skill and lets project search recognise its folder using the same README and instruction-file criteria as other subprojects.

**Current guidance:** Follow the [repository instructions](AGENTS.md) and the local AGENTS.md in each [skill development folder](README.md).
