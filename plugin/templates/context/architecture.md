# Architecture

> 🧭 GUIDANCE: Filled during intake Phase 3. How the system fits together: the full folder
> tree, data flows, data model, patterns and invariants. The stack, the top-level folders and
> what each owns are in constitution.md; don't repeat them. Replace every `{{...}}`, delete
> every `> 🧭 GUIDANCE:` line.

## Folder Structure

> 🧭 GUIDANCE: Propose a concrete structure that fits the chosen stack and the pages/features
> from overview.md. Annotate non-obvious files with `→ purpose`. Keep it real — only
> folders the project will actually have.

```
{{PROJECT_ROOT_TREE}}
```

---

## Data Flow

> 🧭 GUIDANCE: Trace the primary operations end to end as simple step diagrams. One block per
> distinct kind of operation (e.g. a user mutation, a background job, an external API call).

### {{OPERATION_NAME}}

```
{{STEP}}
   ↓
{{STEP}}
   ↓
{{STEP}}
```

---

## Data Model

> 🧭 GUIDANCE: Tables / collections / core types with their fields and notes. Tie back to the
> "core data" concept from overview.md. Use whatever shape fits the backend (SQL
> tables, document collections, type definitions). One block per entity.

### `{{ENTITY_NAME}}`

| Field | Type | Notes |
| ----- | ---- | ----- |
| {{field}} | {{type}} | {{notes}} |

---

## Storage

> 🧭 GUIDANCE: If the app stores files/blobs, describe buckets/paths and access rules. Delete
> this section if not applicable.

| Location | Path | Contents | Access |
| -------- | ---- | -------- | ------ |
| {{BUCKET}} | {{PATH}} | {{CONTENTS}} | {{ACCESS_RULE}} |

---

## Authentication

> 🧭 GUIDANCE: Provider(s), methods, which surfaces are protected vs public, where the check
> happens. Delete if the app has no auth.

- Provider: {{AUTH_PROVIDER}}
- Methods: {{METHODS}}
- Protected: {{PROTECTED_SURFACES}}
- Public: {{PUBLIC_SURFACES}}
- Enforcement: {{WHERE_THE_CHECK_LIVES}}

---

## Key Patterns

> 🧭 GUIDANCE: Capture any setup/usage pattern the agent must follow exactly — client
> initialization, the shape of a service call, a session lifecycle. Code snippets welcome.
> Add one block per pattern; delete the section if there are none yet.

### {{PATTERN_NAME}}

```{{lang}}
{{CANONICAL_SNIPPET}}
```

---

## Invariants

> 🧭 GUIDANCE: The highest-leverage part of this file. Flat, checkable rules the build agent
> must never violate, derived from the constitution's Structure and the data model. Each one
> a single unambiguous sentence. Ask the developer: "what would scare you if it silently broke?"

- {{INVARIANT}}
- {{INVARIANT}}
