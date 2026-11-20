---
name: backlog
description: Record unfinished proposed work for this project.
metadata:
  doc_schema: "doc/v3"
  doc_revision: "26.11.3"
  update_summary: "Log the System Blueprint validation failure"
  updated_at: "Fri 20 Nov 2026 at 11:16:56 am AEDT (+11:00)"
  updated_by: "Adam Jaffrey"
  update_assisted_by_agent: "ChatGPT Codex"
---

# Backlog

Product-specific proposals belong in the corresponding product’s `BACKLOG.md`; see [README.md](README.md) for the product index.

## Resolve the System Blueprint Validation Failure

**Added at:** Fri 20 Nov 2026 at 11:16:56 am AEDT (+11:00)

**Added by:** Adam Jaffrey

**Addition assisted by agent:** ChatGPT Codex

### Outcome

Resolve the repository-wide PGS validation failure for [SYSTEM-BLUEPRINT.md](SYSTEM-BLUEPRINT.md). The validator reports a missing opening YAML frontmatter delimiter.

### Acceptance Criteria

- Confirm the blueprint's provenance and whether it is governed or should be preserved as evidence.
- Apply the appropriate metadata or exclusion based on that classification and preserve the blueprint content.
- Run the repository's PGS validation and confirm that the blueprint error is resolved.
