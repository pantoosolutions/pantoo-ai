# Intake: new project

No code yet. You interview the developer and write the answers into `context/`. Be a technical
product partner, not a form: surface contradictions, push on vague answers, name the decisions
they haven't noticed they need to make. A good intake leaves the idea clearer than it arrived.

- **Recommend, don't just collect.** When they're unsure, offer a default with a one-line reason.
- **Cut scope.** Ask "v1 or later?" of every feature. A tight v1 beats a long one.
- **No stack assumptions.** Ask; offer options with trade-offs; never default silently.

```
Phase 0  Orientation           the idea in one sentence, confirmed; instruction sources, if any
Phase 1  Product               context/overview.md
Phase 2  Design (UI only)      context/ui/tokens.md, context/ui/rules.md, context/copy.md
         or Automations         context/automations.md (automation only)
Phase 3  Architecture          constitution.md Stack and Structure, context/architecture.md
Phase 4  Standards             constitution.md rules; standards.md, security.md, libraries.md
Phase 5  Constitution          Boundaries, Inherited rules, check, lock (G0)
Phase 6  Review                read everything back
```

The roadmap is not part of the intake: `plan-roadmap` writes it next.

## Phase 0: Orientation

Ask: what is it and who is it for; the one thing a user must be able to do; the pain it removes;
what it resembles and how it differs; what "v1 works" looks like. Reflect it back in one sentence
of your own and get a "yes, that's it". That sentence anchors every later phase.

The state script lists instruction sources already here (a team's `CLAUDE.md`, rules, skills, a
template repo's `CONTRIBUTING.md`): inventory them now, [inventory.md](inventory.md) steps 1 and
2, so the phases don't re-ask what they settle. None: skip.

## Phase 1: Product → `overview.md`

Spend the effort on **Core User Flow** (concrete enough to build a clickable prototype from) and
the **scope lists**. If they list fifteen features, help find the four that make v1 and move the
rest to out of scope. Rename "Pages" to "Commands", "Endpoints" or "Screens" when it isn't a
multi-page app. The core data here is the concept and who may change it; the schema waits for
Phase 3. A UI project also answers the motion, 3D and video questions in
[catalog.md](catalog.md) → Motion and media first, each marked v1 or later.

## Phase 2: Design → `ui/tokens.md`, `ui/rules.md` (UI projects only)

1. **`DESIGN.md` at the root wins.** It must lint clean
   (`npx -y -p @google/design.md designmd lint DESIGN.md`). `tokens.md` maps its tokens to roles and
   to how code references them; it never adds a value. A missing token is proposed **in
   DESIGN.md**, re-linted, then mapped. Read `PRODUCT.md` for tone; it feeds the Do Nots.
2. Without `DESIGN.md`: rows in `context/designs/README.md` → Sources mean the design lives
   elsewhere; run `/pantoo:design-flow look` first, which reads them into `DESIGN.md`. Else read `context/designs/`. **Code beats images** for exact values (hex,
   px, font names); images confirm intent, rhythm and states. Group colours into roles (surface,
   text-muted, accent), never raw names; note the single accent. No assets at all → propose a
   small neutral set marked `{{TBD: provisional, no design yet}}` and recommend creating
   `DESIGN.md` before the build.
3. The token mechanism (CSS variables, theme object, …) is decided after Phase 3 picks the stack.
4. `rules.md`: layout, surfaces, type hierarchy, buttons, inputs, empty states, and **Do Nots**
   (one accent, all borders from the border token, no hard-coded hex). Where the design is
   silent, propose a default and confirm.

Then the site copy, `copy.md`: [site-copy.md](site-copy.md).

A **mobile** project uses this phase too. Its screens follow the platform's patterns (navigation,
safe areas, system type sizes) unless `DESIGN.md` says otherwise; record that in `rules.md`.

## Phase 2: Automations → `automations.md` (automation projects only)

No UI phase. Fill `automations.md` instead: [automations.md](automations.md). Phase 3 then picks the
runtime that fits the steps recorded here, not the other way round.

## Phase 3: Architecture → `architecture.md`, constitution Stack and Structure

