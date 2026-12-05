# <Project name> — Design

> **How** we build what `spec.md` asks for. Updated by `/design-review`.

## Architecture overview

<One paragraph and/or a diagram: the main pieces and how they fit.>

## Components

### <Component>
- **Responsibility:** <…>
- **Lives in:** `repos/<name>/<path>`
- **Covers:** R1, R2

## Key flows

<Data and control flow for the most important scenarios.>

## Validation architecture

<How the system is tested end to end: harness, fixtures, reference implementations, tolerances.>

## Decision log

### ADR-001 — <Decision title>
- **Date:** <YYYY-MM-DD> · **Status:** accepted | superseded by ADR-00N
- **Context:** <Forces at play.>
- **Decision:** <What we chose.>
- **Consequences:** <What becomes easier or harder.>

## Revisit triggers

Conditions that should prompt a design review:
- <e.g. "a second backend is added", "performance target missed by > 2×">
