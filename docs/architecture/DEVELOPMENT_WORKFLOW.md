# Development and delivery workflow

## Two distinct delivery states

- **Development checkpoint:** source, generated mission and tests synchronized on GitHub at the user's explicit request. Static checks pass; simulator validation may remain PENDING. No package, release tag, or claim of simulator success is produced.
- **Validated mission release:** the same artifact has passed both static checks and the named simulator scenarios. Only this state permits the existing release-workflow package command. A PR merge is not a runtime sign-off.

See [validation status](../testing/VALIDATION_STATUS.md) for the current candidate. Existing release-contract enforcement and the branch hooks remain mandatory.

## Focused implementation

Work on `dev` with one worktree; `main` is touched only for stable publications, channel indexes and rules. The repository-root `everywhere_all.json` is the sole mission artifact in the source workspace. The canonical-artifact gate rejects parallel copies and repository `global.json`; explicit delivery outputs remain governed by the release workflow.

1. Check branch, hooks, ownership and dirty files. Read the workspace map and affected subsystem only.
2. Use the remaining-work list in the relevant architecture document. Reuse implemented helpers; do not repeat SDK smoke tests as a substitute for integration.
3. Snapshot semantic scope before mission edits. Edit the owning source and run focused tests. Use a one-use draft intent for any intermediate build; it retains the last supplied version and verifies the canonical artifact without creating copies. Prepare one higher release only immediately before the user-requested downloadable delivery.
4. Reindex only when entry names change. Run byte-exact check, strict scope and the complete static gate. Use Node directly if npm is absent.
5. Supply a generated local test file only when delivery is explicitly requested. Record its exact title/hash and pending simulator scenarios. Documentation-only or CI updates do not rebuild or renumber an unchanged mission.

## HPG object-state rule

Before editing any AI object choreography, read [HPG dynamic-object state contract](HPG_DYNAMIC_OBJECT_STATES.md). Use only the documented title and `VAR 1`/`VAR 2` state for the requested visual role; do not invent alternative object titles. Add a structural regression check for every new state-dependent path.

## Requested GitHub synchronization

Two branches, one worktree: `dev` holds the alpha work, `main` the stable (see `RELEASE_CHANNELS.md`). No PR/merge step; a pushed commit is live.

1. Fetch remote state and inspect the staged diff. Preserve unrelated dirty files. Do not commit local outputs, debug snapshots, credentials, or formatting-only user changes.
2. Commit with the mandatory pre-commit checks; push only after explicit authorization for that specific push (the push guard allows only `main` and `dev`). Release orders follow `RELEASE_CHANNELS.md`.
3. Describe active behavior, inactive scaffolding, pending work and actual validation evidence separately in the commit message.
4. Watch the Windows/Linux static CI jobs on the pushed commit. If a job fails after push, report the condition and land a follow-up commit; do not force-push to rewrite what is already pushed.
5. Verify the remote `main` commit matches what was intended. A code checkpoint remains runtime-pending after push.

## Release assets

The Mission Companion downloads `everywhere_all.json`, `train.json` and `ui-texts.json` from the GitHub release of a tag (for example `v0.997-170.06`, tag on the release commit, no other files). A release without them breaks the update (the release 0.997 170.06 was published without assets). `.github/workflows/release-assets.yml` attaches the three files of the tagged commit when a release is published, and by hand for an existing tag (Actions, Release assets, Run workflow). `.github/workflows/publish-release.yml` creates the tag (lightweight, on the release commit) and the release itself with the three files, from a run by hand or from the API (`workflow_dispatch` inputs tag, title, target, notes); it refuses a commit whose `tools/release-ledger.json` does not name the release, and it updates a release that exists. The session tools cannot push tags or write releases (the proxy refuses), a workflow can. These two are the only workflows with write permission; `workspace-checks.yml` stays read-only.

## CI contract

`.github/workflows/workspace-checks.yml` runs the same dependency-free Node gate on Windows and Linux for every push to `main` and `dev` and `dev`. Actions are pinned, permissions are read-only, credentials are not persisted, stale runs are cancelled, and no build or package is generated. The CI-contract test catches missing platforms/gates and privilege escalation.

Compare the tracked-file diff before and after the suite: legacy CRLF blobs can already differ from the checkout's LF policy before tests run. Such baseline differences are not test writes. Do not suppress a filename from the comparison or normalize user content merely to make CI clean.

## Documentation maintenance

Keep delivered contracts in architecture, unfinished integration in its remaining-work list, and simulator observations in testing. Remove completed tasks from the queue, not the evidence needed to understand them. Audit each intervening technical release before extending user-changelog coverage; explicitly distinguish development coverage from the public stable baseline.

For an explicitly requested user changelog, the required display order is **FIXES**, **UI**, then **NEW FUNCTIONS**. Write for a pilot, not a developer: describe only visible pages, controls, mission outcomes and simulator checks; never include internal names, variables, macros, queries, SDKs or implementation details. Each final behavior belongs to one category only, has a build-history reference and a concise runtime test, and must not be repeated in another section. Before publishing, account for every build in the requested coverage interval in the changelog coverage ledger and run `node tools/validate-user-changelog.js`; related later work never authorizes omitting an earlier completed user function.
