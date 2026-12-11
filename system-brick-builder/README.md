---
name: system-brick-builder-project
description: Describe the System Brick Builder workshop skill.
metadata:
  schema: "pgs/document/v4"
  version: "26.12.1"
  update_summary: "Document the skill package and installation"
  updated_at: "Fri 11 Dec 2026 at 10:46:18 pm AEDT (+11:00)"
  updated_by: "Adam Jaffrey"
  update_assisted_by_agent: "ChatGPT Codex"
---

# System Brick Builder

The skill asks five questions and helps the participant build one small working component after they approve the approach. It can start from an idea without a prepared System Blueprint.

The [installable package](package/system-brick-builder/SKILL.md) contains the workflow. The [packaged skill file](system-brick-builder.skill) contains the same files in a ZIP archive. The [package version](package/system-brick-builder/VERSION.txt) identifies both.

From the repository root, install the local package with `npx --yes skills add ./system-brick-builder/package/system-brick-builder --skill system-brick-builder --agent codex --global --yes`. For Claude Code use `--agent claude-code`. Open a new chat and invoke the skill using a dollar sign in Codex or a forward slash in Claude Code immediately followed by `system-brick-builder`.

See the [changelog](CHANGELOG.md), [backlog](BACKLOG.md) and [decisions](DECISION-LOG.md).
