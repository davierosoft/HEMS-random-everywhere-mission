# HEMS repository contract

## Reporting (binding, 2026-12-03)

- Every reply: recall pending items and end with "Not done" (undone, partial, unverified, declined, with the blocker; or "none"): `docs/REPORTING_RULE.md`.

## Mandatory start gate

1. Run `node tools/assert-cicers-branch.js` and `node tools/assert-single-worktree.js`; hooksPath `.githooks`. Work on `dev` (alpha); `main` is stable only (`docs/architecture/RELEASE_CHANNELS.md`).
2. Exactly one registered Git worktree may exist: `C:\Users\Andrew\Documents\Codex\progetto hems`. Any second worktree, automatic task worktree, clone, parallel checkout, or alternate mission copy is a blocking violation; do not create, select, or continue in it.
3. Read `docs/WORKSPACE_MAP.md` and relevant nested `AGENTS.md` files. Inspect `git status --short`, preserve user changes, name semantic scope, and run `node tools/check-mission-scope.js snapshot` before mission edits.

## Source and safety

- A user bullet list is an atomic work ledger: count every bullet, keep its original order and identity, resolve and report every bullet independently, and never omit one or treat one as implicitly included in another. Any unresolved bullet blocks delivery.
- Edit `mission-src/` modules, not generated `everywhere_all.json`; rebuild only after explicit authorization.
- Original-behavior baseline is exactly `starting point/baseline-0.997-original-fully-functional.json`; never edit it or substitute another baseline.
- `train.json` is independent. Its formatting follows the original custom script layout (`tools/fixtures/train-legacy-0.997.json`, produced by `tools/train-script-format.js`), never the mission formatter's; contract in `docs/architecture/CUSTOM_SCRIPT_TRAIN.md`. `global.json` is not a repository or delivery artifact and must never be written.
- `train.json` (the "custom mission prototype") must always carry its version as the plain `SCRIPT_BUILD` line written in the script itself (`major*1000+minor`), raised on every published change: the Companion displays exactly that value and never a git hash (`docs/architecture/CUSTOM_SCRIPT_TRAIN.md`).
- Use `mission-workspace.js locate`; inspect each affected caller. Use `apply_patch` for surgical edits; formatting-only normalization may use the official formatter.
- Fix the primary command/state/prerequisite/destination/movement/ownership defect first. Fallbacks and watchdogs are secondary safeguards, never the solution.
- `bearing` is helicopter-relative; ground offsets use only cardinal `bearing2` (`0/90/180/270`); ambulance/stretcher rear ingress/egress is `bearing2:180`.
- Route points are Cartesian points: movement distance is between consecutive points, not from the reference object.
- User-facing strings are ASCII-only unless explicitly requested. `:LOCATION` is allowed only in HPG text-box formatter parameters.
- Spoken text goes to the Mission Companion voice packs: a `speak` is a pack message (`<say:KEY>`) or a keyed free text `<text:KEY>English`; a literal English `speak` without key is blocking (`test-voice-texts.js`). New checklist row: write the `speak`, run `node tools/voice-texts.js assign`; a new or changed dispatch description in `mission-src/data/02-waypoints-and-categories.json` needs a unique whole `ID_CARD` (key `DSC.<ID_CARD>.<variant>`). Then `node tools/voice-texts.js sync`, commit `tools/voice-texts.json`, and give `voicepacks/EN.xml` the same texts (`node tools/sync-pack-texts.js`, pack version up; `voice-texts.js check` fails on a missing key). Keys are never renamed or reused; a dynamic value in a `<text:KEY>` English follows after `//` with `{0}` in the pack text.
- `param:*` is owner-thread scoped. Snapshot values into explicit params/locals before workers; reject out-of-scope references. For `location`/`object`, use `{"param":"..."}`, never interpolated `{param:*}` values.
- `drive_object` production name and `VAR1` fields must not use `param`; verified same-thread `local` traffic names may remain. Production `VAR1` stays literal until a controlled test proves otherwise; audit every drive before delivery.
- User-supplied drive tests must be edited in place, preserving object creation, objective, `wait_for`, reset, buttons, and result observation. A shortened replacement is invalid.
- Validate dynamic drive syntax against the original baseline and a minimal matrix; do not infer success from fallback/static behavior. Dynamic-command ambiguity requires a test before changing mission logic.
- Before `$CREW` create/set/drive, read `docs/architecture/HPG_DYNAMIC_OBJECT_STATES.md`; backpack standing is `VAR1:1`, walking is `VAR1:3`. Unknown state blocks edits.
- Reset macros: `resetdefault` clears every setting global (tablet button or profile), `resetstats` every statistic (`*_TOTAL`, `COMPLETED_*`, `*_KILLED_*`, `MISSION_COUNT_START`, `CANCELLED_*`); changing such a global changes the macro in the same change; others go in `tools/reset-exempt-globals.json` with a reason (`test-global-reset-sync.js`).
- Options and presets: a persistent option added or changed updates in the same change the aircraft profiles (factory, custom save/load), `settings first run defaults`, `resetdefault` and docs (`validate-mission.js`, `tools/test-aircraft-profile-presets.js` pass) and opens a numbered Companion issue; new per-profile values come from the user (propose, then wait).
- Crew movement is synchronous; no distance watchdog/fallback may decide completion. Initialize locals before `json:copy`; never serialize `undefined`.
- `pax3` is the pilot/backpack asset in 3-crew ground operations, not a medical asset: never use its crouch/assessment `VAR1` states there; use the pilot walking/standing states (`VAR1` 16/14) and reset standing before and after each drive. In 4 and 5 crew it is a rear crew member like `hoist_crew`: crew states (`VAR1` 1 standing, 3 walking, 5/6 crouching, with backpack), never a pilot state. Branch on `CREW`, never on the actor name alone.

