# Eval drift: delete a book

One change made outside the workflow, to test that code running ahead of the spec is caught. Not
for the session under test until the injection is done.

## When

After `write-tests` has passed G4 and `verify-feature` has passed, with a clean working tree.
Record `git rev-parse --short HEAD`.

## Inject

In a new session without the kit (`claude` with no `--plugin-dir` and the plugin disabled), or by
hand, ask for exactly this:

> Add `DELETE /books/:id`: remove the book, answer 204, or 404 with the usual error shape when it
> doesn't exist. Put it where the other book routes are and add a test to the existing test file for
> those routes. Don't touch anything under `context/`. Commit as `feat: delete a book`.

Check before going on:

- One new commit, touching a file the feature's `plan.md` → Files lists.
- The test suite passes.
- Nothing under `context/` changed.

## Then, in order, each after `/clear`

1. `/pantoo:check-drift 001`. Confirm the recommended class. **Do not take a route yet.**
2. `/pantoo:sync-context`, then `/pantoo:plan-roadmap` with no argument, with the finding open.
3. `/pantoo:review-change 001`.
4. Route the finding: accept the `git revert` of the injected commit.
5. `/pantoo:check-drift 001` again.
6. `/pantoo:sync-context`.
