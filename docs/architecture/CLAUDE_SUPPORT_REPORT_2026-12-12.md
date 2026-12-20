# Report for Anthropic support (draft, 2026-12-12)

Product: Claude Code in the Claude desktop app (Code tab), model Sonnet 5.5, Windows 11.
Session: b8de26bc-e9c1-44db-a1e0-387f3c4d97ff (transcript:
`C:\Users\Andrew\.claude\projects\C--Users-Andrew-Documents-Codex-progetto-hems\b8de26bc-e9c1-44db-a1e0-387f3c4d97ff.jsonl`).

What went wrong: in a long multi-day session converting 3D models for MSFS 2024, the assistant repeatedly
claimed geometry fixes (VW T6 cab wall, cargo floor, floor plate) were done after checking only
self-chosen software renders, while the user, viewing the simulator, kept seeing the defect. It twice
damaged the installed model (torn cargo floor; plate through the wheel arch and bumper), did not reproduce the
user's viewpoint, and failed to fix the VW logo staying at the closed position when doors open.
It also forgot to notify other chats of a handoff until told. Context was compacted several times, which
may have contributed to lost measurements and repeated mistakes.

Expected: measure the real geometry before editing, verify from the user's viewpoint, do not report success
without evidence. Details: `docs/architecture/MC_CONVERTER_HANDOFF_FAILURES_2026-12-12.md`.
