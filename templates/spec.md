# <Project name> — Specification

> Source of truth for **what** we build. Requirement IDs are stable: never renumber
> or reuse them. Removed requirements stay, struck through:
> `### ~~R3 — Old thing~~ (removed in C004)`.

## 1. Overview

**Problem.** <What problem does this solve, and for whom?>

**Goal.** <What does success look like?>

**Non-goals.** <What we deliberately won't do.>

## 2. Repositories

| name | url | base branch |
|---|---|---|
| <name> | <git url> | main |

**Project branch:** `<branch-name>` — the single branch used in every repo above.

## 3. Requirements

### R1 — <Title>

<What the system must do, from the user's point of view.>

**Acceptance criteria**
- <Observable, testable statement.>
- <…>

#### R1.1 — <Sub-requirement title>

<…>

**Acceptance criteria**
- <…>

## 4. Validation

- **Environment setup:** `<command(s) that prepare a fresh machine to run the tests>`
- **Regression suite:** `<single command that runs every automated test, exit 0 = green>`
- **End-to-end approach:** <How e2e tests exercise the system: entry points, fixtures, reference data.>
- **Local hardware:** <What tests may assume (CPU / Metal / GPU…) and substitutes for anything else.>

## 5. Constraints and non-functional requirements

- <Languages, versions, dependencies, performance targets, compatibility…>

## 6. Out of scope

- <…>

## 7. Open questions

- <Unresolved questions about the spec itself.>