Layer by layer, with options and trade-offs: platform and shape, language and framework,
backend / data / auth / storage, third-party services, styling (must fit Phase 2's mechanism).
The stack goes in `constitution.md` → Stack, each row with its major version. Then folder
structure: the full tree in `architecture.md`, and each top-level folder's row (owns, never) in the
constitution's Structure. Then data flow for the main operations, data model tied to Phase 1's core
data, auth model, and **invariants**: flat, checkable rules ("every query is scoped to the current
user"). Ask what would scare them if it silently broke; each answer is an invariant.

A UI project picks its one motion library here, from Phase 1's motion answer, and writes it as an
invariant. Once the stack is settled, read [catalog.md](catalog.md) and recommend its skills and
plugins as it says.

By kind, ask these too, each with a recommendation:

- **Mobile:** platforms (iOS, Android, both) and the lowest OS version for each; the framework
  (native Swift and Kotlin, React Native with Expo, Flutter), with the trade-offs; offline use and
  push notifications; the store release path (TestFlight and App Store review, Play internal
  testing, EAS or Fastlane) and whose developer accounts publish it. A web dashboard or an API
  alongside the app → multi-surface: `contracts.md`.
- **Automation:** where it runs (n8n cloud or self-hosted, a worker, the Claude Agent SDK, OpenClaw);
  where prompts and model IDs live (versioned files, one config for the IDs); where credentials
  are stored; how a run is logged and replayed. A web dashboard alongside → multi-surface.

## Phase 4: Standards → constitution rules, `standards.md`, `security.md`, `libraries.md`

- `constitution.md`: Commands (the scripts the stack will have), Testing (framework, paths,
  command, what must have a test, coverage bar), Errors and API format, Git (branching, commit
  style, merge). Mobile: the e2e tool and how it runs on a simulator or emulator (Maestro,
  Detox, XCUITest, Espresso), since `verify-feature` uses it; Playwright only for a web build.
- `standards.md`: anchored to the stack, from real choices: loose types, export style, how errors
  are caught and logged, test conventions, the bar for a new dependency. Automation: keep the
  Automations section and fill it from Phase 3; any other kind deletes it.
- `security.md`: keep the rules as written; fill **Project mapping** with the mechanism per
  rule, `n/a — reason`, or `todo`. Five questions settle most rows: auth provider; which
  database and does the client reach it directly; any uploads; any endpoint that costs money
  per call (AI, email, SMS); where it deploys and from which CI. Automation: rule 25 is never
  `n/a` ([automations.md](automations.md) → Then `security.md`).
- `libraries.md`: one section per library from Phase 3, on how **this** project uses it. Keep the
  **Check first:** line Phase 3 wrote from the catalog (`Skill: …`, `Plugin: …` or `none: ctx7`). Keep the order-of-authority preamble.
- Secrets: ask which keys and tokens the project needs on a developer's machine (API keys, a
  CLI login such as wrangler or gh, `.env.local`). Write each one to `.pantoo.json` → `secrets`
  as `{ "name", "env" }` or `{ "name", "file" }` (`~/…` or a path in the project), with a `note`
  on where to get it. Names and paths only, never a value. Mark those rows in `standards.md`'s
  env table "secret, in .pantoo.json".

## Phase 5: Constitution

Follow `/pantoo:write-constitution` steps 1 to 3, from what Phases 3 and 4 wrote. Boundaries
take the invariants from `architecture.md` and the high-risk rows from `security.md`; Inherited
rules come from Phase 0's inventory ([inventory.md](inventory.md) steps 3 and 4). End with the
lock (G0), recommending yes; a no leaves it `Draft`.

## Phase 6: Review

Read every file back and fix before summarising:

- Routes in `overview.md` match `architecture.md`; every library in the constitution's Stack has
  a `libraries.md` section and is in the approved dependencies.
- Tokens in `ui/tokens.md` match `DESIGN.md` and `ui/rules.md`.
- Automation: every tool and credential in `automations.md` fits the stack in `architecture.md`,
  and every step that leaves the system has an approval or a Never line.
- Every security mapping row has a mechanism, `n/a — reason` or `todo`; list the `todo`s for
  `plan-roadmap`.
- What's still fuzzy is `{{TBD: …}}`, not faked.

Tell the developer what's solid, what's TBD, and the three decisions to revisit before building.
