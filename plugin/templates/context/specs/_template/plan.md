# NNN. {{FEATURE_NAME}}: plan

Status: Draft
Spec: spec.md, approved YYYY-MM-DD · Constitution: v{{N}}

> 🧭 GUIDANCE: Written by `plan-feature` from the approved spec and the locked constitution: the
> how. Approved together with tasks.md at G2. Every part traces to the spec; every tool and
> pattern is allowed by the constitution or flagged. Keep only the sections that apply; delete
> every GUIDANCE line.

## Architecture

{{TWO_TO_FOUR_SENTENCES: the shape of the solution and why it fits}}

```mermaid
flowchart LR
  {{CLIENT}} --> {{HANDLER}} --> {{SERVICE}} --> {{STORE}}
```

## Constitution check

> 🧭 GUIDANCE: Every tool, pattern and boundary the plan relies on. A FLAG needs an Ask-first
> answer or a constitution amendment before G2.

| Item | Allowed by | Status |
| --- | --- | --- |
| {{library or pattern}} | {{Stack row or boundary line}} | {{ok · FLAG: why}} |

## Files

| File | New or changed | Purpose | Covers |
| --- | --- | --- | --- |
| `{{path}}` | {{new}} | {{what it does}} | {{US-1, BR-2}} |

## Data model

> 🧭 GUIDANCE: Concrete: tables or types, fields with types and constraints, indexes, and the
> migration (one, split across tasks, or none).

## Surface implementation

| Endpoint, screen or command | Handler | Validation | Auth check | Errors |
| --- | --- | --- | --- | --- |
| {{POST /books}} | `{{path}}` | {{schema}} | {{session owner}} | {{409 on duplicate}} |

## Value sourcing

> 🧭 GUIDANCE: Every value the ACs produce, store or show, and where it comes from. A value with
> no source is a spec question, not something to invent.

| Value | Source | Used by |
| --- | --- | --- |
| {{value}} | {{input · column · derived from X · feature NNN}} | {{AC-n}} |

## Security

> 🧭 GUIDANCE: Each security.md rule the feature's triggers pick, and how this plan meets it.

- Rule {{N}}: {{how}}

## UI

> 🧭 GUIDANCE: UI features only. DESIGN.md tokens and registry components used; new components
> to record with `capture-ui`.

## Test plan

> 🧭 GUIDANCE: Written before any code and reviewed at G2. Every AC and BR has a row. The
> expected result comes from the spec, never from running the code.

| ID | Covers | Level | Given or input | Expected |
| --- | --- | --- | --- | --- |
| TP-1 | {{AC-1}} | {{unit}} | {{input}} | {{result the spec states}} |

## Assumptions

> 🧭 GUIDANCE: What the plan takes as true that neither the spec nor the constitution says. Each
> is confirmed at G2, or becomes a spec question.

- **A-1**: {{assumption}} · {{open | confirmed YYYY-MM-DD}}

## Amendments

_Changes after approval, newest first: `YYYY-MM-DD · <what changed> · <why: drift, review, DEC-n>`._
