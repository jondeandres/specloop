---
name: init
description: Set up a Specloop workspace in the current folder - docs/, tasks/, repos/, files/, CLAUDE.md, .claude/settings.json, .gitignore and a git repo. Use when the user wants to start a new Specloop project, or when a Specloop skill finds no workspace.
---

# Initialize a workspace

A workspace holds one project's state (spec, design, tasks, progress). The
Specloop process itself lives in this plugin and is not copied.

1. Run `"${CLAUDE_PLUGIN_ROOT}/bin/specloop-init"` from the current folder. It never
   overwrites files.
2. For every file it reports as `skipped`, show the user the difference with
   `${CLAUDE_PLUGIN_ROOT}/templates/<file>` and offer to merge the Specloop parts in.
   Change nothing without their agreement.
3. Commit what was created: `git add -A && git commit -m "Initialize Specloop workspace"`.
   If the folder already had commits or uncommitted work, commit only the
   Specloop files.
4. Tell the user the next step: describe the project in plain language, or run
   `/specloop:spec-edit`.
