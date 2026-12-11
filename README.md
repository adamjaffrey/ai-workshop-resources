---
name: ai-workshop-resources
description: Index independently maintained workshop products and their tracking.
metadata:
  doc_schema: "doc/v3"
  doc_revision: "26.12.7"
  update_summary: "Index System Brick Builder and its package checks"
  updated_at: "Fri 11 Dec 2026 at 10:46:18 pm AEDT (+11:00)"
  updated_by: "Adam Jaffrey"
  update_assisted_by_agent: "ChatGPT Codex"
---

# AI Workshop Resources

This repository contains seven independently maintained products: the workshop website and six skill development projects. Each owns its README, changelog and backlog, regardless of the content of its skill instructions.

## Products

| Product | Changelog | Backlog |
|---|---|---|
| [Workshop Website](ai-workshop-resources-website/README.md) | [ai-workshop-resources-website/CHANGELOG.md](ai-workshop-resources-website/CHANGELOG.md) | [ai-workshop-resources-website/BACKLOG.md](ai-workshop-resources-website/BACKLOG.md) |
| [Business DNA Extractor](business-dna-extractor/README.md) | [business-dna-extractor/CHANGELOG.md](business-dna-extractor/CHANGELOG.md) | [business-dna-extractor/BACKLOG.md](business-dna-extractor/BACKLOG.md) |
| [Create DNA Folder](create-dna-folder/README.md) | [create-dna-folder/CHANGELOG.md](create-dna-folder/CHANGELOG.md) | [create-dna-folder/BACKLOG.md](create-dna-folder/BACKLOG.md) |
| [Create Projects Folder](create-projects-folder/README.md) | [create-projects-folder/CHANGELOG.md](create-projects-folder/CHANGELOG.md) | [create-projects-folder/BACKLOG.md](create-projects-folder/BACKLOG.md) |
| [System Blueprint Creator](system-blueprint-creator/README.md) | [system-blueprint-creator/CHANGELOG.md](system-blueprint-creator/CHANGELOG.md) | [system-blueprint-creator/BACKLOG.md](system-blueprint-creator/BACKLOG.md) |
| [System Brick Builder](system-brick-builder/README.md) | [Changelog](system-brick-builder/CHANGELOG.md) | [Backlog](system-brick-builder/BACKLOG.md) |
| [System Build Assistant](system-build-assistant/README.md) | [system-build-assistant/CHANGELOG.md](system-build-assistant/CHANGELOG.md) | [system-build-assistant/BACKLOG.md](system-build-assistant/BACKLOG.md) |

The [website URL reference](ai-workshop-resources-website/URL-REFERENCE.md#canonical-addresses-and-page-titles) lists the current and original workshop pages, their redirects and the Playground.

## Website Design Decisions

The [Website Design Decision Log](ai-workshop-resources-website/DECISION-LOG.md) indexes visual and interaction decisions, their known rationale and owning rules. It draws primarily on the website README and includes the earlier website history migrated from the root changelog. Current requirements remain in [AGENTS.md](AGENTS.md) and its scoped contracts.

## Tracking Boundaries

The root [CHANGELOG.md](CHANGELOG.md) and [BACKLOG.md](BACKLOG.md) cover only repository-wide work. There is no combined repository artefact version. [AGENTS.md](AGENTS.md) contains shared instructions.

The website retains its existing `ai-workshop-resources-website/VERSION.txt` and complete build history. Each skill has independent development tracking. System Brick Builder owns its packaged VERSION.txt. The older skills document their legacy version evidence and pending packaging migrations. This documentation-only split preserves source and installation paths and does not create a software build.

Every governed document has its own `metadata.doc_revision`. Never synchronise document revisions with product artefact versions, or increment one product because another changed. Cross-product changes update only the affected products and may share one coherent local Git commit.

## PGS Validation

Run these checks from the repository root. Validate the parent documents in a temporary source snapshot because PGS component declarations expect a root-level version file, while a skill keeps its version inside its package. The website and packaged skill are checked directly.

```sh
pgs_validator="$HOME/projects/project-governance-system/package/project-governance-system/scripts/validate_project.py"
parent_snapshot=$(mktemp -d)
git ls-files -z --cached --others --exclude-standard -- . ':!system-brick-builder' | tar -cf - --null -T - | tar -xf - -C "$parent_snapshot"
python3 "$pgs_validator" --project-root "$parent_snapshot" --project-kind documents --component-root ai-workshop-resources-website
python3 "$pgs_validator" --project-root ai-workshop-resources-website --project-kind application
python3 "$pgs_validator" --project-root system-brick-builder --project-kind skill --skill-name system-brick-builder
```
