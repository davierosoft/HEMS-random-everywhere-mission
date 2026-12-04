# Release channels and publication rules (mission)

Owner rules; scheme adopted 2026-12-04. This file is the single reference for publishing. It replaces every earlier channel rule (2026-11-28 and 2026-12-03). The Companion side is in `docs/engineering/APPLICATION-UPDATES.md` of the Companion repository.

## Where everything lives

| Channel | Mission sources | Update index (always read from `main`) | Files the index names | GitHub release |
| --- | --- | --- | --- | --- |
| Stable | `main` | `ui-texts.json` at the root | root of `main` + release assets | normal release marked `Latest` |
| Candidate ("quasi stabile") | `dev`, tagged | `channels/candidate/ui-texts.json` | the candidate tag and its assets | pre-release, never `Latest` |
| Alpha | `dev` | `channels/alpha/ui-texts.json` | one exact commit of `dev` | pre-release or none, never `Latest` |

- The index of Alpha and Candidate carries a `ref` field: the exact commit or tag its file paths belong to. Never a branch name (files on a branch move and the hashes stop matching).
- Old Companions read only the root of `main` and `Latest`: they always get Stable. Nothing but a stable publication may change the root of `main` or `Latest`.
- Followed channel: Stable gets stable; Candidate gets stable + candidate; Alpha gets everything. Forward only; the single step back is alpha to stable, chosen by the user. An alpha not updated for 4 weeks counts as candidate. Nothing moves to stable by itself.

## Branches and folder

- Two branches, one worktree (`C:\Users\Andrew\Documents\Codex\progetto hems`). Normal work is on `dev`. Switch to `main` only for a stable publication or an index/rules commit, then switch back.
- Never merge `dev` into `main` automatically. A fix made on `main` is ported to `dev` in the same task.
- `dev` is not pushed until the owner orders a publication that needs it.

## Numbering

- `0.997` is the stable master version; the next stable master is `0.998`. Until then a stable is a patch of the last stable.
- Integer build = candidate; decimal build (`170.73`) = alpha. Numbers never restart and are never reused, except the stable patch below.
- Packs, translations and `train.json` follow the version of their mission.

## The orders

An order is valid only in the owner's current message. It includes the pushes listed here and nothing else. `pubblica` after a question about a post means the post, not a release.

### "pubblica alpha"
1. On `dev`: advance one decimal build, build, run all gates, changelogs, commit.
2. Push `dev`. Optional GitHub pre-release (never `Latest`).
3. On `main`: write `channels/alpha/ui-texts.json` with `ref` = the pushed commit or tag, sizes and sha256 of those files. Commit only `channels/alpha/`, push `main`.
4. Verify: root `ui-texts.json` and `Latest` unchanged; every hash of the alpha index matches the files at `ref`.

### "pubblica candidate"
1. This order authorizes one integer build. On `dev`: build it, gates, changelogs, commit, tag `v0.997-<build>`.
2. Push `dev` and the tag. Create the GitHub pre-release (never `Latest`) with the assets.
3. On `main`: write `channels/candidate/ui-texts.json` with `ref` = the tag. Commit only `channels/candidate/`, push `main`.
4. Verify as for alpha, plus asset sha256 equal to the index.

### "pubblica stable"
Means a patch of the current stable. To promote a candidate the owner says "promuovi la candidate". If a message could mean either, ask once before doing anything.
1. On `main`: apply only the ordered fix to the stable sources (never carry `dev` work), advance the build, build, gates, changelogs, commit.
2. The update check needs a version with exactly one dot and ignores a third component, so the patch reuses the next free number; an unpublished alpha with that number is marked by a unique local tag `alpha-v0.997-<build>-original`.
3. Push `main` and the tag, create the GitHub release marked `Latest`, update the root `ui-texts.json` (`updates.mission`: tag, size, sha256) keeping packs, languages, `train` and `basepack` entries equal to the files on `main`.
4. Verify: asset sha256 equals the index; raw index on `main` is the committed one; every pack sha256 equals its entry.
5. Port the fix to `dev`.

### "promuovi la candidate"
Build the stable from the candidate tag on `main`, then steps 3 and 4 of "pubblica stable"; empty `channels/candidate/`.

## Voice pack translators (owner order of 2026-12-04; d41k4n maintains DE)
1. Work on a branch `pack/<language>-<topic>` made from `dev` and open a pull request to `dev`. No push to `main` or `dev`.
2. Change only `voicepacks/<L>.xml` and `uitexts/<L>.json`. The pre-commit hook refuses any other file on such a branch. English is not a translator language.
3. Do not touch `voicepacks/pack-ledger.json`, `ui-texts.json` or the `version` attribute. Never rename or reuse a key.
4. At merge the owner's session runs `node tools/pack-versions.js apply` and `node tools/ui-texts.js sync` on `dev` and the full gate. Versions are given only on `dev`, so one number is one content on both branches; `main` only receives copies.

## Basepack
- Changes enter on `dev`. A new wav comes with its `sound.xml` or `soundai.xml` entry; a wav named by an entry or a pack message is never renamed.
- Users get `basepack/` as listed by the index of their channel, read from its `ref` (stable: root of `main`).

## Orders for packs and Basepack
Without these orders packs and Basepack travel with the next alpha, candidate or stable.
- "pubblica pack <L>": on `main` copy `voicepacks/<L>.xml` from `dev`, its ledger entry and its index entry, nothing else. Refused if the pack's `basever` is newer than the English pack on `main` (ask the owner). Gates, commit, push `main`, verify the hash from GitHub.
- "pubblica basepack": the same for `basepack/` and `updates.basepack`. Refused if a changed `sound.xml` needs something the stable mission does not have.

## Never
- Publish without an order in the current message, or reinterpret one channel as another.
- Change the root of `main` or `Latest` for an alpha or a candidate.
- Report as published something not verified from GitHub after the push.

## State on 2026-12-04
- Stable: `v0.997-170.58`, root index of `main`; users report it works.
- Candidate: none. Alpha: none published.
- No published Companion reads `channels/` yet (the reading exists in a local Companion commit): until one is released, alpha and candidate publications reach nobody.
- On GitHub `main` still has `channels/stable/`, and these rules are only on the local `dev`. The same change for `main` (rules, `channels/alpha/`) waits in `outputs/main-channel-rules.patch`: its commit is refused because `ui-texts.json` there names 170.58 while the committed mission files are 170.56.
- Before the next stable work, `main` needs the 170.58 sources, artifact and release ledger (no new build number); this needs the owner's order.
