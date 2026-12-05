---
name: update
description: Update the Specloop plugin to the latest version from the jondeandres marketplace and tell the user how to apply it. Use when the user asks to update, upgrade or refresh Specloop.
disable-model-invocation: true
allowed-tools: Bash(claude plugin list*) Bash(claude plugin marketplace update jondeandres*) Bash(claude plugin update specloop@jondeandres*)
---

# Update Specloop

1. Note the installed version and scope: `claude plugin list` (the `specloop@jondeandres` entry).
2. Fetch the latest marketplace: `claude plugin marketplace update jondeandres`.
3. Update the plugin: `claude plugin update specloop@jondeandres --scope <scope from step 1>`.
4. Run `claude plugin list` again and report the version before and after.
   - Same version → "Specloop is already up to date."
   - A git authentication error → the repo is private: the user needs read access to
     `jondeandres/specloop` and git credentials that work without a prompt
     (`gh auth setup-git`, or an SSH key in `ssh-agent`).
5. If it changed, tell the user:
   - Run `/reload-plugins` to use the new version in this session (or start a new one).
     The loop picks it up automatically: every iteration is a new session.
   - Then, in a workspace, run `/specloop:init` to compare `CLAUDE.md` and
     `.claude/settings.json` with the new templates and merge any changes. Plugin
     updates never touch those workspace files.
