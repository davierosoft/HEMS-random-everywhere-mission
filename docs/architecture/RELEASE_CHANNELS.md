# Release channels (Stable, Candidate, Alpha)

Rules given by the owner on 2026-11-28 (Companion issues 160 and 102) and applied to the mission on 2026-11-28/12-02. They are the single reference for publishing; the Companion side is in `docs/engineering/APPLICATION-UPDATES.md` of the Companion repository.

## Channels

| Channel | Receives | Mission source |
| --- | --- | --- |
| Stable | stable builds only | `channels/stable/` of this repository, `Latest` GitHub release |
| Candidate ("quasi stabile") | stable + candidate | `channels/candidate/`, GitHub pre-release |
| Alpha | everything | root of `main`, local builds |

- The user picks the followed channel in the Companion ("Canale di verifica aggiornamenti:"). One selector for app, mission and packs.
- Forward only, no backup. The single step back is alpha to stable, when the user judges the alpha unstable.
- An alpha not updated for more than 4 weeks counts as candidate; the alpha channel then stays empty until a new build. Nothing moves from candidate to stable by itself.
- Every release of ours goes to Alpha unless the owner says otherwise.

## Numbering

- `0.997` is the stable master version; the next stable master is `0.998`. Until then a stable is published as a patch of the last stable.
- Integer build (`170`, `171.0`) = candidate; decimal build (`170.68`) = alpha. Build numbers never restart and are never reused, except the single case below.
- Packs, translations and `train.json` follow the version of their mission.

## Publishing a patch on a stable

1. Build the patch from the tag of the stable it patches (not from `main`, which holds alpha work). No other change is carried.
2. Publish it as the GitHub release marked `Latest`. The update check needs a version token with exactly one dot and ignores a third component (`170.56.1` would never be offered), so the patch reuses the next free number; the unpublished original with that number is marked by a unique local tag (`alpha-v0.997-170.57-original`).
3. Update the stable index (`ui-texts.json`, key `updates.mission`: tag, size, sha256 of the release asset). Keep the `voicepacks`, `languages`, `train` and `basepack` blocks equal to the files actually on `main`; size and sha256 are verified by the Companion, a stale entry blocks the download.
4. Verify: the asset sha256 equals the index, the raw index on `main` is the committed one, each voice pack sha256 equals its index entry.
5. Port the same fix to the next alpha build in `main`.
6. Never push the local alpha commits to publish a stable. Commit only the index (and docs) to `main`.

Publication always needs the owner's order in the current message; an order such as "publish to stable" already contains every step above, no further question about the channel.

## Channel areas in this repository

- `channels/stable/ui-texts.json`: stable index (same schema as the root `ui-texts.json`). Holds the stable mission release; the shared files it names (`uitexts/`, `voicepacks/`, `train`, `basepack/`) stay in their usual place and are verified by size and sha256.
- `channels/candidate/`: candidate area. Empty until the first integer build is published as a git pre-release.
- Root of `main` = Alpha. Companions that do not read channels yet (every build before the channel-aware mission reader) still read the root index: do not publish an alpha to the root until the owner says the channel-aware Companion is distributed.

## State on 2026-12-03

- Stable: release `v0.997-170.57` (170.56 + AUTO-TOGGLE service mode 4 to 10, Roni report), indexed in `channels/stable/ui-texts.json`. Voice packs EN 63, DE 48, FR 47.
- Candidate: none.
- Original alpha 0.997 170.57 (the build the stable patch took its number from): never published and dead. Its only identity is the artifact sha256 `2466180ffeed0746154f54768bd47952fbfaecaae831436145838f388bdf3695` and a tag kept in the owner's local repository only. By the owner's decision (2026-12-03) no alpha exists on git until he says so; the tag is pushed together with the alpha work, never before.