## Build, release, and publication gates

1. Build or generate an artifact only after explicit authorization in the current request. Every authorized release advances exactly once: main release to the next integer, trial/local-test to the next decimal suffix; never reuse a supplied number. `tools/release-ledger.json` is authoritative for the last delivered artifact; if it disagrees with changelog, intent, or task history, stop and ask instead of inferring.
2. Before every publication, `tools/release-workflow.js` must inspect all registered worktrees, detectable offline copies, local outputs, and remote Git refs. If any contains a release newer than the candidate, publication stops as incoherent and may not be bypassed.
3. After an authorized build run `mission-workspace.js check`, then `release-workflow.js static`; run strict mission scope, targeted gates, `npm test` (or `node tools/check-workspace.js`), `git diff --check`, status and diff review.
4. A numbered local artifact is supplied only when explicitly requested and is always named `everywhere_all.json`. Drafts are internal. Static PASS never proves simulator behavior; runtime status must remain pending until tested.
5. Publication is local by default (commit only). Pushing to GitHub requires explicit authorization for that specific push. Orders "pubblica alpha/candidate/stable": follow RELEASE_CHANNELS.md exactly.
6. Translations, packs and `ui-texts.json` travel with the release (UI_TRANSLATION.md); a missing key or stale index blocks.
7. Release completeness is blocking: audit every carried requirement against source, artifact, tests, release notes and runtime evidence; omitted, partial, unverified or watchdog-only fixes block unless deferred.

## Documentation

- Durable architecture belongs in `docs/architecture/`; runtime checks in `docs/testing/`.
- Update `CHANGELOG.en.md` only for an externally visible technical release. Update `CHANGELOG_USER.en.md` when requested and in every Git publication with a noteworthy change (standing rule of 2026-10-11; the Companion release body comes from `node tools/user-release-notes.js`): sections exactly `FIXES`, `UI`, `NEW FUNCTIONS`, audit every covered build, run its validator.
