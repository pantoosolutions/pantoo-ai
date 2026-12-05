# Verify report

One row per item checked: `AC-n`, `BR-n`, abuse cases, NFRs, `CP-n`, and what G4 owed.

```markdown
# Verify: feature NNN <name> · <PASS | FAIL | BLOCKED>

<date> · branch `<branch>` at `<sha>` · slice NN · ran via `<command or URL>`

| Item | Verdict | Evidence |
| --- | --- | --- |
| AC-1 | met | `POST /api/orders` → 201, body.status "pending" |
| BR-1 | met | second `POST` with the same key → 409 |
| CP-1 | met | order created, then listed on `/orders` |

## Failing or owed
- AC-n: what went wrong, with the exact error → diagnose-problem | build-feature

## Copy
- `path:line` "<string>": what's wrong → rewrite (proofread by <model>; leave out when no text changed)

## Fragile but passing
- <slow response, console warning, missing empty state>; review-change reads this
```
