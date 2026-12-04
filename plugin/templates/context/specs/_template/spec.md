# NNN. {{FEATURE_NAME}}: spec

Status: Draft
Date: YYYY-MM-DD
Slice: NN {{SLICE_NAME}} (context/roadmap.md) · Tier: {{Prototype | Beta | GA}}
Related: {{other feature folders or older specs; delete the line if none}}

> 🧭 GUIDANCE: Written by `write-spec`. The what and the why only: no libraries, files or code
> (those go in plan.md). Status: Draft → `Approved YYYY-MM-DD · <who>` at G1, after the clarify
> loop and a final validation; later `Superseded by NNN`. A `TBD:` left where the build needs an
> answer blocks approval. Keep only the sections that apply; delete every GUIDANCE line.

## Problem

{{TWO_TO_FOUR_SENTENCES: who has the problem, what it costs them today, what changes once this ships}}

## Users

- {{ROLE}}: {{what they need from this feature}}

## Success metrics

> 🧭 GUIDANCE: How you'll know it worked once it's live: a number with a target, or a behaviour
> someone can check.

- {{METRIC}}: {{TARGET}}

## User stories

> 🧭 GUIDANCE: AC numbers run across the whole spec, so tasks and tests can cite them. Each AC
> is observable and checks one thing. Include the failure and edge cases that matter.

### US-1. {{TITLE}}

As a {{role}}, I want {{capability}} so that {{outcome}}.

- **AC-1**: {{an observable outcome}}
- **AC-2**: {{a failure or edge case and what the user gets}}

## Business rules

### BR-1. {{TITLE}}

- **Given** {{the state}}
- **When** {{the action}}
- **Then** {{the result}}

## Non-functional requirements

> 🧭 GUIDANCE: Only those that change how it's built: speed, limits, availability,
> accessibility, privacy, compliance. Each with a number or a check.

- **NFR-1**: {{e.g. the list loads in under 300 ms with 1,000 rows}}

## Abuse cases

> 🧭 GUIDANCE: When the feature touches auth, payments, personal data, uploads or AI calls: how a
> user, a stranger or a script would misuse it. Each one is stopped by an AC or a BR.

| Abuse case | Stopped by |
| --- | --- |
| {{a signed-in user swaps the ID in the URL for another user's}} | AC-3 |

## Data

> 🧭 GUIDANCE: The entities and the facts the rules depend on: fields, which are required, what
> must be unique, the states. Types, tables and columns go in plan.md.

**{{Entity}}**: {{field (required), field, field (unique per user)}}. States: {{draft → submitted → paid}}.

## Surface

> 🧭 GUIDANCE: What the outside sees: endpoints, screens with their states, CLI commands. Every
> user story reaches a row.

| Endpoint, screen or command | Inputs | Outputs or states | Who can use it | Errors |
| --- | --- | --- | --- | --- |
| {{POST /books}} | {{title, author}} | {{the created book}} | {{signed-in user}} | {{duplicate → 409}} |

## Out of scope

- {{what this feature won't do, so nobody builds it}}

## Decision log

> 🧭 GUIDANCE: A choice between real options, or a clarify-loop answer that settled a rule.
> Name the options only when they were weighed.

### DEC-1. {{THE_DECISION}} · YYYY-MM-DD

{{The choice in one sentence.}} Options: {{A}}, {{B}}. Why: {{the force that decided it}}.
Affects: {{AC-n, BR-n}}.
